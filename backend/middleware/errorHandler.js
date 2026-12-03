const { sendError } = require('../utils/apiResponse');

/**
 * Centralized Express error handler preventing internal stack trace leaks.
 */
function errorHandler(err, req, res, _next) {
  if (err && err.isOperational) {
    return sendError(res, err.statusCode || 400, err.message);
  }

  if (err && err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Invalid JSON request payload');
  }

  console.error('Unhandled server error:', err && err.message ? err.message : err);
  return sendError(res, 500, 'Internal server error');
}

module.exports = errorHandler;
