// Runs every migration file in ./migrations that hasn't run yet, in name order.
// Run with: npm run migrate
import { readdir, readFile } from 'node:fs/promises';
import { pool } from './pool.js';

const migrationsDir = new URL('./migrations/', import.meta.url);

async function migrate() {
  // Remembers which files have already run in this database.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name   TEXT PRIMARY KEY,
      run_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  const { rows } = await pool.query('SELECT name FROM schema_migrations');
  const done = new Set(rows.map((r) => r.name));

  const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();
  const pending = files.filter((f) => !done.has(f));

  if (pending.length === 0) {
    console.log('Nothing to migrate, database is up to date');
    return;
  }

  for (const file of pending) {
    const sql = await readFile(new URL(file, migrationsDir), 'utf8');

    // A transaction needs ONE connection for all its steps, so borrow one from the pool.
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      await client.query('COMMIT'); // the migration and its record are saved together...
      console.log(`✓ ${file}`);
    } catch (err) {
      await client.query('ROLLBACK'); // ...or neither is
      throw new Error(`${file} failed: ${err.message}`);
    } finally {
      client.release(); // give the connection back to the pool
    }
  }
}

try {
  await migrate();
} catch (err) {
  console.error('Migration failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end(); // close connections so the script can exit
}
