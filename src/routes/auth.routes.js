// Mounted at /auth in app.js.
import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { requireJsonBody } from '../middleware/requireJsonBody.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { registerSchema, loginSchema } from '../schemas/auth.schemas.js';

const router = Router();

router.post('/register', requireJsonBody, validate(registerSchema), auth.register);
router.post('/login', requireJsonBody, validate(loginSchema), auth.login);
router.get('/me', requireAuth, auth.me);

export default router;
