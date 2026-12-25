CREATE TABLE IF NOT EXISTS discord_grants (
  digest TEXT PRIMARY KEY NOT NULL,
  owner TEXT NOT NULL,
  display_name TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS discord_grants_expiry ON discord_grants (expires_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS discord_builds (
  owner TEXT NOT NULL,
  id TEXT NOT NULL,
  payload TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (owner,id)
);
