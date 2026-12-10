// HTTP layer for /auth. Input is already validated (req.validated); errors go to the error handler.
import * as authService from '../services/auth.service.js';

// POST /auth/register
export async function register(req, res) {
  const { email, password } = req.validated;
  const user = await authService.register(email, password);
  res.status(201).json(user);
}

// POST /auth/login
export async function login(req, res) {
  const { email, password } = req.validated;
  const token = await authService.login(email, password);
  res.json({ token });
}

// GET /auth/me: who does this token belong to? (req.user is set by requireAuth)
export async function me(req, res) {
  const user = await authService.getUserById(req.user.id);
  res.json(user);
}
