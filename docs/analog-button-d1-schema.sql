-- The Analog Button — Stage 2 Cloudflare D1 Community Pool Schema ($0/mo free tier)
-- Apply via: npx wrangler d1 execute analog-pool-db --file=docs/analog-button-d1-schema.sql

CREATE TABLE IF NOT EXISTS community_activities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  prompt TEXT NOT NULL,
  duration_mins INTEGER NOT NULL CHECK (duration_mins BETWEEN 10 AND 300),
  markers_21 TEXT NOT NULL CHECK (length(markers_21) = 21),
  category TEXT NOT NULL DEFAULT 'Out There',
  author_handle TEXT NOT NULL DEFAULT 'Community Builder',
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'flagged', 'removed')),
  ip_bucket TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_community_status_created
  ON community_activities (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_community_rate_limit
  ON community_activities (ip_bucket, created_at DESC);
