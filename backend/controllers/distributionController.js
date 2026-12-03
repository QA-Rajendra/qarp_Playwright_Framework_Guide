const path = require('path');
const distributionService = require('../services/distributionService');
const { sendSuccess } = require('../utils/apiResponse');

async function getOverview(req, res, next) {
  try {
    const data = distributionService.getOverview();
    return sendSuccess(res, 200, 'Framework overview loaded successfully', data);
  } catch (error) {
    return next(error);
  }
}

async function getPackageFile(req, res, next) {
  try {
    const data = distributionService.getPackageFileContent(req.query.path);
    return sendSuccess(res, 200, 'Framework file loaded successfully', data);
  } catch (error) {
    return next(error);
  }
}

async function getDependencies(req, res, next) {
  try {
    const data = distributionService.getDependenciesReport();
    return sendSuccess(res, 200, 'Dependencies metadata loaded successfully', data);
  } catch (error) {
    return next(error);
  }
}

async function checkCompatibility(req, res, next) {
  try {
    const data = distributionService.analyzeCompatibility(req.body || {});
    return sendSuccess(res, 200, 'Compatibility analysis completed', data);
  } catch (error) {
    return next(error);
  }
}

async function buildCommands(req, res, next) {
  try {
    const data = distributionService.generateInstallCommands(req.body || {});
    return sendSuccess(res, 200, 'Installation commands generated', data);
  } catch (error) {
    return next(error);
  }
}

async function exportTarball(req, res, next) {
  try {
    const data = await distributionService.exportFrameworkPackage(req.body || {});
    return sendSuccess(res, 201, 'Framework NPM archive exported successfully', data);
  } catch (error) {
    return next(error);
  }
}

async function downloadTarball(req, res, next) {
  try {
    const filePath = distributionService.resolveExportArchivePath(req.params.filename);
    return res.download(filePath, path.basename(filePath));
  } catch (error) {
    return next(error);
  }
}

async function initProject(req, res, next) {
  try {
    const data = distributionService.initializeSandboxProject(req.body || {});
    return sendSuccess(res, 200, data.dryRun ? 'Dry-run plan ready' : 'Project initialized successfully', data);
  } catch (error) {
    return next(error);
  }
}

async function getVersions(req, res, next) {
  try {
    const data = distributionService.getVersionInfo();
    return sendSuccess(res, 200, 'Version metadata fetched', data);
  } catch (error) {
    return next(error);
  }
}

async function bumpVersion(req, res, next) {
  try {
    const data = distributionService.bumpFrameworkVersion(req.body || {});
    return sendSuccess(res, 200, `Framework bumped to v${data.currentVersion}`, data);
  } catch (error) {
    return next(error);
  }
}

async function getHistory(req, res, next) {
  try {
    const data = distributionService.getHistory({
      query: req.query.q,
      status: req.query.status,
    });
    return sendSuccess(res, 200, 'Installation history fetched', data);
  } catch (error) {
    return next(error);
  }
}

async function createHistoryRecord(req, res, next) {
  try {
    const record = distributionService.addHistoryRecord(req.body || {});
    return sendSuccess(res, 201, 'Installation event recorded', record);
  } catch (error) {
    return next(error);
  }
}

async function deleteHistoryRecord(req, res, next) {
  try {
    const result = distributionService.deleteHistoryRecord(req.params.id);
    return sendSuccess(res, 200, 'Installation record removed', result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getOverview,
  getPackageFile,
  getDependencies,
  checkCompatibility,
  buildCommands,
  exportTarball,
  downloadTarball,
  initProject,
  getVersions,
  bumpVersion,
  getHistory,
  createHistoryRecord,
  deleteHistoryRecord,
};
