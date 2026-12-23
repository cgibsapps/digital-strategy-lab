-- Stampbook Stage 2 — Cloudflare D1 Schema for Global "User-Created" Public Bucket Lists
-- Run with:
--   npx wrangler d1 execute stampbook-db --remote --file=docs/stampbook-d1-schema.sql
--
-- Privacy Note: Personal stamps, memories, wishlists, and Private lists NEVER go in D1;
-- they remain 100% local in the visitor's browser. D1 stores ONLY public community lists.

CREATE TABLE IF NOT EXISTS stampbook_public_lists (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Personal Goal',
    icon TEXT NOT NULL DEFAULT '📌',
    creator TEXT NOT NULL DEFAULT '@traveler',
    description TEXT NOT NULL DEFAULT '',
    items_json TEXT NOT NULL,
    edit_pin_hash TEXT DEFAULT '',
    adoptions_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_stampbook_public_created
    ON stampbook_public_lists (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_stampbook_public_category
    ON stampbook_public_lists (category);
