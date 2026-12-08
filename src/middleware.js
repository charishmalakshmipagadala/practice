// Logs one line per request, after the response has been sent.
export function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
}

// Checks that :id is a positive whole number and saves it as req.todoId.
export function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'id must be a positive whole number' });
  }
  req.todoId = id;
  next();
}

// Rejects requests that didn't say they're sending JSON.
export function requireJsonBody(req, res, next) {
  if (!req.is('application/json')) {
    return res.status(415).json({ error: 'Content-Type must be application/json' });
  }
  next();
}
