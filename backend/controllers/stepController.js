const stepService = require('../services/stepService');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * GET /api/steps
 */
async function listSteps(req, res, next) {
  try {
    const steps = await stepService.getAllSteps();
    return sendSuccess(res, 200, 'Steps fetched successfully', steps);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/steps/search?q=keyword
 */
async function searchSteps(req, res, next) {
  try {
    const matches = await stepService.searchSteps(req.query.q);
    return sendSuccess(res, 200, 'Search completed successfully', matches);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/steps/:stepId
 */
async function getStep(req, res, next) {
  try {
    const step = await stepService.getStepById(req.params.stepId);
    return sendSuccess(res, 200, 'Step fetched successfully', step);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listSteps,
  searchSteps,
  getStep,
};
