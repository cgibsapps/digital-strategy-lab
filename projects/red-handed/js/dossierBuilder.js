/**
 * Red-Handed, Dossier Compiler, Workers AI Stylist & Zero-Spoiler Link Dispatcher
 *
 * 1. Deterministic Narrative Builder (100% client-side, guaranteed murder-free prose)
 * 2. Optional Workers AI Polish via POST /api/red-handed-prose (graceful local fallback)
 * 3. Short 24-hour Cloudflare KV Links via POST /api/red-handed-dossier (?d= & ?b=)
 * 4. Automatic Offline Fallback: self-contained compressed URL hashes (#d= & #b=)
 */

const FORBIDDEN_SPOILER_RE = /\b(murder|murderer|murdered|killer|killed|killing|corpse|homicide|dead body|strangled|stabbed|poisoned|victim|weapon|crime scene|red turn|framed)\b/i;

function joinNaturally(items) {
    if (items.length === 0) return '';
    if (items.length === 1) return items[0];
    if (items.length === 2) return `${items[0]}, and ${items[1]}`;
    return `${items.slice(0, -1).join('; ')}; and finally ${items[items.length - 1]}`;
}

/**
 * Compile a clean, murder-free narrative paragraph for one player.
 * Never reveals murder details, even for the killer!
 */
export function buildDeterministicParagraph(state, player) {
    const first = player.publicSteps[0];
    const rest = player.publicSteps.slice(1);

    const detailPhrase = player.detail
        ? ` (${player.detail})`
        : '';

    let para = `${player.name}${detailPhrase} started the evening in the ${player.startRoom}, where around ${first.timestamp} they ${first.text}.`;

    if (rest.length > 0) {
        const mids = rest.map(s => `around ${s.timestamp}, they ${s.text}`);
        para += ` As the night unfolded, ${joinNaturally(mids)}.`;
    }

    if (player.witnessed.length > 0) {
        const obsLines = player.witnessed.map(w => w.shortFact.replace(/\.$/, ''));
        para += ` Along the way, ${player.name} distinctly remembered a few moments involving other guests: ${obsLines.join('; ')}.`;
    } else {
        para += ` Throughout the evening, ${player.name} mostly stayed focused on their own route through the ${player.currentRoom} and did not catch anyone else sneaking around.`;
    }

    return para;
}

/**
 * Build isolated per-player dossier records (strictly zero cross-player or killer leaks).
 */
export function buildAllDossiers(state) {
    const rosterNames = state.players.map(p => p.name);

    return state.players.map(player => {
        const paragraph = buildDeterministicParagraph(state, player);

        // Visually identical "Hold 2s: Private Notes" drawer for EVERY player so nobody can
        // tell who the killer is by glancing over their shoulder!
        const privateNotes = player.isKiller
            ? (player.coverReminders.length > 0
                ? player.coverReminders
                : [`You are the killer (Crime Scene: ${state.crimeRoom} at ${state.murderTimestamp}). Keep your story calm and deflect suspicion.`])
            : [
                `Your timeline stayed clean. Key rooms visited: ${[...new Set([player.startRoom, ...player.publicSteps.map(s => s.room)])].join(' → ')}.`,
                ...(player.witnessed.length > 0
                    ? player.witnessed.map(w => `Double-check: ${w.shortFact}`)
                    : ['You saw nothing unusual directly, listen closely for timeline gaps in other players’ stories!'])
            ];

        return {
            playerId: player.id,
            playerName: player.name,
            themeName: state.themeName,
            themeIcon: state.themeIcon,
            gameId: state.gameId,
            paragraph,
            facts: [
                ...player.publicSteps.map(s => `${s.timestamp} · ${s.room} — ${player.name} ${s.text}.`),
                ...player.witnessed.map(w => `Witnessed (${w.timestamp}), ${w.shortFact}`)
            ],
            privateNotes,
            // Notice: we NEVER include an `isKiller` boolean inside the player's dossier payload!
            // That way even opening DevTools on a player's link reveals zero hidden flags.
            rosterNames,
            crimeSummaryHint: `Keep your eye on where everyone was around ${state.murderTimestamp || 'mid-evening'}.`
        };
    });
}

