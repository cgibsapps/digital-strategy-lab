/**
 * Stampbook — Stage 1 -> Stage 2 Storage Adapter (Full Cloudflare D1 Client)
 *
 * Stage 1 (Local Mode): LocalStorageAdapter keeps everything running offline / on localhost.
 * Stage 2 (Cloudflare D1): Auto-detects `/api/stampbook-lists?health=1` on boot and upgrades
 *   Public ("User-Created") lists to live global Cloudflare D1 sync:
 *   - Global community directory with Trending / Most Adopted / Most Upvoted / Newest sorting
 *   - 4-digit Author Edit PIN for editing or deleting published lists from any device
 *   - Live adoption counters, community upvotes, and self-moderating report/flag support
 *   - Clean short share links (?list=sb_...) for D1 lists (while Private lists stay local + #list=... hash)
 *
 * Privacy Boundary: Personal stamps, trip memories, wishlists, and Private lists NEVER leave the browser.
 */

export const PERSONAL_STORAGE_KEY = 'stampbook_personal_v1';
export const PUBLIC_LISTS_STORAGE_KEY = 'stampbook_public_lists_v1';
export const D1_API_ENDPOINT = '/api/stampbook-lists';

export const DEFAULT_PERSONAL_STATE = {
    version: 1,
    stamps: {},
    wishlist: {},
    activeListIds: [
        'curated-continents',
        'curated-all-countries',
        'curated-south-america',
        'curated-us-states',
        'curated-natural-wonders',
        'curated-new-wonders',
        'curated-world-museums',
        'curated-us-parks',
        'curated-mlb-ballparks',
        'curated-nfl-stadiums',
        'curated-quick-wins'
    ],
    privateLists: [],
    adoptedCommunityIds: [],
    upvotedCommunityIds: [],
    reportedCommunityIds: [],
    ownedPublicIds: [],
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
        upvotedCommunityIds: Array.isArray(saved.upvotedCommunityIds) ? saved.upvotedCommunityIds : [],
        reportedCommunityIds: Array.isArray(saved.reportedCommunityIds) ? saved.reportedCommunityIds : [],
        ownedPublicIds: Array.isArray(saved.ownedPublicIds) ? saved.ownedPublicIds : [],
        settings: {
            autoRipple: saved.settings?.autoRipple !== false,
            includeDcInStates: saved.settings?.includeDcInStates !== false
        }
    };
}

