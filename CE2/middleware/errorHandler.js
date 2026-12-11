// Every error in the app ends up here and is turned into a consistent JSON reply.
export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// Express recognises error handlers by their 4 parameters, so keep `next` even if unused.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;
  let details = err.details;

  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body is not valid JSON';
  } else if (err.code === 11000) {
    status = 409; // duplicate key, e.g. email already registered
    message = 'That value is already in use';
  } else if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    message = 'Please check your inputs';
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  }

  if (status >= 500) {
    console.error(err); // full detail stays in the server log only
    message = 'Something went wrong on our side';
    details = undefined;
  }

  res.status(status).json({ message, ...(details ? { details } : {}) });
}
