const mongoose = require('mongoose');
const User = require('../models/User.model');
const Application = require('../models/Application.model');
const AppError = require('../utils/AppError');
const { isDbConnected } = require('../config/db');
const {
  state,
  generateId,
  filterAndPaginateApplications,
  computeApplicationStats,
} = require('../config/memoryStore');
const { normalizeJobType, normalizeWorkMode } = require('../validators/application.validator');

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const ALLOWED_SORT_FIELDS = new Set(['appliedDate', 'followUpDate', 'updatedAt']);

const assertValidObjectId = (id) => {
  if (!OBJECT_ID_REGEX.test(String(id || ''))) {
    throw new AppError('Invalid resource identifier', 400, [
      { field: 'id', message: 'Must be a valid 24-character hex identifier' },
    ]);
  }
};

const cleanOptionalFields = (payload) => {
  const cleaned = { ...payload };
  const fieldsToClear = ['followUpDate', 'jobUrl', 'appliedDate'];
  fieldsToClear.forEach((field) => {
    if (cleaned[field] === '' || cleaned[field] === null) {
      delete cleaned[field];
    }
  });
  return cleaned;
};

const createApplication = async (userId, payload) => {
  const cleanedPayload = cleanOptionalFields(payload);
  const statusHistory = [
    {
      status: cleanedPayload.status || 'Applied',
      changedAt: cleanedPayload.appliedDate || new Date(),
      note: 'Application created',
    },
  ];

  if (!isDbConnected()) {
    const user = state.users.find((u) => String(u._id) === String(userId));
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const now = new Date();
    const application = {
      _id: generateId(),
      user: String(userId),
      company: cleanedPayload.company,
      role: cleanedPayload.role,
      jobType: cleanedPayload.jobType || 'Full-Time',
      workMode: cleanedPayload.workMode || 'Remote',
      location: cleanedPayload.location || '',
      status: cleanedPayload.status || 'Applied',
      appliedDate: cleanedPayload.appliedDate || now,
      followUpDate: cleanedPayload.followUpDate,
      salaryRange: cleanedPayload.salaryRange || '',
      source: cleanedPayload.source || '',
      jobUrl: cleanedPayload.jobUrl || '',
      resumeVersion: cleanedPayload.resumeVersion || '',
      notes: cleanedPayload.notes || '',
      statusHistory,
      createdAt: now,
      updatedAt: now,
    };
    state.applications.push(application);
    return application;
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const application = await Application.create({
    ...cleanedPayload,
    user: userId,
    statusHistory,
  });

  return application;
};

const getApplications = async (userId, query) => {
  if (!isDbConnected()) {
    const userApps = state.applications.filter((a) => String(a.user) === String(userId));
    return filterAndPaginateApplications(userApps, query);
  }

  const { search, status, jobType, workMode, sortBy, order, page, limit } = query || {};
  const filter = { user: userId };

  if (status) filter.status = status;
  if (jobType) filter.jobType = normalizeJobType(jobType);
  if (workMode) filter.workMode = normalizeWorkMode(workMode);

  if (search) {
    const escapedSearch = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { company: new RegExp(escapedSearch, 'i') },
      { role: new RegExp(escapedSearch, 'i') },
    ];
  }

  const sortField = ALLOWED_SORT_FIELDS.has(sortBy) ? sortBy : 'appliedDate';
  const sortOptions = { [sortField]: order === 'asc' ? 1 : -1 };

  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (currentPage - 1) * pageSize;

  const total = await Application.countDocuments(filter);
  const applications = await Application.find(filter)
    .sort(sortOptions)
    .skip(skip)
    .limit(pageSize);

  const totalPages = Math.ceil(total / pageSize);

  return {
    applications,
    meta: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages,
    },
  };
};

