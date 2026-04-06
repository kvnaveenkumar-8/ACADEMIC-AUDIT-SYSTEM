/**
 * Send a standardized success response
 */
const sendSuccess = (res, statusCode = 200, message = "Success", data = {}) => {
  res.status(statusCode).json({ success: true, message, ...data });
};

/**
 * Send a standardized error response
 */
const sendError = (res, statusCode = 500, message = "Server Error") => {
  res.status(statusCode).json({ success: false, message });
};

/**
 * Async wrapper to avoid try-catch in every controller
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { sendSuccess, sendError, asyncHandler };
