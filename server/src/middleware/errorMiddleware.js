import { errorResponse } from '../utils/apiResponse.js';

export class HttpError extends Error {
  constructor(statusCode, message, code) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function notFoundMiddleware(_request, _response, next) {
  next(new HttpError(404, 'Route not found.', 'NOT_FOUND'));
}

export function errorMiddleware(error, _request, response, next) {
  if (response.headersSent) return next(error);

  let statusCode = 500;
  let message = 'Internal server error.';
  let code = 'INTERNAL_ERROR';

  if (error instanceof HttpError) {
    ({ statusCode, message, code } = error);
  } else if (error?.name === 'ValidationError') {
    statusCode = 400;
    message = 'Task data is invalid.';
    code = 'VALIDATION_ERROR';
  } else if (error?.name === 'CastError' || error?.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request contains an invalid value.';
    code = 'VALIDATION_ERROR';
  } else {
    console.error('Unhandled API error:', error?.name || 'Error');
  }

  return response.status(statusCode).json(errorResponse(message, code));
}
