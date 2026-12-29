/**
 * Red-Handed Multi-Device Room Client (/api/red-handed-room)
 * Handles creating rooms, joining via 5-letter code or QR link (?room=CODE),
 * polling for turn updates, and persisting the device's session token locally.
 */

const ROOM_SESSION_PREFIX = 'rh_room_session_v1:';

export function saveRoomSession(roomCode, token) {
    try {
        localStorage.setItem(`${ROOM_SESSION_PREFIX}${roomCode.toUpperCase()}`, token);
    } catch { /* ignore */ }
}

export function loadRoomSession(roomCode) {
    try {
        return localStorage.getItem(`${ROOM_SESSION_PREFIX}${roomCode.toUpperCase()}`) || '';
    } catch {
        return '';
    }
}

export function buildRoomJoinUrl(roomCode) {
    const u = new URL(window.location.href);
    u.search = `?room=${encodeURIComponent(roomCode.toUpperCase())}`;
    u.hash = '';
    return u.toString();
}

async function apiPost(payload) {
    let res;
    try {
        res = await fetch('/api/red-handed-room', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch {
        return {
            ok: false,
            offlineError: true,
            error: 'Could not reach the live room server. Check your internet connection or use Offline Mode / One Phone Mode.'
        };
    }

    if (res.status === 404 || res.status === 405 || res.status === 503) {
        return {
            ok: false,
            unavailable: true,
            error: 'Live Multi-Device Rooms run on Cloudflare Pages with RED_HANDED_KV enabled. Locally, try One Phone, Offline Mode, or Solo Detective!'
        };
    }

    try {
        const data = await res.json();
        return data;
    } catch {
        return { ok: false, error: 'Unexpected response from live room server.' };
    }
}

export async function createLiveRoom(config) {
    const res = await apiPost({ action: 'create', ...config });
    if (res.ok && res.roomCode && res.token) {
        saveRoomSession(res.roomCode, res.token);
    }
    return res;
}

export async function joinLiveRoom(roomCode, playerName, playerDetail = '') {
    const res = await apiPost({ action: 'join', roomCode, playerName, playerDetail });
    if (res.ok && res.roomCode && res.token) {
        saveRoomSession(res.roomCode, res.token);
    }
    return res;
}

export async function fetchLiveRoomView(roomCode, token) {
    try {
        const res = await fetch(`/api/red-handed-room?room=${encodeURIComponent(roomCode)}&token=${encodeURIComponent(token || '')}`);
        if (res.status === 503 || res.status === 405) {
            return { ok: false, unavailable: true, error: 'Live Multi-Device Rooms require Cloudflare Pages KV.' };
        }
        return await res.json();
    } catch {
        return { ok: false, offlineError: true, error: 'Connection lost while syncing room.' };
    }
}

export async function startLiveRoom(roomCode, token) {
    return apiPost({ action: 'start', roomCode, token });
}

export async function submitLiveChoice(roomCode, token, choiceKey) {
    return apiPost({ action: 'pick', roomCode, token, choiceKey });
}

export async function endLiveStory(roomCode, token) {
    return apiPost({ action: 'end-story', roomCode, token });
}

export async function castLiveVote(roomCode, token, suspectId) {
    return apiPost({ action: 'vote', roomCode, token, suspectId });
}

export async function unsealLiveRoom(roomCode, token, suspectId = '') {
    return apiPost({ action: 'unseal', roomCode, token, suspectId });
}
