// Data access for todos, backed by PostgreSQL.
// Takes plain values, returns plain objects, throws NotFoundError. Never sees req/res.
//
// Every function takes the owner's userId first, and EVERY query filters by user_id.
// Missing it in even one query would let users read or change each other's todos.
import { pool } from '../db/pool.js';
import { NotFoundError } from '../error.js';

// Columns every query returns, with created_at renamed to camelCase for JS.
// user_id isn't returned: it's always the caller's own id.
const COLUMNS = 'id, title, done, created_at AS "createdAt"';

// filters: { done?: boolean, search?: string, limit: number, offset: number }
export async function getTodos(userId, { done, search, limit = 20, offset = 0 } = {}) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS}
       FROM todos
      WHERE user_id = $1
        AND ($2::boolean IS NULL OR done = $2)
        AND ($3::text IS NULL OR title ILIKE $3)
      ORDER BY id
      LIMIT $4 OFFSET $5`,
    [userId, done ?? null, search ? `%${search}%` : null, limit, offset],
  );
  return rows;
}

export async function getTodoById(userId, id) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM todos WHERE id = $1 AND user_id = $2`,
    [id, userId],
  );
  if (rows.length === 0) {
    // Also what another user's todo looks like: 404, so we don't reveal that it exists.
    throw new NotFoundError('Todo not found');
  }
  return rows[0];
}

export async function createTodo(userId, title) {
  const { rows } = await pool.query(
    `INSERT INTO todos (title, user_id) VALUES ($1, $2) RETURNING ${COLUMNS}`,
    [title, userId],
  );
  return rows[0];
}

// fields: { title?, done? }. Fields left out keep their current value (COALESCE).
export async function updateTodo(userId, id, { title, done }) {
  const { rows } = await pool.query(
    `UPDATE todos
        SET title = COALESCE($3, title),
            done  = COALESCE($4, done)
      WHERE id = $1 AND user_id = $2
      RETURNING ${COLUMNS}`,
    [id, userId, title ?? null, done ?? null],
  );
  if (rows.length === 0) {
    throw new NotFoundError('Todo not found');
  }
  return rows[0];
}

export async function deleteTodo(userId, id) {
  const { rowCount } = await pool.query(
    'DELETE FROM todos WHERE id = $1 AND user_id = $2',
    [id, userId],
  );
  if (rowCount === 0) {
    throw new NotFoundError('Todo not found');
  }
}
