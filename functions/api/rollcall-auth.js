/**
 * Rollcall Live (Stage 2) — Zero-Login PIN Verification & Guest PIN Rotation
 * - Verifies 6-digit Host PIN (locked once set) or 4-digit Guest PIN against Cloudflare D1 (ROLLCALL_DB).
 * - Allows authenticated Hosts to update the 4-digit Guest PIN anytime (Host PIN cannot be overwritten).
 * - Returns { localFallback: true } cleanly if ROLLCALL_DB is not bound yet.
 */

import {
  jsonResp,
  hashPinWithSalt,
  constantTimeEqual,
  signRoleToken,
  verifyRoleToken
} from './_rollcallAuthHelper.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env?.ROLLCALL_DB) {
    return jsonResp({ ok: false, localFallback: true, reason: 'ROLLCALL_DB not bound yet' }, 200);
  }

  let body;
  try { body = await request.json(); } catch { return jsonResp({ error: 'Invalid JSON body' }, 400); }

  const action = String(body.action || 'verify');
  const tripId = String(body.tripId || '').trim();
  if (!tripId) return jsonResp({ error: 'Missing tripId' }, 400);

  const row = await env.ROLLCALL_DB
    .prepare('SELECT trip_id, salt, host_pin_hash, guest_pin_hash FROM rollcall_trips WHERE trip_id = ?')
    .bind(tripId)
    .first();

  if (!row) return jsonResp({ error: 'Trip not found' }, 404);

  if (action === 'verify') {
    const pin = String(body.pin || '').trim();
    if (!/^\d{4}$|^\d{6}$/.test(pin)) {
      return jsonResp({ error: 'Enter a 4-digit Guest PIN or 6-digit Host PIN.' }, 400);
    }

    const candidateHash = await hashPinWithSalt(pin, row.salt);
    let role = null;
    if (pin.length === 6 && constantTimeEqual(candidateHash, row.host_pin_hash)) {
      role = 'host';
    } else if (pin.length === 4 && constantTimeEqual(candidateHash, row.guest_pin_hash)) {
      role = 'guest';
    }

    if (!role) return jsonResp({ error: 'Incorrect PIN. Double-check with your trip host.' }, 401);

    const sessionToken = await signRoleToken(env, tripId, role);
    return jsonResp({ ok: true, role, sessionToken });
  }

  if (action === 'rotate_guest_pin') {
    const authHeader = request.headers.get('X-Rollcall-Token');
    const session = await verifyRoleToken(env, authHeader, tripId);
    if (!session || session.role !== 'host') {
      return jsonResp({ error: 'Host authorization required to change the Guest PIN.' }, 403);
    }

    const newGuestPin = String(body.newGuestPin || '').trim();
    if (!/^\d{4}$/.test(newGuestPin)) {
      return jsonResp({ error: 'Guest PIN must be exactly 4 digits.' }, 400);
    }

    const newGuestHash = await hashPinWithSalt(newGuestPin, row.salt);
    await env.ROLLCALL_DB
      .prepare("UPDATE rollcall_trips SET guest_pin_hash = ?, updated_at = datetime('now') WHERE trip_id = ?")
      .bind(newGuestHash, tripId)
      .run();

    return jsonResp({ ok: true });
  }

  return jsonResp({ error: 'Unsupported action' }, 400);
}
