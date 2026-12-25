CREATE TABLE IF NOT EXISTS builds (
  id TEXT PRIMARY KEY NOT NULL,
  key_hash TEXT,
  revision INTEGER NOT NULL CHECK (revision > 0),
  payload TEXT,
  CHECK ((payload IS NULL) = (key_hash IS NULL))
);
