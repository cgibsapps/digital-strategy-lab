/**
 * Cloudflare Pages Function: /api/jeopardy-room
 *
 * Powers live multi device Jeopardy rooms, millisecond buzzer queues,
 * TV / Projector Stage View, and phone submitted Daily Double & Final Jeopardy wagers.
 *
 * KV Binding:
 *   Primary: JEOPARDY_KV (24 hour auto expiring keys)
 *   Fallback: RED_HANDED_KV (only if JEOPARDY_KV is not yet bound)
 *
 * Race free design:
 *   - Room state lives at jeop:room:{CODE} (host owned)
 *   - Player joins write to jeop:join:{CODE}:{PLAYER_ID}
 *   - Phone buzzes write to jeop:buzz:{CODE}:{CLUE_ID}:{GEN}:{PLAYER_ID}
 *   - Daily Double wagers write to jeop:dd:{CODE}:{CLUE_ID}:{PLAYER_ID}
 *   - Final Jeopardy submissions write to jeop:fj:{CODE}:{PLAYER_ID}
 */

const TTL_SECONDS = 86400; // 24 hours
const ROOM_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const TOKEN_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const AVATAR_COLORS = ['#f5c842', '#38bdf8', '#a78bfa', '#34d399', '#fb7185', '#fb923c', '#60a5fa', '#f472b6'];

