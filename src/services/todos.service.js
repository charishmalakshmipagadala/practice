// Data access for todos, backed by PostgreSQL.
// Takes plain values, returns plain objects, throws NotFoundError. Never sees req/res.
import { pool } from '../db/pool.js';
import { NotFoundError } from '../error.js';

// Columns every query returns, with created_at renamed to camelCase for JS.
const COLUMNS = 'id, title, done, created_at AS "createdAt"';

// filters: { done?: boolean, search?: string, limit: number, offset: number }
export async function getTodos({ done, search, limit = 20, offset = 0 } = {}) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS}
       FROM todos
      WHERE ($1::boolean IS NULL OR done = $1)
        AND ($2::text IS NULL OR title ILIKE $2)
      ORDER BY id
      LIMIT $3 OFFSET $4`,
    [done ?? null, search ? `%${search}%` : null, limit, offset],
  );
  return rows;
}

export async function getTodoById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM todos WHERE id = $1`, [id]);
  if (rows.length === 0) {
    throw new NotFoundError('Todo not found');
  }
  return rows[0];
}

export async function createTodo(title) {
  const { rows } = await pool.query(
    `INSERT INTO todos (title) VALUES ($1) RETURNING ${COLUMNS}`,
    [title],
  );
  return rows[0];
}

// fields: { title?, done? }. Fields left out keep their current value (COALESCE).
export async function updateTodo(id, { title, done }) {
  const { rows } = await pool.query(
    `UPDATE todos
        SET title = COALESCE($2, title),
            done  = COALESCE($3, done)
      WHERE id = $1
      RETURNING ${COLUMNS}`,
    [id, title ?? null, done ?? null],
  );
  if (rows.length === 0) {
    throw new NotFoundError('Todo not found');
  }
  return rows[0];
}

export async function deleteTodo(id) {
  const { rowCount } = await pool.query('DELETE FROM todos WHERE id = $1', [id]);
  if (rowCount === 0) {
    throw new NotFoundError('Todo not found');
  }
}
