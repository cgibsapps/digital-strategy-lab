/**
 * Rollcall v1 Storage Repository Adapter
 * Active now: LocalStorageAdapter (browser-only, zero PII, instant demo).
 * Stage 2 upgrade path: Swap to CloudflareD1Adapter in /projects/rollcall-live/.
 */

import { TRIP_MODES } from '../data/tripPresets.js';

const STORAGE_KEY = 'cgibsonlab_rollcall_sandbox_v1';

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export class LocalStorageAdapter {
  constructor() {
    this.adapterName = 'LocalStorageAdapter (v1 Client Sandbox)';
  }

  loadAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.beach) return parsed;
      }
    } catch { /* fallback to defaults */ }
    return deepClone(TRIP_MODES);
  }

  saveAll(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  resetAll() {
    const fresh = deepClone(TRIP_MODES);
    this.saveAll(fresh);
    return fresh;
  }
}

/*
 * Stage 2 Reference Stub — Implemented live in /projects/rollcall-live/js/services/storageAdapter.js
 * export class CloudflareApiAdapter {
 *   constructor(baseUrl = '/api/rollcall-trips') { this.baseUrl = baseUrl; }
 *   async loadTrip(tripId) { return fetch(`${this.baseUrl}?id=${tripId}`).then(r => r.json()); }
 *   async saveTrip(tripId, payload, hostToken) { ... }
 * }
 */

export const tripStore = new LocalStorageAdapter();