function randomStr(alphabet, len) {
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    let out = '';
    for (let i = 0; i < len; i++) out += alphabet[bytes[i] % alphabet.length];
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

function getKv(env) {
    if (env?.JEOPARDY_KV) return { kv: env.JEOPARDY_KV, name: 'JEOPARDY_KV' };
    if (env?.RED_HANDED_KV) return { kv: env.RED_HANDED_KV, name: 'RED_HANDED_KV' };
    return { kv: null, name: null };
}

function cleanCode(raw) {
    return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

async function listJsonByPrefix(kv, prefix) {
    const listed = await kv.list({ prefix, limit: 100 });
    const keys = listed?.keys || [];
    if (!keys.length) return [];
    const values = await Promise.all(keys.map(k => kv.get(k.name, { type: 'json' })));
    return values.filter(Boolean);
}

async function loadReconciledRoom(kv, code) {
    const room = await kv.get(`jeop:room:${code}`, { type: 'json' });
    if (!room) return null;

    // Reconcile any independent player joins cleanly without race overwrites
    const joins = await listJsonByPrefix(kv, `jeop:join:${code}:`);
    if (joins.length && Array.isArray(room.players)) {
        const byId = new Map(room.players.map((p, idx) => [p.id, { p, idx }]));
        for (const j of joins) {
            if (byId.has(j.playerId)) {
                const entry = byId.get(j.playerId).p;
                entry.name = j.name || entry.name;
                entry.joined = true;
                entry.playerToken = j.playerToken || entry.playerToken;
                entry.avatarColor = j.avatarColor || entry.avatarColor;
                entry.joinedAt = j.joinedAt || entry.joinedAt;
            } else if (room.players.length < 8) {
                room.players.push({
                    id: j.playerId,
                    name: j.name || `Player ${room.players.length + 1}`,
                    manualAdjustment: 0,
                    joined: true,
                    playerToken: j.playerToken,
                    avatarColor: j.avatarColor || AVATAR_COLORS[room.players.length % AVATAR_COLORS.length],
                    joinedAt: j.joinedAt || Date.now()
                });
                // Ensure clue responses & finalJeopardy entries match new player count
                const targetLen = room.players.length;
                for (const c of (room.clues || [])) {
                    while ((c.responses || []).length < targetLen) c.responses.push(0);
                }
                if (room.finalJeopardy && Array.isArray(room.finalJeopardy.entries)) {
                    while (room.finalJeopardy.entries.length < targetLen) {
                        room.finalJeopardy.entries.push({ wager: 0, result: 'pending', answer: '' });
                    }
                }
            }
        }
    }

    // Load live buzz queue for active clue + generation
    let buzzes = [];
    if (room.activeClueId) {
        const gen = room.buzzGen || 1;
        const rawBuzzes = await listJsonByPrefix(kv, `jeop:buzz:${code}:${room.activeClueId}:${gen}:`);
        rawBuzzes.sort((a, b) => (a.ts || 0) - (b.ts || 0));
        const firstTs = rawBuzzes.length ? rawBuzzes[0].ts : 0;
        buzzes = rawBuzzes.map((b, i) => ({
            rank: i + 1,
            playerId: b.playerId,
            playerName: b.playerName,
            ts: b.ts,
            deltaMs: i === 0 ? 0 : Math.max(0, (b.ts || 0) - firstTs)
        }));
    }

    // Load phone Daily Double wager for active clue if applicable
    let ddSubmission = null;
    if (room.activeClueId) {
        const ddList = await listJsonByPrefix(kv, `jeop:dd:${code}:${room.activeClueId}:`);
        if (ddList.length) {
            ddList.sort((a, b) => (b.ts || 0) - (a.ts || 0));
            ddSubmission = ddList[0];
        }
    }

    // Load phone Final Jeopardy submissions
    const fjSubsList = await listJsonByPrefix(kv, `jeop:fj:${code}:`);
    const fjSubmissions = {};
    for (const sub of fjSubsList) {
        if (sub && sub.playerId) fjSubmissions[sub.playerId] = sub;
    }

    return { room, buzzes, ddSubmission, fjSubmissions };
}

function sanitizePlayersPublic(players) {
    return (players || []).map((p, idx) => ({
        id: p.id,
        index: idx,
        name: p.name || `Player ${idx + 1}`,
        manualAdjustment: Number(p.manualAdjustment) || 0,
        joined: Boolean(p.joined),
        avatarColor: p.avatarColor || AVATAR_COLORS[idx % AVATAR_COLORS.length],
        score: Number(p.liveScore ?? 0),
        rank: p.liveRank || 1,
        tied: Boolean(p.liveTied),
        correctCount: p.liveCorrect || 0,
        incorrectCount: p.liveIncorrect || 0
    }));
}

function buildStageProjection(bundle) {
    const { room, buzzes, ddSubmission, fjSubmissions } = bundle;
    const activeClue = room.activeClueId
        ? (room.clues || []).find(c => c.id === room.activeClueId) || null
        : null;

    const revealedIds = new Set(room.finalRevealedPlayerIds || []);
    const fjPublicEntries = (room.players || []).map((p, idx) => {
        const hostEntry = room.finalJeopardy?.entries?.[idx] || { wager: 0, result: 'pending', answer: '' };
        const phoneSub = fjSubmissions[p.id];
        const revealed = revealedIds.has(p.id) || room.finalPhase === 'done';
        return {
            playerId: p.id,
            playerName: p.name,
            submitted: Boolean(phoneSub || hostEntry.wager > 0 || hostEntry.answer),
            revealed,
            wager: revealed ? (phoneSub ? phoneSub.wager : hostEntry.wager) : null,
            answer: revealed ? (phoneSub ? phoneSub.answer : (hostEntry.answer || '')) : null,
            result: revealed ? hostEntry.result : 'pending'
        };
    });

    return {
        ok: true,
        code: room.code,
        title: room.title,
        activeRound: room.activeRound || 1,
        categories: room.categories,
        rules: room.rules,
        players: sanitizePlayersPublic(room.players),
        boardClues: (room.clues || []).map(c => ({
            id: c.id,
            num: c.num,
            round: c.round,
            catIndex: c.catIndex,
            rowIndex: c.rowIndex,
            value: c.value,
            played: Boolean(c.played),
            isDailyDouble: Boolean(c.played && c.isDailyDouble),
            tripleStumper: Boolean(c.played && c.tripleStumper)
        })),
        activeClue: activeClue ? {
            id: activeClue.id,
            round: activeClue.round,
            category: room.categories?.[activeClue.round]?.[activeClue.catIndex] || '',
            value: activeClue.value,
            question: activeClue.question || '',
            answer: room.stageShowAnswer ? (activeClue.answer || '') : null,
            isDailyDouble: Boolean(activeClue.isDailyDouble),
            ddPlayerIndex: activeClue.ddPlayerIndex,
            ddWager: ddSubmission ? ddSubmission.wager : (activeClue.ddWager || 0)
        } : null,
        buzzerOpen: Boolean(room.buzzerOpen),
        buzzerOpenedAt: room.buzzerOpenedAt || null,
        buzzGen: room.buzzGen || 1,
        buzzes,
        lockedOutPlayerIds: room.lockedOutPlayerIds || [],
        finalPhase: room.finalPhase || 'idle',
        finalCountdownEnd: room.finalCountdownEnd || null,
        finalJeopardy: {
            category: room.finalJeopardy?.category || '',
            clueText: (room.finalPhase === 'clue' || room.finalPhase === 'reveal' || room.finalPhase === 'done')
                ? (room.finalJeopardy?.clueText || '')
                : '',
            answer: (room.finalPhase === 'done' || room.stageShowFinalAnswer)
                ? (room.finalJeopardy?.answer || '')
                : null,
            entries: fjPublicEntries
        },
        updatedAt: room.updatedAt || Date.now()
    };
}

function buildPlayerProjection(bundle, playerToken) {
    const stage = buildStageProjection(bundle);
    const { room, fjSubmissions, ddSubmission } = bundle;
    const me = playerToken
        ? (room.players || []).find(p => p.playerToken === playerToken) || null
        : null;
    const myIdx = me ? room.players.indexOf(me) : -1;
    const myFjSub = me ? (fjSubmissions[me.id] || null) : null;
    const myBuzz = me ? (stage.buzzes.find(b => b.playerId === me.id) || null) : null;

    return {
        ...stage,
        me: me ? {
            id: me.id,
            index: myIdx,
            name: me.name,
            avatarColor: me.avatarColor || AVATAR_COLORS[myIdx % AVATAR_COLORS.length],
            score: Number(me.liveScore ?? 0),
            rank: me.liveRank || 1,
            lockedOut: (room.lockedOutPlayerIds || []).includes(me.id),
            myBuzz,
            myFjSubmission: myFjSub,
            myDdSubmission: (ddSubmission && ddSubmission.playerId === me.id) ? ddSubmission : null
        } : null
    };
}

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    const { kv, name: kvName } = getKv(context.env);

    if (url.searchParams.get('health') === '1') {
        return json({
            ok: true,
            jeopardyKvBound: Boolean(context.env?.JEOPARDY_KV),
            fallbackKvBound: Boolean(context.env?.RED_HANDED_KV),
            activeKv: kvName,
            kvReady: Boolean(kv),
            aiBound: Boolean(context.env?.AI)
        });
    }

    if (!kv) {
        return json({
            ok: false,
            error: 'JEOPARDY_KV namespace is not bound yet in Cloudflare Pages.'
        }, 503);
    }

    const code = cleanCode(url.searchParams.get('room'));
    if (!code) return json({ ok: false, error: 'Missing room code.' }, 400);

    const bundle = await loadReconciledRoom(kv, code);
    if (!bundle) {
        return json({ ok: false, error: 'Game room not found or expired (rooms last 24 hours).' }, 404);
    }

    const role = (url.searchParams.get('role') || 'player').toLowerCase();

    if (role === 'host') {
        const hostToken = url.searchParams.get('hostToken') || '';
        if (!hostToken || hostToken !== bundle.room.hostToken) {
            return json({ ok: false, error: 'Invalid host token.' }, 403);
        }
        return json({
            ok: true,
            code: bundle.room.code,
            players: bundle.room.players.map((p, idx) => ({
                id: p.id,
                index: idx,
                name: p.name,
                joined: Boolean(p.joined),
                avatarColor: p.avatarColor || AVATAR_COLORS[idx % AVATAR_COLORS.length]
            })),
            buzzes: bundle.buzzes,
            buzzGen: bundle.room.buzzGen || 1,
            buzzerOpen: Boolean(bundle.room.buzzerOpen),
            ddSubmission: bundle.ddSubmission,
            fjSubmissions: bundle.fjSubmissions,
            updatedAt: bundle.room.updatedAt
        });
    }

    if (role === 'stage') {
        return json(buildStageProjection(bundle));
    }

    const playerToken = url.searchParams.get('playerToken') || '';
    return json(buildPlayerProjection(bundle, playerToken));
}

export async function onRequestPost(context) {
    const { kv } = getKv(context.env);
    if (!kv) {
        return json({
            ok: false,
            error: 'JEOPARDY_KV namespace is not bound yet in Cloudflare Pages.'
        }, 503);
    }

    let body = null;
    try {
        body = await context.request.json();
    } catch {
        return json({ ok: false, error: 'Invalid JSON request body.' }, 400);
    }

    const action = String(body?.action || '').toLowerCase();

    // 1. CREATE ROOM
    if (action === 'create') {
        let code = '';
        for (let attempt = 0; attempt < 6; attempt++) {
            const cand = randomStr(ROOM_ALPHABET, 5);
            const exists = await kv.get(`jeop:room:${cand}`);
            if (!exists) {
                code = cand;
                break;
            }
        }
        if (!code) code = randomStr(ROOM_ALPHABET, 6);

        const hostToken = randomStr(TOKEN_ALPHABET, 24);
        const state = body.state || {};
        const players = (Array.isArray(state.players) ? state.players : []).slice(0, 8).map((p, idx) => ({
            id: p.id || `p${idx + 1}`,
            name: String(p.name || `Player ${idx + 1}`).slice(0, 28),
            manualAdjustment: Number(p.manualAdjustment) || 0,
            joined: false,
            avatarColor: p.avatarColor || AVATAR_COLORS[idx % AVATAR_COLORS.length],
            liveScore: Number(p.liveScore ?? 0),
            liveRank: p.liveRank || 1,
            liveTied: Boolean(p.liveTied),
            liveCorrect: p.liveCorrect || 0,
            liveIncorrect: p.liveIncorrect || 0
        }));

        const room = {
            code,
            hostToken,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            title: String(state.episodeTitle || 'Jeopardy Party Game').slice(0, 96),
            notes: String(state.episodeNotes || '').slice(0, 280),
            activeRound: state.activeRound === 2 ? 2 : 1,
            categories: state.categories || { 1: [], 2: [] },
            rules: state.rules || {},
            players,
            clues: Array.isArray(state.clues) ? state.clues : [],
            finalJeopardy: state.finalJeopardy || { category: '', clueText: '', answer: '', entries: [] },
            activeClueId: null,
            buzzGen: 1,
            buzzerOpen: false,
            buzzerOpenedAt: null,
            lockedOutPlayerIds: [],
            stageShowAnswer: false,
            stageShowFinalAnswer: false,
            finalPhase: 'idle',
            finalCountdownEnd: null,
            finalRevealedPlayerIds: []
        };

        await kv.put(`jeop:room:${code}`, JSON.stringify(room), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, code, hostToken });
    }

    const code = cleanCode(body?.code || body?.room);
    if (!code) return json({ ok: false, error: 'Missing room code.' }, 400);

    const bundle = await loadReconciledRoom(kv, code);
    if (!bundle) {
        return json({ ok: false, error: 'Game room not found or expired.' }, 404);
    }
    const { room } = bundle;

    // 2. HOST SYNC FULL STATE
    if (action === 'sync') {
        if (!body.hostToken || body.hostToken !== room.hostToken) {
            return json({ ok: false, error: 'Invalid host token.' }, 403);
        }
        const incoming = body.state || {};
        room.updatedAt = Date.now();
        if (incoming.episodeTitle !== undefined) room.title = String(incoming.episodeTitle).slice(0, 96);
        if (incoming.episodeNotes !== undefined) room.notes = String(incoming.episodeNotes).slice(0, 280);
        if (incoming.activeRound !== undefined) room.activeRound = incoming.activeRound === 2 ? 2 : 1;
        if (incoming.categories) room.categories = incoming.categories;
        if (incoming.rules) room.rules = incoming.rules;
        if (Array.isArray(incoming.clues)) room.clues = incoming.clues;
        if (incoming.finalJeopardy) room.finalJeopardy = incoming.finalJeopardy;

        // Preserve player tokens & joined flags when syncing host player list
        if (Array.isArray(incoming.players)) {
            const existingById = new Map(room.players.map(p => [p.id, p]));
            room.players = incoming.players.slice(0, 8).map((p, idx) => {
                const prev = existingById.get(p.id);
                return {
                    id: p.id || `p${idx + 1}`,
                    name: String(p.name || `Player ${idx + 1}`).slice(0, 28),
                    manualAdjustment: Number(p.manualAdjustment) || 0,
                    joined: Boolean(prev?.joined || p.joined),
                    playerToken: prev?.playerToken || p.playerToken || null,
                    avatarColor: prev?.avatarColor || p.avatarColor || AVATAR_COLORS[idx % AVATAR_COLORS.length],
                    liveScore: Number(p.liveScore ?? 0),
                    liveRank: p.liveRank || 1,
                    liveTied: Boolean(p.liveTied),
                    liveCorrect: p.liveCorrect || 0,
                    liveIncorrect: p.liveIncorrect || 0
                };
            });
        }

        if (body.live) {
            const live = body.live;
            if (live.activeClueId !== undefined) room.activeClueId = live.activeClueId;
            if (live.buzzGen !== undefined) room.buzzGen = Number(live.buzzGen) || 1;
            if (live.buzzerOpen !== undefined) room.buzzerOpen = Boolean(live.buzzerOpen);
            if (live.buzzerOpenedAt !== undefined) room.buzzerOpenedAt = live.buzzerOpenedAt;
            if (Array.isArray(live.lockedOutPlayerIds)) room.lockedOutPlayerIds = live.lockedOutPlayerIds;
            if (live.stageShowAnswer !== undefined) room.stageShowAnswer = Boolean(live.stageShowAnswer);
            if (live.stageShowFinalAnswer !== undefined) room.stageShowFinalAnswer = Boolean(live.stageShowFinalAnswer);
            if (live.finalPhase !== undefined) room.finalPhase = live.finalPhase;
            if (live.finalCountdownEnd !== undefined) room.finalCountdownEnd = live.finalCountdownEnd;
            if (Array.isArray(live.finalRevealedPlayerIds)) room.finalRevealedPlayerIds = live.finalRevealedPlayerIds;
        }

        await kv.put(`jeop:room:${code}`, JSON.stringify(room), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, updatedAt: room.updatedAt });
    }

    // 3. PLAYER JOIN / CLAIM SEAT
    if (action === 'join') {
        const cleanName = String(body.name || '').trim().slice(0, 28);
        if (!cleanName) return json({ ok: false, error: 'Please enter your name to join.' }, 400);

        const requestedId = String(body.playerId || '').trim();
        let targetPlayer = null;

        if (requestedId) {
            targetPlayer = room.players.find(p => p.id === requestedId) || null;
        }
        if (!targetPlayer) {
            // Find first unclaimed slot
            targetPlayer = room.players.find(p => !p.joined) || null;
        }

        let targetId = targetPlayer ? targetPlayer.id : null;
        let avatarColor = body.avatarColor || null;

        if (!targetId) {
            if (room.players.length >= 8) {
                return json({ ok: false, error: 'This game room already has the maximum 8 players.' }, 409);
            }
            const nextNum = room.players.length + 1;
            targetId = `p${nextNum}`;
            avatarColor = avatarColor || AVATAR_COLORS[(nextNum - 1) % AVATAR_COLORS.length];
        } else {
            avatarColor = avatarColor || targetPlayer.avatarColor || AVATAR_COLORS[0];
        }

        const playerToken = randomStr(TOKEN_ALPHABET, 20);
        const joinRecord = {
            playerId: targetId,
            name: cleanName,
            playerToken,
            avatarColor,
            joinedAt: Date.now()
        };

        await kv.put(`jeop:join:${code}:${targetId}`, JSON.stringify(joinRecord), { expirationTtl: TTL_SECONDS });
        return json({
            ok: true,
            code,
            playerId: targetId,
            playerToken,
            playerName: cleanName,
            avatarColor
        });
    }

    // 4. PLAYER BUZZ IN
    if (action === 'buzz') {
        const playerToken = String(body.playerToken || '');
        const me = room.players.find(p => p.playerToken === playerToken);
        if (!me) return json({ ok: false, error: 'Player session not recognized.' }, 403);
        if (!room.activeClueId) return json({ ok: false, error: 'No active clue right now.' }, 409);
        if (!room.buzzerOpen) return json({ ok: false, error: 'Buzzers are locked while the host reads.' }, 409);
        if ((room.lockedOutPlayerIds || []).includes(me.id)) {
            return json({ ok: false, error: 'Already answered on this clue.' }, 409);
        }

        const gen = room.buzzGen || 1;
        const buzzKey = `jeop:buzz:${code}:${room.activeClueId}:${gen}:${me.id}`;
        const existing = await kv.get(buzzKey, { type: 'json' });
        const record = existing || {
            playerId: me.id,
            playerName: me.name,
            ts: Date.now()
        };

        if (!existing) {
            await kv.put(buzzKey, JSON.stringify(record), { expirationTtl: TTL_SECONDS });
        }

        // Compute immediate buzz rank
        const allBuzzes = await listJsonByPrefix(kv, `jeop:buzz:${code}:${room.activeClueId}:${gen}:`);
        if (!allBuzzes.some(b => b.playerId === me.id)) {
            allBuzzes.push(record);
        }
        allBuzzes.sort((a, b) => (a.ts || 0) - (b.ts || 0));
        const rank = allBuzzes.findIndex(b => b.playerId === me.id) + 1;
        const deltaMs = rank > 1 ? Math.max(0, record.ts - allBuzzes[0].ts) : 0;

        return json({ ok: true, rank, deltaMs, ts: record.ts });
    }

    // 5. PLAYER DAILY DOUBLE WAGER
    if (action === 'submit_dd_wager') {
        const playerToken = String(body.playerToken || '');
        const me = room.players.find(p => p.playerToken === playerToken);
        if (!me) return json({ ok: false, error: 'Player session not recognized.' }, 403);
        if (!room.activeClueId) return json({ ok: false, error: 'No active clue.' }, 409);

        const wager = Math.max(0, Math.round(Number(body.wager) || 0));
        const sub = {
            playerId: me.id,
            playerName: me.name,
            wager,
            ts: Date.now()
        };
        await kv.put(`jeop:dd:${code}:${room.activeClueId}:${me.id}`, JSON.stringify(sub), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, submission: sub });
    }

    // 6. PLAYER FINAL JEOPARDY WAGER & ANSWER
    if (action === 'submit_fj') {
        const playerToken = String(body.playerToken || '');
        const me = room.players.find(p => p.playerToken === playerToken);
        if (!me) return json({ ok: false, error: 'Player session not recognized.' }, 403);

        const wager = Math.max(0, Math.round(Number(body.wager) || 0));
        const answer = String(body.answer || '').trim().slice(0, 140);
        const sub = {
            playerId: me.id,
            playerName: me.name,
            wager,
            answer,
            ts: Date.now()
        };
        await kv.put(`jeop:fj:${code}:${me.id}`, JSON.stringify(sub), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, submission: sub });
    }

    return json({ ok: false, error: `Unknown action: ${action}` }, 400);
}
