/**
 * Stampbook — Stage 1 -> Stage 2 Storage Adapter
 *
 * Stage 1 (Default v1): Uses LocalStorageAdapter for 100% client-side, zero-PII
 * persistence of personal stamps, notes, private lists, and local "User-Created"
 * public lists — plus zero-backend URL-hash list sharing (#list=...).
 *
 * Stage 2 (Drop-In Cloudflare D1 Upgrade): When `/api/stampbook-lists` is deployed
 * and bound to Cloudflare D1 (`STAMPBOOK_DB`), `D1ApiAdapter` activates automatically
 * on boot so "User-Created" public lists publish globally across all visitors while
 * personal stamps & Private lists remain safely local in the browser.
 */

export const PERSONAL_STORAGE_KEY = 'stampbook_personal_v1';
export const PUBLIC_LISTS_STORAGE_KEY = 'stampbook_public_lists_v1';
export const D1_API_ENDPOINT = '/api/stampbook-lists';

export const DEFAULT_PERSONAL_STATE = {
    version: 1,
    stamps: {},         // { [itemId]: { year: '', note: '', stampedAt: ISO } }
    wishlist: {},       // { [itemId]: true }
    activeListIds: [
        'curated-natural-wonders',
        'curated-new-wonders',
        'curated-ancient-wonders',
        'curated-continents',
        'curated-us-states',
        'curated-us-parks',
        'curated-all-countries',
        'curated-south-america',
        'curated-africa'
    ],
    privateLists: [],   // User-created Private lists (always local)
    adoptedCommunityIds: [], // Community public lists the user opted to track
    settings: {
        autoRipple: true,
        includeDcInStates: true
    }
};

