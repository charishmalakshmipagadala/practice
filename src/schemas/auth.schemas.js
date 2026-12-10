// Validation for /auth requests.
import { z } from 'zod';

// Trim and lowercase BEFORE checking the format, so " Bob@Mail.com " and "bob@mail.com"
// are treated as the same account.
const email = z.string().trim().toLowerCase().pipe(z.email('must be a valid email address'));

// POST /auth/register
export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(8, 'password must be at least 8 characters')
    .max(72, 'password must be at most 72 characters'), // bcrypt ignores anything past 72 bytes
});

// POST /auth/login
// Only check that something was sent. Don't repeat the length rules here: they could change
// later, and old accounts must still be able to log in.
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'password is required'),
});
