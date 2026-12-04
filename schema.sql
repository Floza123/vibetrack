CREATE TABLE IF NOT EXISTS weekly_workspaces (
  token_hash TEXT PRIMARY KEY,
  revision INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS weekly_workspace_chunks (
  token_hash TEXT NOT NULL REFERENCES weekly_workspaces(token_hash) ON DELETE CASCADE,
  part INTEGER NOT NULL,
  content TEXT NOT NULL,
  PRIMARY KEY (token_hash, part)
);
