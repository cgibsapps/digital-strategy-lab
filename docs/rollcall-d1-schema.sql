-- Rollcall Live (Stage 2) — Cloudflare D1 SQLite Schema
-- Free tier: 5M row reads/day, 100k row writes/day, 5 GB storage ($0/month).
-- Run once after creating your D1 database:
--   npx wrangler d1 execute rollcall-db --remote --file=./docs/rollcall-d1-schema.sql

CREATE TABLE IF NOT EXISTS rollcall_trips (
    trip_id TEXT PRIMARY KEY,                  -- Server-minted unguessable token (rc_<20 chars>)
    salt TEXT NOT NULL,                        -- Per-trip cryptographic salt for PIN hashing
    host_pin_hash TEXT NOT NULL,               -- SHA-256 hash of set-once 6-digit Host PIN
    guest_pin_hash TEXT NOT NULL,              -- SHA-256 hash of changeable 4-digit Guest PIN
    payload_json TEXT NOT NULL,                -- Full trip JSON (private notes stripped server-side for guests)
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_rollcall_updated ON rollcall_trips (updated_at DESC);