function safeJsonParse(raw, fallback) {
    try {
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function deepMergePersonal(saved) {
    if (!saved || typeof saved !== 'object') {
        return structuredClone(DEFAULT_PERSONAL_STATE);
    }
    return {
        version: 1,
        stamps: (saved.stamps && typeof saved.stamps === 'object') ? saved.stamps : {},
        wishlist: (saved.wishlist && typeof saved.wishlist === 'object') ? saved.wishlist : {},
        activeListIds: Array.isArray(saved.activeListIds)
            ? saved.activeListIds
            : [...DEFAULT_PERSONAL_STATE.activeListIds],
        privateLists: Array.isArray(saved.privateLists) ? saved.privateLists : [],
        adoptedCommunityIds: Array.isArray(saved.adoptedCommunityIds) ? saved.adoptedCommunityIds : [],
        settings: {
            autoRipple: saved.settings?.autoRipple !== false,
            includeDcInStates: saved.settings?.includeDcInStates !== false
        }
    };
}

/**
 * Encode/Decode any custom list into a compact URL hash (#list=...)
 * so users can share custom lists with friends even in 100% client-side v1.
 */
export function encodeListToHash(list) {
    const compact = {
        t: String(list.title || '').slice(0, 90),
        c: String(list.category || 'Custom').slice(0, 40),
        i: String(list.icon || '📌').slice(0, 8),
        a: String(list.creator || '@traveler').slice(0, 32),
        d: String(list.description || '').slice(0, 220),
        v: list.visibility === 'public' ? 'public' : 'private',
        items: (list.items || []).slice(0, 100).map(it =>
            it.placeId ? { p: it.placeId } : { l: String(it.label || '').slice(0, 80), r: it.region || '' }
        )
    };
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `#list=${b64}`;
}

export function decodeListFromHash(hashStr, placeById) {
    if (!hashStr || !hashStr.includes('list=')) return null;
    try {
        const token = hashStr.split('list=')[1].split('&')[0];
        const b64 = token.replace(/-/g, '+').replace(/_/g, '/');
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const parsed = JSON.parse(new TextDecoder().decode(bytes));
        if (!parsed || !parsed.t || !Array.isArray(parsed.items)) return null;

        const items = parsed.items.map((raw, idx) => {
            if (raw.p && placeById.has(raw.p)) {
                const pl = placeById.get(raw.p);
                return { id: pl.id, placeId: pl.id, label: pl.name, region: pl.region };
            }
            const label = String(raw.l || '').trim();
            if (!label) return null;
            return {
                id: `custom-${Date.now()}-${idx}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`,
                placeId: null,
                label,
                region: raw.r || 'Custom'
            };
        }).filter(Boolean);

        if (!items.length) return null;
        return {
            id: `shared-${Date.now()}`,
            title: String(parsed.t),
            category: String(parsed.c || 'User-Created'),
            icon: String(parsed.i || '📌'),
            creator: String(parsed.a || '@traveler'),
            description: String(parsed.d || 'Shared custom travel bucket list.'),
            visibility: parsed.v === 'public' ? 'public' : 'private',
            isSharedImport: true,
            createdAt: new Date().toISOString().slice(0, 10),
            items
        };
    } catch {
        return null;
    }
}

/**
 * Stage 1 Adapter: 100% Browser localStorage
 */
export class LocalStorageAdapter {
    constructor() {
        this.mode = 'local';
        this.label = 'Local Mode (D1-Ready)';
        this.detail = 'Personal stamps, notes, and private lists stay in your browser. Public lists publish locally and share via URL hash.';
    }

    loadPersonalState() {
        const raw = window.localStorage.getItem(PERSONAL_STORAGE_KEY);
        return deepMergePersonal(safeJsonParse(raw, null));
    }

    savePersonalState(state) {
        window.localStorage.setItem(PERSONAL_STORAGE_KEY, JSON.stringify(state));
        return { ok: true, mode: 'local' };
    }

    async listPublicUserLists() {
        const raw = window.localStorage.getItem(PUBLIC_LISTS_STORAGE_KEY);
        const parsed = safeJsonParse(raw, []);
        return Array.isArray(parsed) ? parsed : [];
    }

    async publishPublicList(listObj) {
        const current = await this.listPublicUserLists();
        const next = [listObj, ...current.filter(l => l.id !== listObj.id)];
        window.localStorage.setItem(PUBLIC_LISTS_STORAGE_KEY, JSON.stringify(next));
        return { ok: true, list: listObj, mode: 'local' };
    }

    async deletePublicList(listId) {
        const current = await this.listPublicUserLists();
        const next = current.filter(l => l.id !== listId);
        window.localStorage.setItem(PUBLIC_LISTS_STORAGE_KEY, JSON.stringify(next));
        return { ok: true, mode: 'local' };
    }
}

/**
 * Stage 2 Adapter: Cloudflare Pages Function + D1 Global Community Directory
 * Personal stamps & Private lists STILL stay strictly client-side (zero PII).
 * Public "User-Created" lists sync to `/api/stampbook-lists`.
 */
export class D1ApiAdapter extends LocalStorageAdapter {
    constructor(endpoint = D1_API_ENDPOINT) {
        super();
        this.endpoint = endpoint;
        this.mode = 'd1';
        this.label = 'Live Cloud Sync (Cloudflare D1)';
        this.detail = 'Public "User-Created" lists sync globally via Cloudflare D1. Your personal stamps and Private lists stay local in your browser.';
    }

    async listPublicUserLists() {
        try {
            const res = await fetch(this.endpoint, { headers: { Accept: 'application/json' } });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            return Array.isArray(data.lists) ? data.lists : [];
        } catch {
            return super.listPublicUserLists();
        }
    }

    async publishPublicList(listObj) {
        const res = await fetch(this.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(listObj)
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `Cloud publish failed (${res.status})`);
        }
        const data = await res.json();
        return { ok: true, list: data.list || listObj, mode: 'd1' };
    }

    async deletePublicList(listId, editPin = '') {
        const res = await fetch(`${this.endpoint}?id=${encodeURIComponent(listId)}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ editPin })
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `Cloud delete failed (${res.status})`);
        }
        return { ok: true, mode: 'd1' };
    }
}

/**
 * Auto-detecting Storage Service
 * Boots instantly in Local Mode and runs a lightweight non-blocking health probe
 * against `/api/stampbook-lists?health=1` to upgrade seamlessly when D1 is live.
 */
export class StampbookStorageService {
    constructor() {
        this.local = new LocalStorageAdapter();
        this.active = this.local;
        this.healthStatus = {
            mode: 'local',
            label: this.local.label,
            detail: this.local.detail,
            d1Bound: false,
            schemaReady: false
        };
    }

    async checkHealth() {
        try {
            const res = await fetch(`${D1_API_ENDPOINT}?health=1`, {
                headers: { Accept: 'application/json' }
            });
            if (!res.ok) {
                return this.healthStatus;
            }
            const ct = res.headers.get('content-type') || '';
            if (!ct.includes('application/json')) {
                return this.healthStatus;
            }
            const data = await res.json();
            if (data && data.ok && data.d1Bound && data.schemaReady) {
                this.active = new D1ApiAdapter(D1_API_ENDPOINT);
                this.healthStatus = {
                    mode: 'd1',
                    label: this.active.label,
                    detail: this.active.detail,
                    d1Bound: true,
                    schemaReady: true
                };
            } else if (data && data.d1Bound && !data.schemaReady) {
                this.healthStatus = {
                    mode: 'd1-pending',
                    label: 'D1 Bound — Run Schema SQL',
                    detail: 'Cloudflare D1 binding detected, but stampbook_public_lists table is not created yet. Using browser local mode until schema SQL is applied.',
                    d1Bound: true,
                    schemaReady: false
                };
            }
        } catch {
            // Expected in Stage 1 static hosting — stay silently in Local Mode (D1-Ready)
        }
        return this.healthStatus;
    }

    loadPersonalState() {
        return this.local.loadPersonalState();
    }

    savePersonalState(state) {
        return this.local.savePersonalState(state);
    }

    async listPublicUserLists() {
        return this.active.listPublicUserLists();
    }

    async publishPublicList(listObj) {
        return this.active.publishPublicList(listObj);
    }

    async deletePublicList(listId, editPin = '') {
        return this.active.deletePublicList(listId, editPin);
    }
}
