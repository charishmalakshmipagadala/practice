CREATE TABLE users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,          -- never the password itself
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
