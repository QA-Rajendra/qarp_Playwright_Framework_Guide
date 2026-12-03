const AppError = require('../utils/AppError');

/**
 * Handles unmatched API routes with a 404 error.
 */
function notFound(req, res, next) {
  next(new AppError(`API endpoint not found: ${req.method} ${req.originalUrl}`, 404));
}

module.exports = notFound;
