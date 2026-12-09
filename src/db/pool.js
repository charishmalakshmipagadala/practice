import pg from 'pg';

// One shared pool for the whole app: keeps a few connections open and reuses them.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
