const applicationService = require('../services/application.service');

const createApplication = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const application = await applicationService.createApplication(userId, req.body);
    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      data: { applicationId: application._id },
    });
  } catch (error) {
    next(error);
  }
};

const getApplications = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const { applications, meta } = await applicationService.getApplications(userId, req.query);
    res.status(200).json({
      success: true,
      message: 'Applications retrieved successfully',
      data: { applications, meta },
    });
  } catch (error) {
    next(error);
  }
};

const getApplicationById = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const application = await applicationService.getApplicationById(userId, req.params.id);
    res.status(200).json({
      success: true,
      message: 'Application retrieved successfully',
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

const updateApplication = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const application = await applicationService.updateApplication(userId, req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

const deleteApplication = async (req, res, next) => {
  try {
    const { userId } = req.user;
    await applicationService.deleteApplication(userId, req.params.id);
    res.status(200).json({
      success: true,
      message: 'Application deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getApplicationStats = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const stats = await applicationService.getApplicationStats(userId);
    res.status(200).json({
      success: true,
      message: 'Application statistics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getApplicationStats,
};
