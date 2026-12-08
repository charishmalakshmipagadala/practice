
// Checks that :id is a positive whole number and saves it as req.todoId.
export function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'id must be a positive whole number' });
  }
  req.todoId = id;
  next();
}

