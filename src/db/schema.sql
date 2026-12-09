-- Database schema. Run with: npm run migrate
-- IF NOT EXISTS makes it safe to run more than once.
CREATE TABLE IF NOT EXISTS todos (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      TEXT NOT NULL,
  done       BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
