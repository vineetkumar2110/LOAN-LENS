// An Error that carries an HTTP status code, so the error handler knows what to reply with.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details; // optional: { fieldName: 'what is wrong' }
  }
}
