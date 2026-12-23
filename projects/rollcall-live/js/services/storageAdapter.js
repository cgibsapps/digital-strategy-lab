/**
 * Rollcall Live (v2) Dual-Mode Storage Adapter
 * 1. Tries live Cloudflare Pages Functions (/api/rollcall-trips & /api/rollcall-auth) backed by free Cloudflare D1.
 * 2. If running locally (e.g., python3 -m http.server) or before ROLLCALL_DB is bound in Cloudflare,
 *    automatically operates in Local Mode via localStorage with identical PIN security semantics.
 */

import { generateUnguessableTripId, hashPin } from '../utils/tripMath.js';

const LOCAL_INDEX_KEY = 'cgibsonlab_rollcall_live_trips_v2';
const SESSION_KEY_PREFIX = 'cgibsonlab_rollcall_session_';

function loadLocalMap() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_INDEX_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveLocalMap(map) {
  try {
    localStorage.setItem(LOCAL_INDEX_KEY, JSON.stringify(map));
  } catch { /* ignore quota errors */ }
}

export class RollcallStorageService {
  constructor() {
    this.backendMode = 'checking'; // 'checking' | 'cloud_d1' | 'schema_missing' | 'local_fallback'
    this.backendReason = '';
  }

  /**
   * Probes /api/rollcall-trips?health=1 on page boot so the UI immediately reflects
   * whether Cloudflare D1 (ROLLCALL_DB) and the rollcall_trips table are live.
   */
  async checkHealth() {
    try {
      const res = await fetch('/api/rollcall-trips?health=1', { cache: 'no-store' });
      if (res.ok) {
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const data = await res.json();
          if (data.d1Connected && data.schemaReady) {
            this.backendMode = 'cloud_d1';
            this.backendReason = data.secretConfigured
              ? 'Connected to live Cloudflare D1 (ROLLCALL_DB) with signing secret active.'
              : 'Connected to live Cloudflare D1 (ROLLCALL_DB). Tip: add ROLLCALL_SESSION_SECRET in Cloudflare Pages settings.';
            return this.backendMode;
          }
          if (data.d1Connected && !data.schemaReady) {
            this.backendMode = 'schema_missing';
            this.backendReason = data.reason || 'ROLLCALL_DB is bound, but docs/rollcall-d1-schema.sql has not been executed yet.';
            return this.backendMode;
          }
          this.backendMode = 'local_fallback';
          this.backendReason = data.reason || 'ROLLCALL_DB binding not detected on this deployment yet.';
          return this.backendMode;
        }
      }
    } catch { /* local static server or offline */ }
    this.backendMode = 'local_fallback';
    this.backendReason = 'Running in local browser mode (no Cloudflare Pages Function detected).';
    return this.backendMode;
  }

  getStoredSession(tripId) {
    try {
      return JSON.parse(sessionStorage.getItem(`${SESSION_KEY_PREFIX}${tripId}`) || 'null');
    } catch {
      return null;
    }
  }

  saveStoredSession(tripId, session) {
    try {
      sessionStorage.setItem(`${SESSION_KEY_PREFIX}${tripId}`, JSON.stringify(session));
    } catch { /* ignore */ }
  }

  clearStoredSession(tripId) {
    try {
      sessionStorage.removeItem(`${SESSION_KEY_PREFIX}${tripId}`);
    } catch { /* ignore */ }
  }

  /**
   * Create a new trip with server-generated (or crypto-generated) unguessable ID,
   * set-once 6-digit Host PIN, and changeable 4-digit Guest PIN.
   */
  async createTrip({ tripData, hostPin, guestPin }) {
    if (!/^\d{6}$/.test(String(hostPin))) throw new Error('Host PIN must be exactly 6 digits.');
    if (!/^\d{4}$/.test(String(guestPin))) throw new Error('Guest PIN must be exactly 4 digits.');

    // Try Cloudflare D1 backend first
    try {
      const res = await fetch('/api/rollcall-trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tripData, hostPin: String(hostPin), guestPin: String(guestPin) })
      });
      if (res.ok) {
        const out = await res.json();
        if (out && out.tripId && !out.localFallback) {
          this.backendMode = 'cloud_d1';
          this.saveStoredSession(out.tripId, { role: 'host', token: out.sessionToken, guestName: tripData.depositHolder || 'Host' });
          return { tripId: out.tripId, role: 'host', backendMode: 'cloud_d1', tripData: out.tripData, hostPinLocked: true };
        }
      }
    } catch { /* fall through to localStorage seamlessly */ }

    // Seamless Local Fallback
    this.backendMode = 'local_fallback';
    const tripId = generateUnguessableTripId();
    const salt = generateUnguessableTripId();
    const hostPinHash = await hashPin(hostPin, salt);
    const guestPinHash = await hashPin(guestPin, salt);

    const map = loadLocalMap();
    map[tripId] = {
      tripId,
      salt,
      hostPinHash,
      guestPinHash,
      hostPinLocked: true,
      updatedAt: new Date().toISOString(),
      tripData
    };
    saveLocalMap(map);
    this.saveStoredSession(tripId, { role: 'host', token: 'local_host', guestName: tripData.depositHolder || 'Host' });
    return { tripId, role: 'host', backendMode: 'local_fallback', tripData, hostPinLocked: true };
  }

  /**
   * Load an existing trip by unguessable ID.
   */
  async loadTrip(tripId) {
    const session = this.getStoredSession(tripId);
    const headers = {};
    if (session?.token) headers['X-Rollcall-Token'] = session.token;

    try {
      const res = await fetch(`/api/rollcall-trips?id=${encodeURIComponent(tripId)}`, { headers });
      if (res.ok) {
        const out = await res.json();
        if (out && !out.localFallback) {
          this.backendMode = 'cloud_d1';
          return {
            found: true,
            backendMode: 'cloud_d1',
            tripId,
            tripData: out.tripData,
            role: out.role || null,
            requiresPin: !out.role
          };
        }
      } else if (res.status === 404) {
        // Also check localStorage before declaring missing
      }
    } catch { /* fallback to localStorage */ }

    const map = loadLocalMap();
    const rec = map[tripId];
    if (!rec) {
      this.backendMode = 'local_fallback';
      return { found: false, backendMode: 'local_fallback' };
    }
    this.backendMode = 'local_fallback';
    const role = session?.role || null;
    const safeData = JSON.parse(JSON.stringify(rec.tripData));
    if (role !== 'host') {
      safeData.notes = (safeData.notes || []).filter(n => n.visibility === 'shared');
    }
    return {
      found: true,
      backendMode: 'local_fallback',
      tripId,
      tripData: safeData,
      role,
      requiresPin: !role
    };
  }

  /**
   * Verify either a 6-digit Host PIN or 4-digit Guest PIN.
   */
  async verifyPin(tripId, pin, guestName = '') {
    const cleanPin = String(pin || '').trim();
    if (!/^\d{4}$|^\d{6}$/.test(cleanPin)) {
      throw new Error('Enter your 4-digit Guest PIN or 6-digit Host PIN.');
    }

    try {
      const res = await fetch('/api/rollcall-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', tripId, pin: cleanPin })
      });
      if (res.ok) {
        const out = await res.json();
        if (out && out.ok && !out.localFallback) {
          this.backendMode = 'cloud_d1';
          this.saveStoredSession(tripId, { role: out.role, token: out.sessionToken, guestName: guestName || (out.role === 'host' ? 'Host' : 'Guest') });
          return { ok: true, role: out.role, backendMode: 'cloud_d1' };
        }
      } else if (res.status === 401) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Incorrect PIN. Double-check with your trip host.');
      }
    } catch (err) {
      if (err.message && err.message.includes('Incorrect PIN')) throw err;
    }

    // Local verification
    const map = loadLocalMap();
    const rec = map[tripId];
    if (!rec) throw new Error('Trip not found in this browser.');
    const hashed = await hashPin(cleanPin, rec.salt);
    let role = null;
    if (cleanPin.length === 6 && hashed === rec.hostPinHash) role = 'host';
    else if (cleanPin.length === 4 && hashed === rec.guestPinHash) role = 'guest';

    if (!role) throw new Error('Incorrect PIN. Use the 4-digit Guest PIN or 6-digit Host PIN.');
    this.backendMode = 'local_fallback';
    this.saveStoredSession(tripId, { role, token: `local_${role}`, guestName: guestName || (role === 'host' ? 'Host' : 'Guest') });
    return { ok: true, role, backendMode: 'local_fallback' };
  }

  /**
   * Host-only: change the 4-digit Guest PIN (Host PIN stays locked once set).
   */
  async rotateGuestPin(tripId, newGuestPin) {
    if (!/^\d{4}$/.test(String(newGuestPin))) throw new Error('New Guest PIN must be exactly 4 digits.');
    const session = this.getStoredSession(tripId);
    if (!session || session.role !== 'host') throw new Error('Only the Host can update the Guest PIN.');

    if (this.backendMode === 'cloud_d1') {
      const res = await fetch('/api/rollcall-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Rollcall-Token': session.token },
        body: JSON.stringify({ action: 'rotate_guest_pin', tripId, newGuestPin: String(newGuestPin) })
      });
      if (!res.ok) throw new Error('Could not update Guest PIN on server.');
      return true;
    }

    const map = loadLocalMap();
    const rec = map[tripId];
    if (!rec) throw new Error('Trip record not found.');
    rec.guestPinHash = await hashPin(newGuestPin, rec.salt);
    rec.updatedAt = new Date().toISOString();
    saveLocalMap(map);
    return true;
  }

  /**
   * Save full trip state (Host) or permitted guest mutations (Guest).
   */
  async saveTrip(tripId, tripData, role) {
    const session = this.getStoredSession(tripId);
    if (this.backendMode === 'cloud_d1' && session?.token) {
      const method = role === 'host' ? 'PUT' : 'PATCH';
      const payload = role === 'host'
        ? { tripData }
        : {
            groceries: tripData.groceries,
            outings: tripData.outings,
            destVotes: tripData.destVotes,
            arrivalsPatch: (tripData.roster || []).map(p => ({
              id: p.id, mode: p.mode, airport: p.airport, arrivalTime: p.arrivalTime, openSeats: p.openSeats, contact: p.contact, rsvp: p.rsvp
            }))
          };
      const res = await fetch(`/api/rollcall-trips?id=${encodeURIComponent(tripId)}`, {
        method,
        headers: { 'Content-Type': 'application/json', 'X-Rollcall-Token': session.token },
        body: JSON.stringify(payload)
      });
      if (res.ok) return true;
    }

    // Local persistence (preserving private host notes if guest is saving)
    const map = loadLocalMap();
    const rec = map[tripId];
    if (!rec) return false;
    if (role === 'host') {
      rec.tripData = JSON.parse(JSON.stringify(tripData));
    } else {
      const privateNotes = (rec.tripData.notes || []).filter(n => n.visibility === 'private');
      rec.tripData.groceries = tripData.groceries;
      rec.tripData.outings = tripData.outings;
      rec.tripData.destVotes = tripData.destVotes;
      rec.tripData.roster = tripData.roster;
      rec.tripData.notes = [...privateNotes, ...(tripData.notes || []).filter(n => n.visibility === 'shared')];
    }
    rec.updatedAt = new Date().toISOString();
    saveLocalMap(map);
    return true;
  }

  listLocalTrips() {
    const map = loadLocalMap();
    return Object.values(map)
      .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
      .map(r => ({ tripId: r.tripId, title: r.tripData?.title || 'Untitled Trip', location: r.tripData?.location || '', updatedAt: r.updatedAt }));
  }
}

export const storageService = new RollcallStorageService();
