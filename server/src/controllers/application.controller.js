const asyncHandler = require('../utils/asyncHandler');
const applicationService = require('../services/application.service');

const createApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.createApplication(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Application created successfully',
    data: { application, applicationId: application._id },
  });
});

const getApplications = asyncHandler(async (req, res) => {
  const { applications, meta } = await applicationService.getApplications(req.user.id, req.query);
  res.status(200).json({
    success: true,
    message: 'Applications retrieved successfully',
    data: { applications, meta },
  });
});

const getApplicationById = asyncHandler(async (req, res) => {
  const application = await applicationService.getApplicationById(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Application retrieved successfully',
    data: { application },
  });
});

const updateApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.updateApplication(
    req.user.id,
    req.params.id,
    req.body
  );
  res.status(200).json({
    success: true,
    message: 'Application updated successfully',
    data: { application },
  });
});

const deleteApplication = asyncHandler(async (req, res) => {
  await applicationService.deleteApplication(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
  });
});

const getApplicationStats = asyncHandler(async (req, res) => {
  const stats = await applicationService.getApplicationStats(req.user.id);
  res.status(200).json({
    success: true,
    message: 'Application statistics retrieved successfully',
    data: stats,
  });
});

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getApplicationStats,
};