// ---------- URL-Safe Base64 + Native Deflate Compression (Offline Fallback) ----------

function bytesToBase64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64) {
    const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
    const pad = norm.length % 4 === 0 ? '' : '='.repeat(4 - (norm.length % 4));
    const bin = atob(norm + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}

export async function encodeHashPayload(obj) {
    const jsonBytes = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream !== 'undefined') {
        try {
            const cs = new CompressionStream('deflate-raw');
            const writer = cs.writable.getWriter();
            writer.write(jsonBytes);
            writer.close();
            const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
            return 'z_' + bytesToBase64Url(compressed);
        } catch {
            // Fall through to plain base64url
        }
    }
    return 'p_' + bytesToBase64Url(jsonBytes);
}

export async function decodeHashPayload(token) {
    if (!token || token.length < 3) return null;
    const prefix = token.slice(0, 2);
    const body = token.slice(2);
    const bytes = base64UrlToBytes(body);

    if (prefix === 'z_' && typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(bytes);
        writer.close();
        const plain = new Uint8Array(await new Response(ds.readable).arrayBuffer());
        return JSON.parse(new TextDecoder().decode(plain));
    }
    return JSON.parse(new TextDecoder().decode(bytes));
}

function getBasePageUrl() {
    const u = new URL(window.location.href);
    u.search = '';
    u.hash = '';
    return u.toString();
}

/**
 * Optional Step 1: Polish dossier paragraphs via Cloudflare Workers AI (/api/red-handed-prose).
 * Strictly fact-locked & guarded against accidental murder spoilers.
 */
async function tryAiProsePolish(state, dossiers) {
    if (!state.aiPolishEnabled) {
        return { dossiers, aiPolished: false, aiReason: 'Off (Deterministic Engine)' };
    }
    try {
        const res = await fetch('/api/red-handed-prose', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                themeName: state.themeName,
                settingHook: state.settingHook,
                groupNotes: state.groupNotes,
                dossiers: dossiers.map(d => ({
                    playerId: d.playerId,
                    playerName: d.playerName,
                    draftParagraph: d.paragraph,
                    facts: d.facts
                }))
            })
        });
        if (!res.ok) {
            return { dossiers, aiPolished: false, aiReason: 'Local/Offline Fallback (Deterministic Engine)' };
        }
        const data = await res.json();
        if (!data.ok || !Array.isArray(data.paragraphs)) {
            return { dossiers, aiPolished: false, aiReason: data.reason || 'Deterministic Engine' };
        }

        const byId = new Map(data.paragraphs.map(p => [p.playerId, p.paragraph]));
        let appliedCount = 0;
        const updated = dossiers.map(d => {
            const candidate = (byId.get(d.playerId) || '').trim();
            // Client-side double guard: never accept empty, overly short, or spoiler-leaking prose
            if (candidate.length >= 60 && !FORBIDDEN_SPOILER_RE.test(candidate)) {
                appliedCount += 1;
                return { ...d, paragraph: candidate };
            }
            return d;
        });

        return {
            dossiers: updated,
            aiPolished: appliedCount > 0,
            aiReason: appliedCount > 0
                ? `Cloudflare Workers AI Polished (${appliedCount}/${dossiers.length})`
                : 'Deterministic Engine'
        };
    } catch {
        return { dossiers, aiPolished: false, aiReason: 'Offline Mode (Deterministic Engine)' };
    }
}

/**
 * Step 2: Publish isolated 24-hour short links to Cloudflare KV (/api/red-handed-dossier),
 * automatically falling back to compressed offline URL-hash links if local or KV is unbound.
 */
