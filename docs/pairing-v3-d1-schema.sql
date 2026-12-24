-- ============================================================================
-- The Pairing Engine v3 — Cloudflare D1 Schema (Zero PII · Anonymous Crowd Learning)
-- Run once via Wrangler:
--   npx wrangler d1 create pairing-v3-db
--   npx wrangler d1 execute pairing-v3-db --remote --file=docs/pairing-v3-d1-schema.sql
-- ============================================================================

CREATE TABLE IF NOT EXISTS pairing_v3_feedback (
    seed_key        TEXT NOT NULL,
    candidate_id    TEXT NOT NULL,
    candidate_title TEXT NOT NULL,
    candidate_med   TEXT NOT NULL,
    lens            TEXT NOT NULL DEFAULT 'echo',
    impressions     INTEGER NOT NULL DEFAULT 0,
    positive_clicks INTEGER NOT NULL DEFAULT 0,
    negative_clicks INTEGER NOT NULL DEFAULT 0,
    pivots          INTEGER NOT NULL DEFAULT 0,
    saves           INTEGER NOT NULL DEFAULT 0,
    plays           INTEGER NOT NULL DEFAULT 0,
    updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (seed_key, candidate_id, lens)
);

CREATE INDEX IF NOT EXISTS idx_v3_fb_seed_lens
    ON pairing_v3_feedback (seed_key, lens);

CREATE INDEX IF NOT EXISTS idx_v3_fb_candidate
    ON pairing_v3_feedback (candidate_id);

-- Global item quality priors (used for cold-start Bayesian smoothing)
CREATE TABLE IF NOT EXISTS pairing_v3_item_stats (
    candidate_id    TEXT PRIMARY KEY,
    candidate_med   TEXT NOT NULL,
    total_impressions INTEGER NOT NULL DEFAULT 0,
    total_positive  INTEGER NOT NULL DEFAULT 0,
    total_negative  INTEGER NOT NULL DEFAULT 0,
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
