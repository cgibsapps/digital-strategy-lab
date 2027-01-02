/**
 * Client API Wrapper for Live Multiplayer Rooms (/api/jeopardy-room)
 * and Cloudflare Workers AI Board Generation (/api/jeopardy-generate).
 */

const HOST_SESSION_KEY = 'cgibsonlab_jeopardy_host_room_v1';
const PLAYER_SESSION_PREFIX = 'cgibsonlab_jeopardy_player_';

export function saveHostSession(session) {
    try {
        if (session) localStorage.setItem(HOST_SESSION_KEY, JSON.stringify(session));
        else localStorage.removeItem(HOST_SESSION_KEY);
    } catch {
        // Ignore storage errors
    }
}

export function loadHostSession() {
    try {
        const raw = localStorage.getItem(HOST_SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function savePlayerSession(code, session) {
    try {
        localStorage.setItem(`${PLAYER_SESSION_PREFIX}${code}`, JSON.stringify(session));
    } catch {
        // Ignore storage errors
    }
}

export function loadPlayerSession(code) {
    try {
        const raw = localStorage.getItem(`${PLAYER_SESSION_PREFIX}${code}`);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export async function checkBackendHealth() {
    try {
        const res = await fetch('/api/jeopardy-room?health=1', { headers: { Accept: 'application/json' } });
        if (!res.ok) return { ok: false, kvReady: false, aiBound: false };
        return await res.json();
    } catch {
        return { ok: false, kvReady: false, aiBound: false };
    }
}

export async function createLiveRoom(statePayload) {
    const res = await fetch('/api/jeopardy-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', state: statePayload })
    });
    const data = await res.json().catch(() => ({ ok: false, error: 'Server returned invalid response.' }));
    if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not create live room (requires Cloudflare Pages deployment with JEOPARDY_KV bound).');
    }
    return data;
}

export async function syncHostRoom(code, hostToken, statePayload, livePayload) {
    const res = await fetch('/api/jeopardy-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            action: 'sync',
            code,
            hostToken,
            state: statePayload,
            live: livePayload
        })
    });
    return await res.json().catch(() => ({ ok: false }));
}

export async function pollHostRoom(code, hostToken) {
    const url = `/api/jeopardy-room?room=${encodeURIComponent(code)}&role=host&hostToken=${encodeURIComponent(hostToken)}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return { ok: false, status: res.status };
    return await res.json();
}

export async function pollStageRoom(code) {
    const url = `/api/jeopardy-room?room=${encodeURIComponent(code)}&role=stage`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    const data = await res.json().catch(() => ({ ok: false, error: 'Room unavailable.' }));
    if (!res.ok) return { ok: false, error: data.error || 'Room not found.' };
    return data;
}

export async function pollPlayerRoom(code, playerToken = '') {
    const url = `/api/jeopardy-room?room=${encodeURIComponent(code)}&role=player&playerToken=${encodeURIComponent(playerToken)}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    const data = await res.json().catch(() => ({ ok: false, error: 'Room unavailable.' }));
    if (!res.ok) return { ok: false, error: data.error || 'Room not found.' };
    return data;
}

export async function joinLiveRoom(code, { name, playerId = '', avatarColor = '' }) {
    const res = await fetch('/api/jeopardy-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'join', code, name, playerId, avatarColor })
    });
    const data = await res.json().catch(() => ({ ok: false, error: 'Could not join room.' }));
    if (!res.ok || !data.ok) throw new Error(data.error || 'Could not join room.');
    return data;
}

export async function sendPlayerBuzz(code, playerToken) {
    const res = await fetch('/api/jeopardy-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'buzz', code, playerToken })
    });
    return await res.json().catch(() => ({ ok: false, error: 'Buzz failed.' }));
}

export async function submitPhoneDdWager(code, playerToken, wager) {
    const res = await fetch('/api/jeopardy-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submit_dd_wager', code, playerToken, wager })
    });
    return await res.json().catch(() => ({ ok: false, error: 'Could not submit wager.' }));
}

export async function submitPhoneFinalJeopardy(code, playerToken, wager, answer) {
    const res = await fetch('/api/jeopardy-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submit_fj', code, playerToken, wager, answer })
    });
    return await res.json().catch(() => ({ ok: false, error: 'Could not submit Final Jeopardy.' }));
}

export async function generateAiBoard(selected12, r1Values, r2Values) {
    try {
        const res = await fetch('/api/jeopardy-generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                categories: selected12,
                r1Values,
                r2Values
            })
        });
        if (!res.ok) return { ok: false, fallback: true };
        return await res.json();
    } catch {
        return { ok: false, fallback: true };
    }
}

export async function generateCustomAiBoard(customTopics, difficulty, r1Values, r2Values) {
    try {
        const res = await fetch('/api/jeopardy-generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customTopics,
                difficulty,
                r1Values,
                r2Values
            })
        });
        const data = await res.json().catch(() => ({ ok: false, fallback: true }));
        if (!res.ok) return { ok: false, fallback: true, error: data.error || 'Workers AI unavailable.' };
        return data;
    } catch {
        return { ok: false, fallback: true, error: 'Could not reach Workers AI endpoint.' };
    }
}
