import { UnauthorizedError } from '../error.js';
import { verifyToken } from '../services/auth.service.js';

// Lets the request through only with a valid token: "Authorization: Bearer <token>".
// On success, later middleware and controllers can read req.user.id.
export function requireAuth(req, res, next) {
  const header = req.get('Authorization') ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new UnauthorizedError('Missing token. Send "Authorization: Bearer <token>"');
  }

  req.user = { id: verifyToken(token) }; // throws 401 if invalid or expired
  next();
}
