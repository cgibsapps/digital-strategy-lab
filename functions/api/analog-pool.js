/**
 * Cloudflare Pages Function — /api/analog-pool
 * Stage 2 Global Community Pool for The Analog Button ($0/mo on Cloudflare D1 + optional Workers AI).
 *
 * Bindings expected in Cloudflare Pages Settings:
 *   - ANALOG_POOL_DB (D1 Database bound to analog-pool-db)
 *   - AI (Optional Workers AI binding for extra toxicity classification)
 */

const BLOCKED_ROOTS = [
  "fuck", "shit", "bitch", "bastard", "asshole", "cunt", "twat", "whore", "slut",
  "porn", "porno", "hentai", "nsfw", "nudes", "dildo", "orgasm", "masturbat",
  "nigger", "nigga", "faggot", "dyke", "tranny", "retard", "spic", "chink", "kike",
  "suicide", "selfharm", "overdose", "cocaine", "heroin", "fentanyl", "shoplift",
  "arson", "vandal", "trespass", "pipebomb", "doxx", "drunk driv"
];

const URL_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|xyz|tv|me|gg|app)\b)/i;
const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const PHONE_RE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/;
const LEET = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s", "!": "i" };

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": status === 200 ? "public, max-age=60" : "no-store"
    }
  });
}

function normalizeText(raw) {
  const s = String(raw || "").normalize("NFKD").replace(/[\u0300-\u036f\u200B-\u200D\uFEFF]/g, "").toLowerCase();
  let out = "";
  for (const ch of s) out += LEET[ch] || ch;
  return out.replace(/[^a-z0-9\s]/g, " ").replace(/(.)\1{2,}/g, "$1").replace(/\s+/g, " ").trim();
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
}

export async function onRequestGet({ env }) {
  if (!env.ANALOG_POOL_DB) {
    return json({ mode: "unconfigured", items: [] }, 503);
  }
  const { results } = await env.ANALOG_POOL_DB
    .prepare(
      `SELECT id, title, prompt, duration_mins AS durationMins, markers_21 AS markers,
              category, author_handle AS author, created_at AS createdAt
       FROM community_activities
       WHERE status = 'approved'
       ORDER BY created_at DESC
       LIMIT 500`
    )
    .all();

  const items = (results || []).map(r => ({ ...r, source: "user-created" }));
  return json({ mode: "d1", count: items.length, items });
}

export async function onRequestPost({ request, env }) {
  if (!env.ANALOG_POOL_DB) {
    return json({ error: "D1 database binding ANALOG_POOL_DB not configured yet." }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON payload." }, 400);
  }

  const title = String(body.title || "").trim();
  const prompt = String(body.prompt || "").trim();
  const durationMins = Math.round(Number(body.durationMins));
  const markers = String(body.markers || "").trim();
  const category = String(body.category || "Out There").trim().slice(0, 32);
  const author = (String(body.author || "Community Builder").trim() || "Community Builder").slice(0, 32);

  if (title.length < 5 || title.length > 70) {
    return json({ error: "Title must be 5–70 characters." }, 400);
  }
  if (prompt.length < 15 || prompt.length > 200) {
    return json({ error: "Action prompt must be 15–200 characters." }, 400);
  }
  if (!Number.isFinite(durationMins) || durationMins < 10 || durationMins > 300) {
    return json({ error: "Duration must be between 10 and 300 minutes." }, 400);
  }
  if (!/^[012]{21}$/.test(markers)) {
    return json({ error: "All 21 'This vs. That' markers are required." }, 400);
  }

  const combined = `${title} ${prompt} ${author}`;
  if (URL_RE.test(combined) || EMAIL_RE.test(combined) || PHONE_RE.test(combined)) {
    return json({ error: "Links, emails, and phone numbers are not permitted." }, 400);
  }

  const norm = normalizeText(combined);
  if (BLOCKED_ROOTS.some(w => new RegExp(`\\b${w}`, "i").test(norm))) {
    return json({ error: "Please keep submissions non-vulgar and safe for everyone." }, 400);
  }

  // Anonymous hashed-IP rate limit: max 5 submissions per hour
  const ip = request.headers.get("CF-Connecting-IP") || "anon";
  const ipBucket = await sha256Hex(`${ip}::analog-pool-v1`);
  const recent = await env.ANALOG_POOL_DB
    .prepare(
      `SELECT COUNT(*) AS cnt FROM community_activities
       WHERE ip_bucket = ? AND created_at >= datetime('now', '-1 hour')`
    )
    .bind(ipBucket)
    .first();

  if (recent && Number(recent.cnt) >= 5) {
    return json({ error: "Rate limit reached (5 community ideas per hour). Try again shortly!" }, 429);
  }

  // Duplicate title guard
  const dup = await env.ANALOG_POOL_DB
    .prepare(`SELECT id FROM community_activities WHERE lower(title) = lower(?) LIMIT 1`)
    .bind(title)
    .first();
  if (dup) {
    return json({ error: "An activity with that exact title is already in the community pool." }, 409);
  }

  // Optional Workers AI secondary safety classification (fail-open if quota reached)
  if (env.AI) {
    try {
      const aiRes = await env.AI.run("@cf/meta/llama-3.1-8b-instruct-fast", {
        messages: [
          {
            role: "system",
            content: "Reply strictly SAFE or UNSAFE. Mark UNSAFE if the user activity contains vulgarity, sexual content, hate speech, harassment, illegal acts, or physical danger."
          },
          { role: "user", content: `Title: ${title}\nPrompt: ${prompt}` }
        ],
        max_tokens: 6
      });
      const verdict = String(aiRes?.response || "").trim().toUpperCase();
      if (verdict.startsWith("UNSAFE")) {
        return json({ error: "This idea was flagged by the safety check. Please keep submissions wholesome and safe." }, 400);
      }
    } catch {
      // Fail open gracefully if free-tier Neurons are exhausted; blocklist already ran above
    }
  }

  const id = `uc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const createdAt = new Date().toISOString();

  await env.ANALOG_POOL_DB
    .prepare(
      `INSERT INTO community_activities
         (id, title, prompt, duration_mins, markers_21, category, author_handle, status, ip_bucket, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?)`
    )
    .bind(id, title, prompt, durationMins, markers, category, author, ipBucket, createdAt)
    .run();

  return json({
    ok: true,
    item: {
      id,
      title,
      prompt,
      durationMins,
      markers,
      category,
      author,
      source: "user-created",
      createdAt
    }
  }, 201);
}
