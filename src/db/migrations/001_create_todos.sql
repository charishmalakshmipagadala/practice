-- IF NOT EXISTS: databases created before migrations existed already have this table.
CREATE TABLE IF NOT EXISTS todos (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      TEXT NOT NULL,
  done       BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
