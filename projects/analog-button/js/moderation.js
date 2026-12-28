/**
 * The Analog Button, Cleanliness, PII, Screen-Free & Duplicate Gate
 * Runs client-side before saving to LocalStorage or posting to Cloudflare D1.
 */
import { BLOCKED_WORDS, SCREEN_ACTIVITY_HINTS, URL_PATTERN, EMAIL_PATTERN, PHONE_PATTERN } from "../data/blocklist.js";

const LEET_MAP = {
  "0": "o", "1": "i", "3": "e", "4": "a", "5": "s",
  "7": "t", "8": "b", "@": "a", "$": "s", "!": "i", "+": "t"
};

/**
 * Normalizes text by stripping diacritics, zero-width chars, decoding leetspeak,
 * collapsing stretched characters ("fuuuuck" -> "fuuck" / "fuck"), and lowercasing.
 */
export function normalizeForModeration(raw) {
  const stripped = String(raw || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .toLowerCase();

  let decoded = "";
  for (const ch of stripped) {
    decoded += LEET_MAP[ch] || ch;
  }

  // Space-separated token form & collapsed form (catches "f.u.c.k" or "s h i t")
  const spaced = decoded.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  const squashed = spaced.replace(/(.)\1{2,}/g, "$1");
  const noSpaces = decoded.replace(/[^a-z]/g, "").replace(/(.)\1{2,}/g, "$1");
  return { spaced, squashed, noSpaces };
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsBlockedTerm(raw) {
  const { spaced, squashed, noSpaces } = normalizeForModeration(raw);
  for (const term of BLOCKED_WORDS) {
    const cleanTerm = term.toLowerCase();
    if (cleanTerm.includes(" ")) {
      if (spaced.includes(cleanTerm) || squashed.includes(cleanTerm)) return term;
    } else {
      const re = new RegExp(`\\b${escapeRegex(cleanTerm)}\\b`, "i");
      if (re.test(spaced) || re.test(squashed)) return term;
      // Catch obfuscated single-letter spacing for longer profanity/slurs (>=4 chars)
      if (cleanTerm.length >= 4 && noSpaces.includes(cleanTerm)) {
        // Avoid false positives like "assassin", "classic", "canal", "analysis", "cocktail"
        const safeSubstrings = ["classic", "canal", "analysis", "analyze", "banal", "cocktail", "peacock", "hancock", "scunthorpe", "shittake", "shiitake", "therapist", "grape", "scrap", "title", "entitle", "subtitle", "button", "butter", "butterfly", "assume", "assist", "assign", "asset", "assemble", "pass", "grass", "brass", "glass", "class", "mass", "bass", "compass", "trespass"];
        const hasSafe = safeSubstrings.some(w => spaced.includes(w));
        if (!hasSafe) return term;
      }
    }
  }
  return null;
}

function tokenizeTitle(text) {
  const stop = new Set(["the", "a", "an", "to", "of", "in", "on", "at", "for", "with", "and", "or", "your", "my", "by"]);
  return new Set(
    String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(w => w.length > 2 && !stop.has(w))
  );
}

export function jaccardSimilarity(a, b) {
  const setA = tokenizeTitle(a);
  const setB = tokenizeTitle(b);
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const tok of setA) {
    if (setB.has(tok)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union ? inter / union : 0;
}

/**
 * Validates a user-submitted offline activity before publishing.
 * Returns { ok: boolean, errors: string[] }
 */
export function validateSubmission(draft, existingActivities = []) {
  const errors = [];
  const title = String(draft.title || "").trim();
  const prompt = String(draft.prompt || "").trim();
  const author = String(draft.author || "Community Builder").trim();
  const duration = Number(draft.durationMins);
  const markers = String(draft.markers || "");

  if (title.length < 5 || title.length > 70) {
    errors.push("Activity title must be between 5 and 70 characters.");
  }
  if (prompt.length < 15 || prompt.length > 200) {
    errors.push("Action prompt must be a concrete 1–2 sentence instruction (15–200 characters).");
  }
  if (!Number.isFinite(duration) || duration < 10 || duration > 300) {
    errors.push("Duration must be between 10 and 300 minutes.");
  }
  if (author.length > 32) {
    errors.push("Creator nickname must be 32 characters or shorter.");
  }
  if (!/^[012]{21}$/.test(markers)) {
    errors.push("Please select a value for all 21 'This vs. That' markers before publishing.");
  }

  const combined = `${title} ${prompt} ${author}`;

  // Anti-spam & Zero-PII
  if (URL_PATTERN.test(combined)) {
    errors.push("Links and website URLs are not allowed in community activities.");
  }
  if (EMAIL_PATTERN.test(combined) || PHONE_PATTERN.test(combined)) {
    errors.push("Please remove email addresses or phone numbers, keep submissions anonymous.");
  }

  // Non-vulgar & safety check
  const blocked = containsBlockedTerm(combined);
  if (blocked) {
    errors.push("Please keep the community pool non-vulgar, respectful, and safe for everyone.");
  }

  // Screen-free sanity check
  const lowerCombined = `${title} ${prompt}`.toLowerCase();
  const screenHit = SCREEN_ACTIVITY_HINTS.find(h => lowerCombined.includes(h));
  if (screenHit) {
    errors.push(`"${screenHit}" sounds like a screen activity, The Analog Button is strictly phone- and screen-free.`);
  }

  // Near-duplicate check against existing pool
  for (const item of existingActivities) {
    const sim = jaccardSimilarity(title, item.title);
    if (sim > 0.72) {
      errors.push(`This looks very close to an existing mission ("${item.title}"). Try giving yours a distinct twist!`);
      break;
    }
  }

  return { ok: errors.length === 0, errors };
}
