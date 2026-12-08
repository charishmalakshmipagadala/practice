// Errors that carry an HTTP status code.
// Code anywhere can throw these; the error handler turns them into responses.
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Not Found') {
    super(message, 404);
  }
}

// 400 with a list of what was wrong, e.g. [{ field: 'title', message: '...' }]
export class ValidationError extends AppError {
  constructor(details, message = 'Invalid request') {
    super(message, 400);
    this.details = details;
  }
}
