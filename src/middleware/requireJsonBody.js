import { AppError } from '../error.js';

// Rejects requests that didn't say they're sending JSON.
export function requireJsonBody(req, res, next) {
  if (!req.is('application/json')) {
    throw new AppError('Content-Type must be application/json', 415);
  }
  next();
}
