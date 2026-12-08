// Rejects requests that didn't say they're sending JSON.
export function requireJsonBody(req, res, next) {
  if (!req.is('application/json')) {
    return res.status(415).json({ error: 'Content-Type must be application/json' });
  }
  next();
}
