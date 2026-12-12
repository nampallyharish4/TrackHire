const crypto = require('crypto');

const generateId = () => crypto.randomBytes(12).toString('hex');

const createEmptyState = () => ({
  users: [],
  applications: [],
});

const state = createEmptyState();

const resetStore = () => {
  const fresh = createEmptyState();
  state.users = fresh.users;
  state.applications = fresh.applications;
};

const STATUSES = ['Saved', 'Applied', 'Assessment', 'Interviewing', 'Offer', 'Rejected'];

const filterAndPaginateApplications = (items, query = {}) => {
  const { search, status, jobType, workMode, sortBy, order, page, limit } = query || {};

  let filtered = items.slice();

  if (status) {
    filtered = filtered.filter((a) => a.status === status);
  }
  if (jobType) {
    filtered = filtered.filter((a) => a.jobType.toLowerCase() === jobType.toLowerCase());
  }
  if (workMode) {
    const normalizedMode = workMode.replace(/-/g, '').toLowerCase();
    filtered = filtered.filter(
      (a) => (a.workMode || '').replace(/-/g, '').toLowerCase() === normalizedMode
    );
  }
  if (search) {
    const term = search.toLowerCase();
    filtered = filtered.filter(
      (a) =>
        (a.company || '').toLowerCase().includes(term) ||
        (a.role || '').toLowerCase().includes(term)
    );
  }

  const ALLOWED_SORT_FIELDS = new Set(['appliedDate', 'followUpDate', 'updatedAt']);
  const sortField = ALLOWED_SORT_FIELDS.has(sortBy) ? sortBy : 'appliedDate';
  const dir = order === 'asc' ? 1 : -1;

  filtered.sort((a, b) => {
    const valA = a[sortField];
    const valB = b[sortField];
    if (!valA && !valB) return 0;
    if (!valA) return 1;
    if (!valB) return -1;
    const timeA = valA instanceof Date ? valA.getTime() : new Date(valA).getTime();
    const timeB = valB instanceof Date ? valB.getTime() : new Date(valB).getTime();
    if (!Number.isNaN(timeA) && !Number.isNaN(timeB)) {
      return (timeA - timeB) * dir;
    }
    return String(valA).localeCompare(String(valB)) * dir;
  });

  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize);
  const skip = (currentPage - 1) * pageSize;
  const applications = filtered.slice(skip, skip + pageSize);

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

const computeApplicationStats = (items, referenceDate = new Date()) => {
  const totalApplications = items.length;
  const statusBreakdown = {};
  STATUSES.forEach((s) => {
    statusBreakdown[s] = 0;
  });

  items.forEach((app) => {
    if (Object.prototype.hasOwnProperty.call(statusBreakdown, app.status)) {
      statusBreakdown[app.status] += 1;
    }
  });

  const activeStatuses = new Set(['Applied', 'Assessment', 'Interviewing']);
  const progressedStatuses = new Set(['Assessment', 'Interviewing', 'Offer', 'Rejected']);
  const closedStatuses = new Set(['Offer', 'Rejected']);

  const activeApplications = items.filter((a) => activeStatuses.has(a.status)).length;
  const nonSavedApplications = items.filter((a) => a.status !== 'Saved').length;
  const progressedApplications = items.filter((a) => progressedStatuses.has(a.status)).length;

  let responseRate = 0;
  if (nonSavedApplications > 0) {
    responseRate = Math.round((progressedApplications / nonSavedApplications) * 1000) / 10;
  }

  const todayStart = new Date(referenceDate);
  todayStart.setHours(0, 0, 0, 0);
  const threeDaysFromNow = new Date(todayStart);
  threeDaysFromNow.setDate(todayStart.getDate() + 3);
  threeDaysFromNow.setHours(23, 59, 59, 999);

  const serializeFollowUp = (a) => ({
    _id: a._id,
    company: a.company,
    role: a.role,
    status: a.status,
    followUpDate: a.followUpDate,
  });

  const overdueFollowUps = items
    .filter((a) => {
      if (closedStatuses.has(a.status) || !a.followUpDate) return false;
      return new Date(a.followUpDate) < todayStart;
    })
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
    .map(serializeFollowUp);

  const upcomingFollowUps = items
    .filter((a) => {
      if (closedStatuses.has(a.status) || !a.followUpDate) return false;
      const d = new Date(a.followUpDate);
      return d >= todayStart && d <= threeDaysFromNow;
    })
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
    .map(serializeFollowUp);

  return {
    totalApplications,
    statusBreakdown,
    activeApplications,
    responseRate,
    followUps: {
      overdue: overdueFollowUps,
      upcoming: upcomingFollowUps,
    },
  };
};

module.exports = {
  state,
  generateId,
  resetStore,
  filterAndPaginateApplications,
  computeApplicationStats,
};
