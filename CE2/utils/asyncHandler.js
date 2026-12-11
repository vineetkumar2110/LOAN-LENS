// Express 4 does not catch errors thrown inside async route handlers by itself.
// This wrapper forwards them to the error-handling middleware.
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
