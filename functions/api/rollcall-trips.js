/**
 * Rollcall Live (Stage 2) — Cloudflare D1 Trip CRUD Endpoint
 * - POST   /api/rollcall-trips         : Mints server-generated unguessable trip ID + hashes 6-digit Host PIN & 4-digit Guest PIN.
 * - GET    /api/rollcall-trips?id=...  : Returns trip payload; strips Private Host Notes & financial admin metadata unless Host token is valid.
 * - PUT    /api/rollcall-trips?id=...  : Host-only full trip save.
 * - PATCH  /api/rollcall-trips?id=...  : Guest-permitted updates (grocery claims, outing votes, destination votes, arrival info) without touching costs or private notes.
 */

import {
  jsonResp,
  generateServerTripId,
  generateSalt,
  hashPinWithSalt,
  signRoleToken,
  verifyRoleToken
} from './_rollcallAuthHelper.js';

function sanitizeForGuest(tripData) {
  const copy = JSON.parse(JSON.stringify(tripData || {}));
  copy.notes = (copy.notes || []).filter(n => n.visibility === 'shared');
  return copy;
}

function sanitizeForPinGate(tripData) {
  return {
    title: tripData?.title || 'Protected Group Trip',
    location: tripData?.location || '',
    dates: tripData?.dates || '',
    roster: (tripData?.roster || []).filter(p => !p.isKid).map(p => ({ id: p.id, name: p.name, isKid: false }))
  };
}

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { Allow: 'GET, POST, PUT, PATCH, OPTIONS' } });
  }

  const url = new URL(request.url);

  // Lightweight live health check (?health=1) so /projects/rollcall-live/ detects D1 immediately on load
  if (method === 'GET' && url.searchParams.get('health') === '1') {
    if (!env?.ROLLCALL_DB) {
      return jsonResp({
        ok: true,
        d1Connected: false,
        schemaReady: false,
        secretConfigured: Boolean(env?.ROLLCALL_SESSION_SECRET),
        localFallback: true,
        reason: 'ROLLCALL_DB binding not found on this deployment.'
      }, 200);
    }
    try {
      await env.ROLLCALL_DB.prepare('SELECT 1 FROM rollcall_trips LIMIT 1').first();
      return jsonResp({
        ok: true,
        d1Connected: true,
        schemaReady: true,
        secretConfigured: Boolean(env?.ROLLCALL_SESSION_SECRET),
        localFallback: false
      }, 200);
    } catch (err) {
      return jsonResp({
        ok: false,
        d1Connected: true,
        schemaReady: false,
        secretConfigured: Boolean(env?.ROLLCALL_SESSION_SECRET),
        localFallback: true,
        reason: 'ROLLCALL_DB is bound, but table rollcall_trips was not found. Execute docs/rollcall-d1-schema.sql.'
      }, 200);
    }
  }

  if (!env?.ROLLCALL_DB) {
    return jsonResp({ ok: false, localFallback: true, reason: 'ROLLCALL_DB not bound yet' }, 200);
  }

  const tripId = String(url.searchParams.get('id') || '').trim();

  if (method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return jsonResp({ error: 'Invalid JSON' }, 400); }

    const hostPin = String(body.hostPin || '').trim();
    const guestPin = String(body.guestPin || '').trim();
    if (!/^\d{6}$/.test(hostPin)) return jsonResp({ error: 'Host PIN must be 6 digits.' }, 400);
    if (!/^\d{4}$/.test(guestPin)) return jsonResp({ error: 'Guest PIN must be 4 digits.' }, 400);

    const newId = generateServerTripId();
    const salt = generateSalt();
    const hostPinHash = await hashPinWithSalt(hostPin, salt);
    const guestPinHash = await hashPinWithSalt(guestPin, salt);
    const payloadStr = JSON.stringify(body.tripData || {});

    await env.ROLLCALL_DB
      .prepare('INSERT INTO rollcall_trips (trip_id, salt, host_pin_hash, guest_pin_hash, payload_json) VALUES (?, ?, ?, ?, ?)')
      .bind(newId, salt, hostPinHash, guestPinHash, payloadStr)
      .run();

    const sessionToken = await signRoleToken(env, newId, 'host');
    return jsonResp({ ok: true, tripId: newId, role: 'host', sessionToken, tripData: body.tripData }, 201);
  }

  if (!tripId) return jsonResp({ error: 'Missing trip id parameter' }, 400);

  const row = await env.ROLLCALL_DB
    .prepare('SELECT trip_id, payload_json, updated_at FROM rollcall_trips WHERE trip_id = ?')
    .bind(tripId)
    .first();

  if (!row) return jsonResp({ error: 'Trip not found' }, 404);

  const storedData = JSON.parse(row.payload_json || '{}');
  const authHeader = request.headers.get('X-Rollcall-Token');
  const session = await verifyRoleToken(env, authHeader, tripId);

  if (method === 'GET') {
    if (!session) {
      return jsonResp({ ok: true, tripId, role: null, tripData: sanitizeForPinGate(storedData), updatedAt: row.updated_at });
    }
    const outData = session.role === 'host' ? storedData : sanitizeForGuest(storedData);
    return jsonResp({ ok: true, tripId, role: session.role, tripData: outData, updatedAt: row.updated_at });
  }

  if (method === 'PUT') {
    if (!session || session.role !== 'host') {
      return jsonResp({ error: 'Host 6-digit PIN session required for full updates.' }, 403);
    }
    let body;
    try { body = await request.json(); } catch { return jsonResp({ error: 'Invalid JSON' }, 400); }
    await env.ROLLCALL_DB
      .prepare("UPDATE rollcall_trips SET payload_json = ?, updated_at = datetime('now') WHERE trip_id = ?")
      .bind(JSON.stringify(body.tripData || storedData), tripId)
      .run();
    return jsonResp({ ok: true });
  }

  if (method === 'PATCH') {
    if (!session) return jsonResp({ error: 'Valid Guest or Host PIN session required.' }, 401);
    let body;
    try { body = await request.json(); } catch { return jsonResp({ error: 'Invalid JSON' }, 400); }

    if (Array.isArray(body.groceries)) storedData.groceries = body.groceries;
    if (Array.isArray(body.outings)) storedData.outings = body.outings;
    if (body.destVotes && typeof body.destVotes === 'object') storedData.destVotes = body.destVotes;

    if (Array.isArray(body.arrivalsPatch) && Array.isArray(storedData.roster)) {
      const patchMap = new Map(body.arrivalsPatch.map(p => [p.id, p]));
      storedData.roster = storedData.roster.map(p => {
        const up = patchMap.get(p.id);
        if (!up) return p;
        return {
          ...p,
          mode: up.mode ?? p.mode,
          airport: up.airport ?? p.airport,
          arrivalTime: up.arrivalTime ?? p.arrivalTime,
          openSeats: up.openSeats ?? p.openSeats,
          contact: up.contact ?? p.contact,
          rsvp: up.rsvp ?? p.rsvp
        };
      });
    }

    await env.ROLLCALL_DB
      .prepare("UPDATE rollcall_trips SET payload_json = ?, updated_at = datetime('now') WHERE trip_id = ?")
      .bind(JSON.stringify(storedData), tripId)
      .run();

    return jsonResp({ ok: true });
  }

  return jsonResp({ error: 'Method not allowed' }, 405);
}
