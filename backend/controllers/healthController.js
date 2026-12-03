const { getDataStoreStatus } = require('../config/database');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * GET /api/health
 */
function getHealth(req, res) {
  const storeStatus = getDataStoreStatus();
  return sendSuccess(res, 200, 'API is healthy', {
    status: 'ok',
    dataMode: storeStatus.mode,
  });
}

module.exports = {
  getHealth,
};
