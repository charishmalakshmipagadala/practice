import { AppError } from '../error.js';

// Checks that :id is a positive whole number and saves it as req.todoId.
export function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('id must be a positive whole number', 400);
  }
  req.todoId = id;
  next();
}