const getApplicationById = async (userId, applicationId) => {
  assertValidObjectId(applicationId);

  if (!isDbConnected()) {
    const application = state.applications.find(
      (a) => String(a._id) === String(applicationId) && String(a.user) === String(userId)
    );
    if (!application) {
      throw new AppError('Application not found', 404);
    }
    return application;
  }

  const application = await Application.findOne({
    _id: applicationId,
    user: userId,
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  return application;
};

const updateApplication = async (userId, applicationId, payload) => {
  const application = await getApplicationById(userId, applicationId);
  const cleanedPayload = cleanOptionalFields(payload);
  const { statusNote, ...updateFields } = cleanedPayload;

  if (updateFields.status && updateFields.status !== application.status) {
    application.statusHistory.push({
      status: updateFields.status,
      changedAt: new Date(),
      note: statusNote || 'Status updated',
    });
  }

  const shouldClearFollowUp =
    Object.prototype.hasOwnProperty.call(payload, 'followUpDate')
    && (payload.followUpDate === '' || payload.followUpDate === null);
  const shouldClearJobUrl =
    Object.prototype.hasOwnProperty.call(payload, 'jobUrl')
    && (payload.jobUrl === '' || payload.jobUrl === null);

  if (!isDbConnected()) {
    Object.assign(application, updateFields, {
      status: updateFields.status !== undefined ? updateFields.status : application.status,
      updatedAt: new Date(),
    });
    if (shouldClearFollowUp) application.followUpDate = undefined;
    if (shouldClearJobUrl) application.jobUrl = '';
    return application;
  }

  const serializedHistory = Array.isArray(application.statusHistory)
    ? application.statusHistory.map((entry) => ({
        status: entry.status,
        changedAt: entry.changedAt,
        note: entry.note,
      }))
    : [];

  const updateDoc = {
    $set: {
      ...updateFields,
      status: updateFields.status !== undefined ? updateFields.status : application.status,
      statusHistory: serializedHistory,
    },
  };

  if (shouldClearJobUrl) {
    updateDoc.$set.jobUrl = '';
  }

  if (shouldClearFollowUp) {
    updateDoc.$unset = { followUpDate: '' };
  }

  const updatedApplication = await Application.findOneAndUpdate(
    { _id: applicationId, user: userId },
    updateDoc,
    { new: true, runValidators: true }
  );

  return updatedApplication;
};

const deleteApplication = async (userId, applicationId) => {
  await getApplicationById(userId, applicationId);

  if (!isDbConnected()) {
    const idx = state.applications.findIndex(
      (a) => String(a._id) === String(applicationId) && String(a.user) === String(userId)
    );
    if (idx !== -1) {
      state.applications.splice(idx, 1);
    }
    return { message: 'Application deleted successfully' };
  }

  await Application.findOneAndDelete({ _id: applicationId, user: userId });
  return { message: 'Application deleted successfully' };
};

const getApplicationStats = async (userId) => {
  if (!isDbConnected()) {
    const userApps = state.applications.filter((a) => String(a.user) === String(userId));
    return computeApplicationStats(userApps);
  }

  const totalApplications = await Application.countDocuments({ user: userId });

  const statusBreakdown = await Application.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const statuses = ['Saved', 'Applied', 'Assessment', 'Interviewing', 'Offer', 'Rejected'];
  const statusBreakdownObj = {};
  statuses.forEach((s) => {
    statusBreakdownObj[s] = 0;
  });

  statusBreakdown.forEach((item) => {
    if (Object.prototype.hasOwnProperty.call(statusBreakdownObj, item._id)) {
      statusBreakdownObj[item._id] = item.count;
    }
  });

  const activeApplications = await Application.countDocuments({
    user: userId,
    status: { $in: ['Applied', 'Assessment', 'Interviewing'] },
  });

  const nonSavedApplications = await Application.countDocuments({
    user: userId,
    status: { $ne: 'Saved' },
  });

  const progressedApplications = await Application.countDocuments({
    user: userId,
    status: { $in: ['Assessment', 'Interviewing', 'Offer', 'Rejected'] },
  });

  let responseRate = 0;
  if (nonSavedApplications > 0) {
    responseRate = Math.round((progressedApplications / nonSavedApplications) * 1000) / 10;
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const threeDaysFromNow = new Date(todayStart);
  threeDaysFromNow.setDate(todayStart.getDate() + 3);
  threeDaysFromNow.setHours(23, 59, 59, 999);

  const overdueFollowUps = await Application.find({
    user: userId,
    status: { $nin: ['Offer', 'Rejected'] },
    followUpDate: { $lt: todayStart },
  })
    .sort({ followUpDate: 1 })
    .select('company role status followUpDate');

  const upcomingFollowUps = await Application.find({
    user: userId,
    status: { $nin: ['Offer', 'Rejected'] },
    followUpDate: {
      $gte: todayStart,
      $lte: threeDaysFromNow,
    },
  })
    .sort({ followUpDate: 1 })
    .select('company role status followUpDate');

  return {
    totalApplications,
    statusBreakdown: statusBreakdownObj,
    activeApplications,
    responseRate,
    followUps: {
      overdue: overdueFollowUps,
      upcoming: upcomingFollowUps,
    },
  };
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getApplicationStats,
  cleanOptionalFields,
  assertValidObjectId,
};