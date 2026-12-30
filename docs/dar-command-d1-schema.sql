-- Cloudflare D1 Schema for Private DAR Digital Ops Command Workbench
-- Run once: npx wrangler d1 execute dar-command-db --remote --file=docs/dar-command-d1-schema.sql

CREATE TABLE IF NOT EXISTS dar_workspace_state (
  id TEXT PRIMARY KEY,
  state_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
