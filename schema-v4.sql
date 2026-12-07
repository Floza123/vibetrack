-- Additive migration. Existing accounts, sessions and weeks remain unchanged.
CREATE TABLE IF NOT EXISTS vt_extra_heads (
  member_id TEXT NOT NULL REFERENCES vt_members(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (member_id, kind)
);
CREATE TABLE IF NOT EXISTS vt_extra_parts (
  member_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  part INTEGER NOT NULL,
  content TEXT NOT NULL,
  PRIMARY KEY (member_id, kind, part),
  FOREIGN KEY (member_id, kind) REFERENCES vt_extra_heads(member_id, kind) ON DELETE CASCADE
);
