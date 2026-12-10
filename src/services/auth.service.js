// Users, passwords and login tokens. Takes plain values, returns plain values, throws AppErrors.
// Never sees req/res.
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';
import { ConflictError, UnauthorizedError } from '../error.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const BCRYPT_COST = 12; // each hash takes ~100-300ms: fine for one login, slow for an attacker guessing billions

// Fail at startup, not on the first login, if the secret is missing.
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Add it to .env');
}

// Columns safe to send back to a client. Never includes password_hash.
const USER_COLUMNS = 'id, email, created_at AS "createdAt"';

// Used when the email doesn't exist, so a login takes the same time either way (see login()).
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_COST);

export async function register(email, password) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  try {
    const { rows } = await pool.query(
      `INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING ${USER_COLUMNS}`,
      [email, passwordHash],
    );
    return rows[0];
  } catch (err) {
    // 23505 = Postgres "unique_violation": the email column is UNIQUE.
    if (err.code === '23505') {
      throw new ConflictError('Email is already registered');
    }
    throw err; // anything else is a real problem → 500
  }
}

// Returns a signed token if the email and password match.
export async function login(email, password) {
  const { rows } = await pool.query(
    'SELECT id, password_hash FROM users WHERE email = $1',
    [email],
  );
  const user = rows[0];

  // Always run bcrypt, even for an unknown email. Otherwise unknown emails would answer
  // instantly and real ones slowly, and an attacker could time responses to find real accounts.
  const passwordOk = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);

  if (!user || !passwordOk) {
    // Same message for both cases, so the response doesn't reveal which emails exist.
    throw new UnauthorizedError('Invalid email or password');
  }

  return jwt.sign({ sub: String(user.id) }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Checks a token and returns the user id inside it. Throws 401 if it's invalid or expired.
export function verifyToken(token) {
  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    return Number(payload.sub);
  } catch {
    // jsonwebtoken throws its own errors (TokenExpiredError, JsonWebTokenError) with no
    // statusCode, which the error handler would turn into a 500. Make them a 401 instead.
    throw new UnauthorizedError('Invalid or expired token');
  }
}

export async function getUserById(id) {
  const { rows } = await pool.query(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [id]);
  if (rows.length === 0) {
    // The token was valid but the user has since been deleted.
    throw new UnauthorizedError('User no longer exists');
  }
  return rows[0];
}
