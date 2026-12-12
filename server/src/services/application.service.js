const User = require('../models/User.model');
const Application = require('../models/Application.model');
const AppError = require('../utils/AppError');

const cleanOptionalFields = (payload) => {
  const cleaned = { ...payload };
  // Handle optional fields that should be cleared on empty string
  const fieldsToClear = ['followUpDate', 'jobUrl', 'appliedDate'];
  fieldsToClear.forEach((field) => {
    if (cleaned[field] === '' || cleaned[field] === null) {
      delete cleaned[field];
    }
  });
  return cleaned;
};

const createApplication = async (userId, payload) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Clean optional fields that should be cleared on empty string
  const cleanedPayload = cleanOptionalFields(payload);

  // Initialize statusHistory
  const statusHistory = [
    {
      status: cleanedPayload.status || 'Applied',
      changedAt: cleanedPayload.appliedDate || new Date(),
      note: 'Application created',
    },
  ];

  const application = await Application.create({
    ...cleanedPayload,
    user: userId,
    statusHistory,
  });

  return application;
};

const getApplications = async (userId, query) => {
  const { search, status, jobType, workMode, sortBy, order, page, limit } = query || {};

  // Build filter object
  const filter = { user: userId };

  // Apply status filter
  if (status) {
    filter.status = status;
  }

  // Apply jobType filter
  if (jobType) {
    filter.jobType = jobType;
  }

  // Apply workMode filter
  if (workMode) {
    filter.workMode = workMode;
  }

  // Apply search filter (case-insensitive regex on company or role, safely escaped)
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { company: new RegExp(escapedSearch, 'i') },
      { role: new RegExp(escapedSearch, 'i') },
    ];
  }

  // Determine sort options
  const sortOptions = {};
  if (sortBy) {
    sortOptions[sortBy] = order === 'desc' ? -1 : 1;
  } else {
    // Default sort by appliedDate descending
    sortOptions.appliedDate = -1;
  }

  // Parse pagination
  const currentPage = parseInt(page) || 1;
  const pageSize = parseInt(limit) || 10;
  const skip = (currentPage - 1) * pageSize;

  // Count total documents
  const total = await Application.countDocuments(filter);

  // Fetch applications with pagination and sorting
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

  // If status is provided and differs from current status, append to statusHistory
  if (payload.status && payload.status !== application.status) {
    application.statusHistory.push({
      status: payload.status,
      changedAt: new Date(),
      note: payload.statusNote || 'Status updated',
    });
  }

  // Clean optional fields that should be cleared on empty string
  const cleanedPayload = cleanOptionalFields(payload);

  // Update the application fields
  const updatedApplication = await Application.findByIdAndUpdate(
    applicationId,
    {
      ...cleanedPayload,
      status: cleanedPayload.status !== undefined ? cleanedPayload.status : application.status,
    },
    { new: true, runValidators: true }
  );

  return updatedApplication;
};

const deleteApplication = async (userId, applicationId) => {
  const application = await getApplicationById(userId, applicationId);

  await Application.findByIdAndDelete(applicationId);

  return { message: 'Application deleted successfully' };
};

const getApplicationStats = async (userId) => {
  // 1. Total applications count
  const totalApplications = await Application.countDocuments({ user: userId });

  // 2. Status breakdown - count for all 6 statuses
  const statusBreakdown = await Application.aggregate([
    { $match: { user: new require('mongoose').Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  // Initialize all 6 statuses to 0
  const statuses = ['Saved', 'Applied', 'Assessment', 'Interviewing', 'Offer', 'Rejected'];
  const statusBreakdownObj = {};
  statuses.forEach((s) => (statusBreakdownObj[s] = 0));

  // Populate actual counts
  statusBreakdown.forEach((item) => {
    if (statusBreakdownObj.hasOwnProperty(item._id)) {
      statusBreakdownObj[item._id] = item.count;
    }
  });

  // 3. Active applications: Applied + Assessment + Interviewing
  const activeApplications = await Application.countDocuments({
    user: userId,
    status: { $in: ['Applied', 'Assessment', 'Interviewing'] },
  });

  // 4. Response rate: percentage of non-Saved applications that progressed
  // Non-Saved = total - Saved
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
    responseRate = Math.round((progressedApplications / nonSavedApplications) * 10) / 10;
  }

  // 5. Follow-ups analysis
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0); // start of today (midnight)
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(todayStart.getDate() + 3);
  threeDaysFromNow.setHours(23, 59, 59, 999); // end of 3rd day

  // Overdue: active applications (not Offer/Rejected) where followUpDate < start of today
  const overdueFollowUps = await Application.countDocuments({
    user: userId,
    status: { $nin: ['Offer', 'Rejected'] },
    followUpDate: { $lt: todayStart },
  });

  // Upcoming: active applications where followUpDate is between today and 3 days from now, sorted by followUpDate ascending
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
};