export function encodeListToHash(list) {
    const compact = {
        t: String(list.title || '').slice(0, 90),
        c: String(list.theme || list.category || 'Personal Goal').slice(0, 40),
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
            theme: String(parsed.c || 'Personal Goal'),
            category: String(parsed.c || 'Personal Goal'),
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

export class LocalStorageAdapter {
    constructor() {
        this.mode = 'local';
        this.label = 'Local Mode (D1-Ready)';
        this.detail = 'Personal stamps, notes, and private lists stay in your browser. Public lists save locally and share via URL hash until Cloudflare D1 is bound.';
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

    async getPublicListById(listId) {
        const all = await this.listPublicUserLists();
        return all.find(l => l.id === listId) || null;
    }

    async publishPublicList(listObj) {
        const clean = {
            ...listObj,
            storageSource: 'local',
            hasEditPin: Boolean(listObj.editPin),
            adoptionsCount: Number(listObj.adoptionsCount || 1),
            upvotesCount: Number(listObj.upvotesCount || 0)
        };
        // Never keep raw editPin in public list blob
        delete clean.editPin;
        const current = await this.listPublicUserLists();
        const next = [clean, ...current.filter(l => l.id !== clean.id)];
        window.localStorage.setItem(PUBLIC_LISTS_STORAGE_KEY, JSON.stringify(next));
        return { ok: true, list: clean, mode: 'local' };
    }

    async updatePublicList(listId, updates) {
        const current = await this.listPublicUserLists();
        let updatedList = null;
        const next = current.map(l => {
            if (l.id !== listId) return l;
            updatedList = {
                ...l,
                title: updates.title,
                theme: updates.theme,
                category: updates.theme,
                icon: updates.icon,
                creator: updates.creator,
                description: updates.description,
                items: updates.items,
                updatedAt: new Date().toISOString().slice(0, 10)
            };
            return updatedList;
        });
        window.localStorage.setItem(PUBLIC_LISTS_STORAGE_KEY, JSON.stringify(next));
        return { ok: true, list: updatedList, mode: 'local' };
    }

    async deletePublicList(listId) {
        const current = await this.listPublicUserLists();
        const next = current.filter(l => l.id !== listId);
        window.localStorage.setItem(PUBLIC_LISTS_STORAGE_KEY, JSON.stringify(next));
        return { ok: true, mode: 'local' };
    }

    async patchReaction(listId, action) {
        const current = await this.listPublicUserLists();
        let adoptionsCount = 0;
        let upvotesCount = 0;
        const next = current.map(l => {
            if (l.id !== listId) return l;
            const copy = { ...l };
            if (action === 'adopt') copy.adoptionsCount = Number(copy.adoptionsCount || 0) + 1;
            if (action === 'unadopt') copy.adoptionsCount = Math.max(0, Number(copy.adoptionsCount || 0) - 1);
            if (action === 'upvote') copy.upvotesCount = Number(copy.upvotesCount || 0) + 1;
            if (action === 'unupvote') copy.upvotesCount = Math.max(0, Number(copy.upvotesCount || 0) - 1);
            adoptionsCount = copy.adoptionsCount || 0;
            upvotesCount = copy.upvotesCount || 0;
            return copy;
        });
        window.localStorage.setItem(PUBLIC_LISTS_STORAGE_KEY, JSON.stringify(next));
        return { ok: true, adoptionsCount, upvotesCount, mode: 'local' };
    }

    async reportPublicList() {
        return { ok: true, message: 'Report noted locally (live moderation activates automatically when Cloudflare D1 is bound).', mode: 'local' };
    }
}

export class D1ApiAdapter extends LocalStorageAdapter {
    constructor(endpoint = D1_API_ENDPOINT) {
        super();
        this.endpoint = endpoint;
        this.mode = 'd1';
        this.label = 'Live Cloud Sync (Cloudflare D1)';
        this.detail = 'Public "User-Created" lists, upvotes, adoption counts, and short links sync globally via Cloudflare D1 ($0/mo). Your personal stamps and Private lists stay strictly local in your browser.';
    }

    async listPublicUserLists({ sort = 'trending', theme = 'ALL' } = {}) {
        try {
            const qs = new URLSearchParams({ sort, theme });
            const res = await fetch(`${this.endpoint}?${qs.toString()}`, {
                headers: { Accept: 'application/json' }
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            return Array.isArray(data.lists) ? data.lists : [];
        } catch {
            return super.listPublicUserLists();
        }
    }

    async getPublicListById(listId) {
        try {
            const res = await fetch(`${this.endpoint}?id=${encodeURIComponent(listId)}`, {
                headers: { Accept: 'application/json' }
            });
            if (!res.ok) return null;
            const data = await res.json();
            return data?.list || null;
        } catch {
            return null;
        }
    }

    async publishPublicList(listObj) {
        const res = await fetch(this.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(listObj)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
            throw new Error(data.error || `Cloud publish failed (${res.status})`);
        }
        return { ok: true, list: data.list || listObj, mode: 'd1' };
    }

    async updatePublicList(listId, updates, editPin = '') {
        const res = await fetch(`${this.endpoint}?id=${encodeURIComponent(listId)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ ...updates, editPin })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
            throw new Error(data.error || `Cloud update failed (${res.status})`);
        }
        return { ok: true, list: data.list, mode: 'd1' };
    }

    async deletePublicList(listId, editPin = '') {
        const res = await fetch(`${this.endpoint}?id=${encodeURIComponent(listId)}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ editPin })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
            throw new Error(data.error || `Cloud delete failed (${res.status})`);
        }
        return { ok: true, mode: 'd1' };
    }

    async patchReaction(listId, action) {
        try {
            const res = await fetch(`${this.endpoint}?id=${encodeURIComponent(listId)}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ action })
            });
            const data = await res.json().catch(() => ({}));
            return { ok: res.ok && Boolean(data.ok), ...data, mode: 'd1' };
        } catch {
            return { ok: false, mode: 'd1' };
        }
    }

    async reportPublicList(listId, reason = 'Spam or inappropriate') {
        const res = await fetch(`${this.endpoint}?id=${encodeURIComponent(listId)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ action: 'report', reason })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
            throw new Error(data.error || 'Could not submit report.');
        }
        return { ...data, mode: 'd1' };
    }
}

export class StampbookStorageService {
    constructor() {
        this.local = new LocalStorageAdapter();
        this.active = this.local;
        this.healthStatus = {
            mode: 'local',
            label: this.local.label,
            detail: this.local.detail,
            d1Bound: false,
            schemaReady: false,
            publicCount: 0
        };
    }

    async checkHealth() {
        try {
            const res = await fetch(`${D1_API_ENDPOINT}?health=1`, {
                headers: { Accept: 'application/json' }
            });
            if (!res.ok) return this.healthStatus;
            const ct = res.headers.get('content-type') || '';
            if (!ct.includes('application/json')) return this.healthStatus;
            const data = await res.json();
            if (data && data.ok && data.d1Bound && data.schemaReady) {
                this.active = new D1ApiAdapter(D1_API_ENDPOINT);
                this.healthStatus = {
                    mode: 'd1',
                    label: this.active.label,
                    detail: this.active.detail,
                    d1Bound: true,
                    schemaReady: true,
                    publicCount: Number(data.publicCount || 0)
                };
            } else if (data && data.d1Bound && !data.schemaReady) {
                this.active = this.local;
                this.healthStatus = {
                    mode: 'd1-pending',
                    label: 'D1 Bound — Run Schema SQL',
                    detail: data.reason || 'Cloudflare D1 binding detected, but Stage 2 schema SQL has not been applied yet.',
                    d1Bound: true,
                    schemaReady: false,
                    publicCount: 0
                };
            }
        } catch {
            // Static / local preview without Pages Functions
        }
        return this.healthStatus;
    }

    isCloudActive() { return this.healthStatus.mode === 'd1'; }
    loadPersonalState() { return this.local.loadPersonalState(); }
    savePersonalState(state) { return this.local.savePersonalState(state); }
    async listPublicUserLists(opts) { return this.active.listPublicUserLists(opts); }
    async getPublicListById(id) { return this.active.getPublicListById(id); }
    async publishPublicList(listObj) { return this.active.publishPublicList(listObj); }
    async updatePublicList(id, updates, pin) { return this.active.updatePublicList(id, updates, pin); }
    async deletePublicList(id, pin) { return this.active.deletePublicList(id, pin); }
    async patchReaction(id, action) { return this.active.patchReaction(id, action); }
    async reportPublicList(id, reason) { return this.active.reportPublicList(id, reason); }
}
