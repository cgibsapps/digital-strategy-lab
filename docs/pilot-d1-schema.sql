-- Common Thread — Live DC Pilot Production Schema (Cloudflare D1)
-- NOTE: Public Lab Demo (/projects/common-thread-pilot/) runs 100% locally in localStorage (zero PII).
-- Deploy this schema ONLY behind authenticated Cloudflare Pages Functions when running real paid DC pilots.

CREATE TABLE IF NOT EXISTS events (
    event_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    neighborhood TEXT NOT NULL,
    venue_name TEXT NOT NULL,
    event_date TEXT NOT NULL,
    pool_size INTEGER NOT NULL CHECK (pool_size IN (16, 24)),
    round_minutes INTEGER NOT NULL DEFAULT 6,
    post_activity TEXT NOT NULL,
    ticket_price_cents INTEGER NOT NULL DEFAULT 3800,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'clustered', 'live', 'voting', 'closed')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS attendees (
    attendee_id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    age_verified_21_plus INTEGER NOT NULL DEFAULT 0,
    phone_hash TEXT NOT NULL,                  -- SHA-256 salted hash for 1-person-1-account check
    sms_verified_at TEXT,
    vault_photo_r2_key TEXT,                   -- Private R2 object key (EXIF-stripped, never public)
    liveness_status TEXT NOT NULL DEFAULT 'pending' CHECK (liveness_status IN ('pending', 'passed', 'failed')),
    liveness_purged_at TEXT,                   -- Raw liveness frames purged within 24h of verification
    door_checked_in_at TEXT,                   -- Host confirmed physical match against vault photo
    neighborhood TEXT,
    intent_tier TEXT NOT NULL DEFAULT 'romance_open' CHECK (intent_tier IN ('romance_first', 'romance_open', 'curious')),
    track_group TEXT CHECK (track_group IN ('A', 'B')),
    seat_number INTEGER,
    vector_json TEXT NOT NULL,                 -- 5-dimension normalized profile scores
    quirk_fact TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rounds (
    round_id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    round_number INTEGER NOT NULL,
    table_number INTEGER NOT NULL,
    attendee_a_id TEXT NOT NULL REFERENCES attendees(attendee_id),
    attendee_b_id TEXT NOT NULL REFERENCES attendees(attendee_id),
    compatibility_score REAL NOT NULL,         -- Hidden from attendees live
    bonding_points_json TEXT NOT NULL          -- 3 curated talking points
);

CREATE TABLE IF NOT EXISTS next_morning_votes (
    vote_id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    voter_id TEXT NOT NULL REFERENCES attendees(attendee_id),
    target_id TEXT NOT NULL REFERENCES attendees(attendee_id),
    signal TEXT NOT NULL CHECK (signal IN ('spark', 'friend', 'pass')),
    submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(event_id, voter_id, target_id)
);

CREATE INDEX IF NOT EXISTS idx_attendees_event ON attendees(event_id);
CREATE INDEX IF NOT EXISTS idx_rounds_event_num ON rounds(event_id, round_number);
CREATE INDEX IF NOT EXISTS idx_votes_event_pair ON next_morning_votes(event_id, voter_id, target_id);
