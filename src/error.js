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

// 401: not logged in, or the token is missing, invalid or expired.
export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

// 409: the request clashes with existing data, e.g. an email that's already registered.
export class ConflictError extends AppError {
  constructor(message = 'Conflict') {
    super(message, 409);
  }
}

// 400 with a list of what was wrong, e.g. [{ field: 'title', message: '...' }]
export class ValidationError extends AppError {
  constructor(details, message = 'Invalid request') {
    super(message, 400);
    this.details = details;
  }
}
