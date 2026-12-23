-- Stampbook Stage 2 — Free Cloudflare D1 SQLite Schema
-- Free tier: 5M row reads/day, 100k row writes/day, 5 GB storage ($0/month, zero idle pausing).
--
-- Privacy Boundary:
--   Personal stamps, trip memories, wishlist items, and Private lists NEVER touch D1;
--   they remain 100% local in the visitor's browser.
--   D1 stores ONLY Public ("User-Created") community bucket lists, aggregate adoption/upvote
--   counters, and daily-salted SHA-256 rate-limit/report hashes (zero raw IP addresses, zero PII).
--
-- Run once after creating your `stampbook-db` database:
--   npx wrangler d1 execute stampbook-db --remote --file=./docs/stampbook-d1-schema.sql
-- (Or paste directly into Cloudflare Dashboard -> D1 -> stampbook-db -> Console -> Execute.)

CREATE TABLE IF NOT EXISTS stampbook_public_lists (
    id TEXT PRIMARY KEY,                         -- Server-minted short ID (sb_<12 chars>)
    title TEXT NOT NULL,
    theme TEXT NOT NULL DEFAULT 'Personal Goal',
    icon TEXT NOT NULL DEFAULT '📌',
    creator TEXT NOT NULL DEFAULT '@traveler',
    description TEXT NOT NULL DEFAULT '',
    items_json TEXT NOT NULL,                    -- JSON array of { id, placeId, label, region }
    pin_salt TEXT NOT NULL DEFAULT '',           -- Per-list random salt for 4-digit Author Edit PIN
    edit_pin_hash TEXT NOT NULL DEFAULT '',      -- SHA-256(salt + ':' + pin); empty if no PIN set
    adoptions_count INTEGER NOT NULL DEFAULT 1,
    upvotes_count INTEGER NOT NULL DEFAULT 0,
    reports_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active',       -- 'active' | 'flagged' (auto-hidden at >= 3 unique reports)
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sb_lists_status_created
    ON stampbook_public_lists (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_sb_lists_status_adoptions
    ON stampbook_public_lists (status, adoptions_count DESC);

CREATE INDEX IF NOT EXISTS idx_sb_lists_status_upvotes
    ON stampbook_public_lists (status, upvotes_count DESC);

CREATE INDEX IF NOT EXISTS idx_sb_lists_theme
    ON stampbook_public_lists (status, theme);

-- Zero-PII rate-limit table (stores ONLY daily-salted SHA-256 hash of caller IP + hourly bucket)
CREATE TABLE IF NOT EXISTS stampbook_rate_limits (
    bucket_key TEXT PRIMARY KEY,
    hit_count INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Zero-PII duplicate-report & duplicate-upvote guard (stores ONLY list_id + action + daily-salted hash)
CREATE TABLE IF NOT EXISTS stampbook_reactions (
    reaction_key TEXT PRIMARY KEY,               -- '<list_id>:<action>:<actor_hash>'
    list_id TEXT NOT NULL,
    action TEXT NOT NULL,                        -- 'report'
    reason TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sb_reactions_list
    ON stampbook_reactions (list_id, action);
