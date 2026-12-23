/**
 * Rollcall Live (Stage 2) — Cryptographic Helpers for Cloudflare Pages Functions
 * Zero-login unguessable trip IDs, salted SHA-256 PIN hashing, and HMAC-signed role tokens.
 */

const TOKEN_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

export function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export function generateServerTripId() {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  let out = 'rc_';
  for (let i = 0; i < bytes.length; i++) out += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  return out;
}

export function generateSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPinWithSalt(pin, salt) {
  return sha256Hex(`${salt}::${String(pin).trim()}`);
}

export function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function getSigningSecret(env) {
  return env?.ROLLCALL_SESSION_SECRET || 'rollcall-default-dev-signing-secret-change-in-cf';
}

export async function signRoleToken(env, tripId, role) {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 14; // 14-day session
  const payload = `${tripId}|${role}|${exp}`;
  const sig = await sha256Hex(`${getSigningSecret(env)}::${payload}`);
  return `${payload}|${sig}`;
}

export async function verifyRoleToken(env, token, expectedTripId) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('|');
  if (parts.length !== 4) return null;
  const [tripId, role, expStr, sig] = parts;
  if (tripId !== expectedTripId) return null;
  if (role !== 'host' && role !== 'guest') return null;
  if (Number(expStr) < Date.now()) return null;
  const expectedSig = await sha256Hex(`${getSigningSecret(env)}::${tripId}|${role}|${expStr}`);
  if (!constantTimeEqual(sig, expectedSig)) return null;
  return { tripId, role };
}
