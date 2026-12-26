/**
 * Cloudflare Pages Function: /api/red-handed-dossier
 *
 * Stores isolated 24-hour auto-expiring player dossiers (?d=<code>) and public
 * Investigation Boards (?b=<code>) in Cloudflare KV (`RED_HANDED_KV`).
 *
 * Privacy & Zero-Spoiler Design:
 *  - Every player dossier gets its own unguessable 7-char key (`rh:d:<code>`).
 *  - No player payload contains any `isKiller` flag or other players' dossiers.
 *  - All records auto-expire after 24 hours (`expirationTtl: 86400`).
 *  - Returns 503 gracefully if `RED_HANDED_KV` is not bound yet so the client
 *    seamlessly falls back to offline compressed URL-hash links.
 */

const TTL_SECONDS = 86400; // 24 hours
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

function randomCode(len = 7) {
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    let out = '';
    for (let i = 0; i < len; i++) {
        out += ALPHABET[bytes[i] % ALPHABET.length];
    }
    return out;
}

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    });
}

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    const kv = context.env?.RED_HANDED_KV;

    if (url.searchParams.get('health') === '1') {
        return json({
            ok: true,
            kvBound: Boolean(kv),
            aiBound: Boolean(context.env?.AI),
            ttlSeconds: TTL_SECONDS
        });
    }

    if (!kv) {
        return json({ ok: false, error: 'RED_HANDED_KV namespace is not bound.' }, 503);
    }

    const dCode = (url.searchParams.get('d') || '').trim().toLowerCase();
    const bCode = (url.searchParams.get('b') || '').trim().toLowerCase();

    if (dCode && /^[a-z0-9]{5,16}$/.test(dCode)) {
        const raw = await kv.get(`rh:d:${dCode}`);
        if (!raw) return json({ ok: false, error: 'Dossier link expired or not found.' }, 404);
        return json({ ok: true, kind: 'dossier', payload: JSON.parse(raw) });
    }

    if (bCode && /^[a-z0-9]{5,16}$/.test(bCode)) {
        const raw = await kv.get(`rh:b:${bCode}`);
        if (!raw) return json({ ok: false, error: 'Investigation Board link expired or not found.' }, 404);
        return json({ ok: true, kind: 'board', payload: JSON.parse(raw) });
    }

    return json({ ok: false, error: 'Missing valid dossier (?d=) or board (?b=) code.' }, 400);
}

export async function onRequestPost(context) {
    const kv = context.env?.RED_HANDED_KV;
    if (!kv) {
        return json({ ok: false, error: 'RED_HANDED_KV not bound; use client-side URL-hash fallback.' }, 503);
    }

    let body;
    try {
        body = await context.request.json();
    } catch {
        return json({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }

    const dossiers = Array.isArray(body?.dossiers) ? body.dossiers : [];
    const board = body?.board;
    if (dossiers.length < 4 || dossiers.length > 20 || !board) {
        return json({ ok: false, error: 'Expected 4 to 20 player dossiers plus a board payload.' }, 400);
    }

    const playerCodes = {};
    const writes = [];

    for (const d of dossiers) {
        const code = randomCode(7);
        playerCodes[d.playerId] = code;
        // Strip any unexpected fields so only clean player dossier data is saved
        const safeDossier = {
            playerId: String(d.playerId || '').slice(0, 12),
            playerName: String(d.playerName || 'Player').slice(0, 40),
            themeName: String(d.themeName || '').slice(0, 80),
            themeIcon: String(d.themeIcon || '🔎').slice(0, 8),
            gameId: String(d.gameId || '').slice(0, 20),
            paragraph: String(d.paragraph || '').slice(0, 2400),
            facts: Array.isArray(d.facts) ? d.facts.slice(0, 24).map(f => String(f).slice(0, 320)) : [],
            privateNotes: Array.isArray(d.privateNotes) ? d.privateNotes.slice(0, 12).map(n => String(n).slice(0, 320)) : [],
            rosterNames: Array.isArray(d.rosterNames) ? d.rosterNames.slice(0, 20).map(n => String(n).slice(0, 40)) : []
        };
        writes.push(kv.put(`rh:d:${code}`, JSON.stringify(safeDossier), { expirationTtl: TTL_SECONDS }));
    }

    const boardCode = randomCode(7);
    writes.push(kv.put(`rh:b:${boardCode}`, JSON.stringify(board), { expirationTtl: TTL_SECONDS }));

    await Promise.all(writes);

    return json({
        ok: true,
        playerCodes,
        boardCode,
        expiresInSeconds: TTL_SECONDS
    });
}