export async function dispatchAllLinks(state, boardPayload, options = {}) {
    const baseDossiers = buildAllDossiers(state);

    // Pure Offline Mode: zero network requests, instant on-device dossier vault!
    if (options.offlineOnly || state.playMode === 'offline') {
        return {
            dossiers: baseDossiers,
            linksByPlayer: {},
            boardUrl: '',
            storageMode: 'offline-vault',
            storageLabel: '100% Offline On-Device Vault (No Internet Required)',
            aiPolished: false,
            aiReason: 'Offline Engine (No Network Calls)'
        };
    }

    const { dossiers, aiPolished, aiReason } = await tryAiProsePolish(state, baseDossiers);
    const baseUrl = getBasePageUrl();

    // Try Cloudflare KV short links first
    try {
        const res = await fetch('/api/red-handed-dossier', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                gameId: state.gameId,
                dossiers,
                board: boardPayload
            })
        });
        if (res.ok) {
            const data = await res.json();
            if (data.ok && data.playerCodes && data.boardCode) {
                const linksByPlayer = {};
                for (const d of dossiers) {
                    const code = data.playerCodes[d.playerId];
                    linksByPlayer[d.playerId] = `${baseUrl}?d=${encodeURIComponent(code)}`;
                }
                return {
                    dossiers,
                    linksByPlayer,
                    boardUrl: `${baseUrl}?b=${encodeURIComponent(data.boardCode)}`,
                    storageMode: 'cloudflare-kv',
                    storageLabel: 'Cloudflare KV · 24h Auto-Expiring Short Links',
                    aiPolished,
                    aiReason
                };
            }
        }
    } catch {
        // Offline or local dev server, smoothly fall back below
    }

    // Fallback: No backend Compressed Self-Contained URL Hashes (#d= and #b=)
    const linksByPlayer = {};
    for (const d of dossiers) {
        const token = await encodeHashPayload(d);
        linksByPlayer[d.playerId] = `${baseUrl}#d=${token}`;
    }
    const boardToken = await encodeHashPayload(boardPayload);
    return {
        dossiers,
        linksByPlayer,
        boardUrl: `${baseUrl}#b=${boardToken}`,
        storageMode: 'url-hash',
        storageLabel: 'Offline Self-Contained Compressed Links (Zero Server)',
        aiPolished,
        aiReason
    };
}

/**
 * Hydrate a standalone ?d= / #d= player dossier OR ?b= / #b= board link on page load.
 */
export async function hydrateIncomingRoute() {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash || '';

    const roomCode = (params.get('room') || '').trim().toUpperCase();
    if (roomCode && /^[A-Z0-9]{4,8}$/.test(roomCode)) {
        return { route: 'room', roomCode };
    }

    const kvDossierCode = params.get('d');
    if (kvDossierCode) {
        const res = await fetch(`/api/red-handed-dossier?d=${encodeURIComponent(kvDossierCode)}`);
        if (!res.ok) return { route: 'error', message: 'This 24-hour dossier link has expired or could not be found.' };
        const data = await res.json();
        return data.ok ? { route: 'dossier', payload: data.payload } : { route: 'error', message: data.error || 'Dossier not found.' };
    }

    const kvBoardCode = params.get('b');
    if (kvBoardCode) {
        const res = await fetch(`/api/red-handed-dossier?b=${encodeURIComponent(kvBoardCode)}`);
        if (!res.ok) return { route: 'error', message: 'This 24-hour Investigation Board link has expired or could not be found.' };
        const data = await res.json();
        return data.ok ? { route: 'board', payload: data.payload } : { route: 'error', message: data.error || 'Board not found.' };
    }

    if (hash.startsWith('#d=')) {
        try {
            const payload = await decodeHashPayload(hash.slice(3));
            return payload ? { route: 'dossier', payload } : { route: 'error', message: 'Invalid dossier link.' };
        } catch {
            return { route: 'error', message: 'Could not decode this dossier link.' };
        }
    }

    if (hash.startsWith('#b=')) {
        try {
            const payload = await decodeHashPayload(hash.slice(3));
            return payload ? { route: 'board', payload } : { route: 'error', message: 'Invalid Investigation Board link.' };
        } catch {
            return { route: 'error', message: 'Could not decode this Investigation Board link.' };
        }
    }

    return { route: 'app', payload: null };
}
