/**
 * Cloudflare Pages Function: /api/red-handed-room
 *
 * Powers "Everyone on Their Own Device" (Live Multi-Device Room) mode for Red-Handed
 * using the existing `RED_HANDED_KV` namespace (24-hour auto-expiring rooms).
 *
 * Security & Zero-Spoiler Guarantees:
 *  - Every player gets a private random session token on create/join.
 *  - GET /api/red-handed-room?room=CODE&token=TOKEN returns ONLY what that specific
 *    player is legally allowed to see (their own turn, their own memory notebook,
 *    their own private dossier at Discovery — NEVER killerId or other players' turns).
 *  - Only after the group locks an accusation and unseals does `truth` appear.
 */

import {
    ACT1_SCENARIOS,
    INNOCENT_LATE_SCENARIOS,
    FATAL_CATALYST_SCENARIO,
    KILLER_RED_SCENARIOS
} from './_redHandedTemplates.js';

const TTL_SECONDS = 86400; // 24 hours
const ROOM_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const TOKEN_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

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

function createRng(seed) {
    let a = seed >>> 0;
    return function next() {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function nextRand(room) {
    room.rngCalls = (room.rngCalls || 0) + 1;
    return createRng(room.seed + room.rngCalls * 7919)();
}

function pickFrom(room, arr) {
    return arr[Math.floor(nextRand(room) * arr.length)];
}

function shuffleWith(rng, arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function fillTemplate(str, vars) {
    return String(str || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : `{${k}}`));
}

function getTimestampForTurn(room, turnNum) {
    const totalExpected = Math.max(room.totalTurnsTarget || 12, room.players.length * 2);
    const ratio = Math.min(0.99, turnNum / Math.max(1, totalExpected));
    const idx = Math.min(room.timeWindow.length - 1, Math.floor(ratio * room.timeWindow.length));
    return room.timeWindow[idx];
}

function pickDistinctRooms(room, currentRoom, avoidRoom = null) {
    const others = room.rooms.filter(r => r !== currentRoom && r !== avoidRoom);
    const pool = others.length >= 3 ? others : room.rooms.filter(r => r !== currentRoom);
    const shuffled = pool.slice().sort(() => nextRand(room) - 0.5);
    return {
        nextRoom: shuffled[0] || room.rooms[0],
        altRoom: shuffled[1] || room.rooms[1 % room.rooms.length],
        quietRoom: shuffled[2] || room.rooms[2 % room.rooms.length],
        socialRoom: room.rooms[0] === currentRoom ? (shuffled[0] || room.rooms[1]) : room.rooms[0]
    };
}

function shouldTriggerFatalCatalyst(room, player) {
    if (room.killerId) return false;
    if (room.turnNumber < room.catalystTurnThreshold) return false;
    const ranked = room.players.slice().sort((a, b) => (b.heat * 1.4 + b.victimProximity * 1.2) - (a.heat * 1.4 + a.victimProximity * 1.2));
    const topCutoff = Math.max(2, Math.ceil(room.players.length * 0.35));
    const topIds = new Set(ranked.slice(0, topCutoff).map(p => p.id));
    return topIds.has(player.id) || room.turnNumber >= room.catalystTurnThreshold + Math.min(3, room.players.length - 1);
}

function buildWitnessObservation(room, observer) {
    if (!Array.isArray(observer.seenEventTurns)) observer.seenEventTurns = [];
    const seenTurns = new Set(observer.seenEventTurns);
    const currentTs = getTimestampForTurn(room, room.turnNumber);

    const unconsumedPlant = room.plantedClues.find(pc => !pc.seenBy && pc.targetId !== observer.id);
    if (unconsumedPlant && room.killerId && observer.id !== room.killerId) {
        unconsumedPlant.seenBy = observer.id;
        return {
            type: 'planted-frame',
            subjectId: unconsumedPlant.targetId,
            subjectName: unconsumedPlant.targetName,
            room: unconsumedPlant.room,
            timestamp: unconsumedPlant.timestamp,
            text: `Around ${unconsumedPlant.timestamp}, while passing near the ${unconsumedPlant.room}, you notice ${unconsumedPlant.snippet}.`,
            shortFact: `Around ${unconsumedPlant.timestamp}, noticed ${unconsumedPlant.snippet} near the ${unconsumedPlant.room}.`
        };
    }

    if (room.killerId && observer.id !== room.killerId) {
        const killer = room.players.find(p => p.id === room.killerId);
        const alreadySawKiller = room.killerWitnessIds.includes(observer.id);
        const needMoreClues = room.killerWitnessIds.length < room.minKillerCluesTarget;
        const unseenKillerEvents = room.timeline.filter(
            e => e.playerId === room.killerId && e.witnessSnippet && !seenTurns.has(e.turnNumber) && (e.isFatal || e.isRedTurn || e.shadyTag)
        );
        if (!alreadySawKiller && unseenKillerEvents.length > 0 && (needMoreClues || nextRand(room) < 0.38)) {
            unseenKillerEvents.sort((a, b) => ((a.witnessCount || 0) - (b.witnessCount || 0)) || (b.turnNumber - a.turnNumber));
            const ev = unseenKillerEvents[0];
            ev.witnessCount = (ev.witnessCount || 0) + 1;
            observer.seenEventTurns.push(ev.turnNumber);
            room.killerWitnessIds.push(observer.id);
            return {
                type: 'killer-clue',
                subjectId: killer.id,
                subjectName: killer.name,
                room: ev.room,
                timestamp: ev.timestamp,
                text: `Before you move on, something catches your eye: around ${ev.timestamp}, you spotted ${killer.name} ${ev.witnessSnippet}.`,
                shortFact: `Around ${ev.timestamp}, spotted ${killer.name} ${ev.witnessSnippet}.`
            };
        }
    }

    const unseenCandidates = room.timeline.filter(
        e => e.playerId !== observer.id && e.witnessSnippet && !seenTurns.has(e.turnNumber)
    );
    if (unseenCandidates.length === 0) {
        return {
            type: 'quiet',
            subjectId: null,
            subjectName: null,
            room: observer.currentRoom,
            timestamp: currentTs,
            text: `Nothing new crosses your path near the ${observer.currentRoom} right now. The hallway stays quiet before your next move.`,
            shortFact: null
        };
    }

    const freshUnwitnessed = unseenCandidates.filter(e => (e.witnessCount || 0) === 0);
    const tierPool = freshUnwitnessed.length > 0 ? freshUnwitnessed : unseenCandidates;
    const shadyInTier = tierPool.filter(e => e.shadyTag && e.playerId !== room.killerId);
    const weightedPool = (shadyInTier.length > 0 && nextRand(room) < 0.6) ? shadyInTier : tierPool;
    const recentSlice = weightedPool.slice(-Math.min(5, weightedPool.length));
    const ev = pickFrom(room, recentSlice);

    ev.witnessCount = (ev.witnessCount || 0) + 1;
    observer.seenEventTurns.push(ev.turnNumber);

    return {
        type: ev.playerId === room.killerId ? 'killer-clue' : 'innocent-overlap',
        subjectId: ev.playerId,
        subjectName: ev.playerName,
        room: ev.room,
        timestamp: ev.timestamp,
        text: `As you cross the hallway around ${ev.timestamp}, you cross paths with ${ev.playerName} and clearly see them ${ev.witnessSnippet}.`,
        shortFact: `Around ${ev.timestamp}, saw ${ev.playerName} ${ev.witnessSnippet}.`
    };
}

function generateTurnForRoom(room) {
    const player = room.players[room.currentPlayerIndex];
    const timestamp = getTimestampForTurn(room, room.turnNumber);
    const ambient = pickFrom(room, room.ambientEvents);
    const prop = pickFrom(room, room.propsPool);
    const { nextRoom, altRoom, quietRoom, socialRoom } = pickDistinctRooms(room, player.currentRoom, room.crimeRoom);
    const quirkNote = player.detail ? `(${player.name}’s note: ${player.detail})` : '';

    if (shouldTriggerFatalCatalyst(room, player)) {
        const tpl = FATAL_CATALYST_SCENARIO[room.activeTone] || FATAL_CATALYST_SCENARIO.noir;
        const vars = {
            player: player.name,
            victim: `${room.victim.name} (${room.victim.role})`,
            crimeRoom: room.crimeRoom,
            weapon: room.weapon,
            motive: room.motive,
            chaoticTrigger: room.chaoticTrigger,
            ambient
        };
        room.activeTurn = {
            kind: 'fatal-catalyst',
            isRedUI: false,
            playerId: player.id,
            playerName: player.name,
            timestamp,
            room: room.crimeRoom,
            quirkNote,
            witnessObs: null,
            badgeText: room.activeTone === 'noir' ? 'PRIVATE CONFRONTATION' : 'SPLIT-SECOND CALL',
            prompt: fillTemplate(tpl.prompt, vars),
            choices: tpl.choices.map(c => ({
                key: c.key,
                label: fillTemplate(c.label, vars),
                tactic: c.tactic,
                destRoom: room.crimeRoom,
                publicAction: fillTemplate(c.publicAction, vars),
                witnessSnippet: fillTemplate(c.witnessSnippet, vars)
            }))
        };
        return room.activeTurn;
    }

    if (player.isKiller) {
        const unused = KILLER_RED_SCENARIOS.filter(s => !player.usedScenarioIds.includes(s.id));
        const tpl = unused.length > 0 ? pickFrom(room, unused) : pickFrom(room, KILLER_RED_SCENARIOS);
        player.usedScenarioIds.push(tpl.id);
        const others = room.players.filter(p => p.id !== player.id);
        const frameTarget = pickFrom(room, others);
        const vars = {
            player: player.name,
            victim: room.victim.name,
            room: player.currentRoom,
            crimeRoom: room.crimeRoom,
            weapon: room.weapon,
            nextRoom,
            altRoom,
            quietRoom,
            socialRoom,
            frameTarget: frameTarget.name,
            prop,
            ambient
        };
        room.activeTurn = {
            kind: 'killer-red',
            isRedUI: true,
            playerId: player.id,
            playerName: player.name,
            timestamp,
            room: player.currentRoom,
            quirkNote,
            witnessObs: null,
            badgeText: 'RED TURN · COVER YOUR TRACKS',
            frameTargetId: frameTarget.id,
            frameTargetName: frameTarget.name,
            prompt: fillTemplate(tpl.prompt, vars),
            choices: tpl.choices.map(c => {
                const destMap = { stay: player.currentRoom, nextRoom, altRoom, quietRoom, socialRoom, crimeRoom: room.crimeRoom };
                const destRoom = destMap[c.moveMode] || nextRoom;
                const cVars = { ...vars, destRoom };
                return {
                    key: c.key,
                    label: fillTemplate(c.label, cVars),
                    strategy: c.strategy,
                    destRoom,
                    outcome: fillTemplate(c.outcome, cVars),
                    publicAction: fillTemplate(c.publicAction, cVars),
                    coverReminder: fillTemplate(c.coverReminder, cVars),
                    witnessSnippet: fillTemplate(c.witnessSnippet, cVars),
                    plantedWitnessSnippet: c.plantedWitnessSnippet ? fillTemplate(c.plantedWitnessSnippet, cVars) : null
                };
            })
        };
        return room.activeTurn;
    }

    const pool = room.act === 1 ? ACT1_SCENARIOS : INNOCENT_LATE_SCENARIOS;
    const unused = pool.filter(s => !player.usedScenarioIds.includes(s.id));
    const tpl = unused.length > 0 ? pickFrom(room, unused) : pickFrom(room, pool);
    player.usedScenarioIds.push(tpl.id);
    const witnessObs = room.turnNumber >= 1 ? buildWitnessObservation(room, player) : null;
    const vars = {
        player: player.name,
        victim: room.victim.name,
        room: player.currentRoom,
        nextRoom,
        altRoom,
        quietRoom,
        socialRoom,
        prop,
        ambient
    };
    room.activeTurn = {
        kind: room.act === 1 ? 'act1' : 'innocent-late',
        isRedUI: false,
        playerId: player.id,
        playerName: player.name,
        timestamp,
        room: player.currentRoom,
        quirkNote,
        witnessObs,
        badgeText: room.act === 1 ? `ACT I · ${timestamp}` : `ACT ${room.act === 2 ? 'II' : 'III'} · ${timestamp}`,
        prompt: fillTemplate(tpl.prompt, vars),
        choices: tpl.choices.map(c => {
            const destMap = { stay: player.currentRoom, nextRoom, altRoom, quietRoom, socialRoom };
            const destRoom = destMap[c.moveMode] || nextRoom;
            const cVars = { ...vars, destRoom };
            return {
                key: c.key,
                label: fillTemplate(c.label, cVars),
                destRoom,
                heatDelta: c.heatDelta || 0,
                victimProximity: c.victimProximity || 0,
                takeProp: Boolean(c.takeProp),
                shadyTag: Boolean(c.shadyTag),
                propUsed: prop,
                outcome: fillTemplate(c.outcome, cVars),
                publicAction: fillTemplate(c.publicAction, cVars),
                witnessSnippet: fillTemplate(c.witnessSnippet, cVars)
            };
        })
    };
    return room.activeTurn;
}

function resolveRoomTurn(room, choiceKey) {
    const turn = room.activeTurn;
    if (!turn) return null;
    const player = room.players.find(p => p.id === turn.playerId);
    const choice = turn.choices.find(c => c.key === choiceKey) || turn.choices[0];
    player.turnsTaken += 1;

    if (turn.witnessObs && turn.witnessObs.shortFact) {
        player.witnessed.push({
            timestamp: turn.witnessObs.timestamp,
            subjectId: turn.witnessObs.subjectId,
            subjectName: turn.witnessObs.subjectName,
            room: turn.witnessObs.room,
            type: turn.witnessObs.type,
            shortFact: turn.witnessObs.shortFact
        });
    }

    let outcomeHeadline = 'Choice Logged';
    let outcomeBody = choice.outcome || '';
    let flippedRedNow = false;

    if (turn.kind === 'fatal-catalyst') {
        player.isKiller = true;
        player.currentRoom = room.crimeRoom;
        room.killerId = player.id;
        room.act = 3;
        room.murderTimestamp = turn.timestamp;
        room.murderTurnNumber = room.turnNumber + 1;
        flippedRedNow = true;
        const causeLine = room.activeTone === 'noir' ? room.victim.noirCause : room.victim.chaoticCause;
        outcomeHeadline = room.activeTone === 'noir'
            ? 'YOUR HANDS ARE RED, YOU KILLED THEM'
            : 'IT WENT HORRIBLY WRONG, YOU KILLED THEM';
        outcomeBody = `${room.victim.name} drops in the ${room.crimeRoom} (${causeLine}). Keep your face neutral. From now on, your turns on your own phone will glow CRIMSON so you can cover your tracks.`;
        player.publicSteps.push({ timestamp: turn.timestamp, room: room.crimeRoom, text: choice.publicAction });
        player.coverReminders.push(`You were in the ${room.crimeRoom} at ${turn.timestamp}. Never volunteer that you saw ${room.victim.name} there.`);
        room.timeline.push({
            turnNumber: room.turnNumber + 1,
            timestamp: turn.timestamp,
            playerId: player.id,
            playerName: player.name,
            room: room.crimeRoom,
            isFatal: true,
            isRedTurn: false,
            shadyTag: true,
            summary: `Fatal turning point in the ${room.crimeRoom}: ${player.name} chose "${choice.label}".`,
            witnessSnippet: choice.witnessSnippet,
            witnessCount: 0
        });
    } else if (turn.kind === 'killer-red') {
        player.currentRoom = choice.destRoom;
        outcomeHeadline = 'Cover-Up Executed · Keep a Poker Face';
        outcomeBody = choice.outcome;
        player.publicSteps.push({ timestamp: turn.timestamp, room: choice.destRoom, text: choice.publicAction });
        if (choice.coverReminder) player.coverReminders.push(`${turn.timestamp}: ${choice.coverReminder}`);
        if (choice.strategy === 'frame' && choice.plantedWitnessSnippet) {
            room.plantedClues.push({
                timestamp: turn.timestamp,
                targetId: turn.frameTargetId,
                targetName: turn.frameTargetName,
                room: choice.destRoom,
                snippet: choice.plantedWitnessSnippet,
                seenBy: null
            });
        }
        room.timeline.push({
            turnNumber: room.turnNumber + 1,
            timestamp: turn.timestamp,
            playerId: player.id,
            playerName: player.name,
            room: choice.destRoom,
            isFatal: false,
            isRedTurn: true,
            shadyTag: true,
            summary: `Red-Turn ${choice.strategy.toUpperCase()} by ${player.name}: ${choice.coverReminder || choice.label}`,
            witnessSnippet: choice.witnessSnippet,
            witnessCount: 0
        });
    } else {
        player.currentRoom = choice.destRoom;
        player.heat += choice.heatDelta || 0;
        player.victimProximity += choice.victimProximity || 0;
        outcomeHeadline = `Now in the ${choice.destRoom}`;
        outcomeBody = choice.outcome;
        player.publicSteps.push({ timestamp: turn.timestamp, room: choice.destRoom, text: choice.publicAction });
        room.timeline.push({
            turnNumber: room.turnNumber + 1,
            timestamp: turn.timestamp,
            playerId: player.id,
            playerName: player.name,
            room: choice.destRoom,
            isFatal: false,
            isRedTurn: false,
            shadyTag: choice.shadyTag,
            summary: `${player.name} ${choice.publicAction}.`,
            witnessSnippet: choice.witnessSnippet,
            witnessCount: 0
        });
    }

    player.lastOutcome = {
        turnNumber: room.turnNumber + 1,
        outcomeHeadline,
        outcomeBody,
        flippedRedNow
    };

    room.turnNumber += 1;
    room.currentPlayerIndex = (room.currentPlayerIndex + 1) % room.players.length;
    if (room.currentPlayerIndex === 0) room.roundNumber += 1;
    if (!room.killerId && room.turnNumber >= Math.max(2, room.catalystTurnThreshold - 1)) room.act = 2;

    if (room.turnNumber >= room.totalTurnsTarget) {
        finalizeRoomDiscovery(room);
    } else {
        generateTurnForRoom(room);
    }

    return player.lastOutcome;
}

function finalizeRoomDiscovery(room) {
    if (room.status === 'board' || room.status === 'revealed') return;
    if (!room.killerId) {
        const ranked = room.players.slice().sort((a, b) => (b.heat * 1.4 + b.victimProximity) - (a.heat * 1.4 + a.victimProximity));
        const killer = ranked[0];
        const ts = getTimestampForTurn(room, Math.max(1, room.turnNumber));
        killer.isKiller = true;
        killer.currentRoom = room.crimeRoom;
        room.killerId = killer.id;
        room.murderTimestamp = ts;
        room.murderTurnNumber = room.turnNumber + 1;
        killer.publicSteps.push({ timestamp: ts, room: room.crimeRoom, text: `passed near the ${room.crimeRoom} just before the alarm went up` });
        killer.coverReminders.push(`SURPRISE TWIST: Your path collided with ${room.victim.name} in the ${room.crimeRoom} at ${ts}. You are the killer, deflect suspicion!`);
        room.timeline.push({
            turnNumber: room.turnNumber + 1,
            timestamp: ts,
            playerId: killer.id,
            playerName: killer.name,
            room: room.crimeRoom,
            isFatal: true,
            isRedTurn: false,
            shadyTag: true,
            summary: `Fatal escalation in the ${room.crimeRoom} involving ${killer.name}.`,
            witnessSnippet: `slipping quickly out of the ${room.crimeRoom} looking flustered`,
            witnessCount: 0
        });
    }

    const killer = room.players.find(p => p.id === room.killerId);
    const killerEvents = room.timeline.filter(e => e.playerId === room.killerId && e.witnessSnippet);
    const fallbackEv = { turnNumber: 999, timestamp: room.murderTimestamp, room: room.crimeRoom, witnessSnippet: `hurrying out of the ${room.crimeRoom}`, witnessCount: 0 };
    const innocents = room.players.filter(p => p.id !== room.killerId && !room.killerWitnessIds.includes(p.id));
    while (room.killerWitnessIds.length < Math.min(2, room.players.length - 1) && innocents.length > 0) {
        const w = innocents.shift();
        if (!Array.isArray(w.seenEventTurns)) w.seenEventTurns = [];
        const unseenK = killerEvents.filter(e => !w.seenEventTurns.includes(e.turnNumber));
        unseenK.sort((a, b) => ((a.witnessCount || 0) - (b.witnessCount || 0)) || (b.turnNumber - a.turnNumber));
        const ev = unseenK[0] || killerEvents[killerEvents.length - 1] || fallbackEv;
        ev.witnessCount = (ev.witnessCount || 0) + 1;
        w.seenEventTurns.push(ev.turnNumber);
        room.killerWitnessIds.push(w.id);
        w.witnessed.push({
            timestamp: ev.timestamp,
            subjectId: killer.id,
            subjectName: killer.name,
            room: ev.room,
            type: 'killer-clue',
            shortFact: `Around ${ev.timestamp}, spotted ${killer.name} ${ev.witnessSnippet}.`
        });
    }

    for (const p of room.players) {
        if (p.publicSteps.length === 0) {
            p.publicSteps.push({ timestamp: room.timeWindow[0], room: p.startRoom, text: `mingled around the ${p.startRoom}` });
        }
    }

    room.activeTurn = null;
    room.status = 'board';
    room.endedAtMs = Date.now();
}

function buildSanitizedDossierForPlayer(room, player) {
    const first = player.publicSteps[0];
    const rest = player.publicSteps.slice(1);
    let paragraph = `${player.name} started the evening in the ${player.startRoom}, where around ${first.timestamp} they ${first.text}.`;
    if (rest.length > 0) {
        paragraph += ` Later on, ${rest.map(s => `around ${s.timestamp} they ${s.text}`).join('; ')}.`;
    }
    if (player.witnessed.length > 0) {
        paragraph += ` Along the way, ${player.name} distinctly recalled: ${player.witnessed.map(w => w.shortFact.replace(/\.$/, '')).join('; ')}.`;
    }

    const privateNotes = player.isKiller
        ? (player.coverReminders.length > 0 ? player.coverReminders : [`You are the killer (${room.crimeRoom} at ${room.murderTimestamp}). Stay calm and deflect suspicion.`])
        : [
            `Your timeline stayed clean. Key rooms visited: ${[...new Set([player.startRoom, ...player.publicSteps.map(s => s.room)])].join(' -> ')}.`,
            ...(player.witnessed.length > 0 ? player.witnessed.map(w => `Double-check: ${w.shortFact}`) : ['You saw nothing unusual directly, listen closely for alibi gaps!'])
        ];

    return {
        playerId: player.id,
        playerName: player.name,
        themeName: room.themeName,
        themeIcon: room.themeIcon,
        gameId: room.roomCode,
        paragraph,
        facts: [
            ...player.publicSteps.map(s => `${s.timestamp} · ${s.room} | ${player.name} ${s.text}.`),
            ...player.witnessed.map(w => `Witnessed (${w.timestamp}): ${w.shortFact}`)
        ],
        privateNotes,
        rosterNames: room.players.map(p => p.name)
    };
}

function sanitizeRoomView(room, token) {
    const isHost = Boolean(token && token === room.hostToken);
    const me = room.players.find(p => p.token === token) || null;
    const currentPlayer = room.players[room.currentPlayerIndex] || null;
    const isMyTurn = Boolean(room.status === 'playing' && me && room.activeTurn && room.activeTurn.playerId === me.id);

    // Strip choice secrets (only send key + label to active player)
    let myActiveTurn = null;
    if (isMyTurn && room.activeTurn) {
        myActiveTurn = {
            kind: room.activeTurn.kind,
            isRedUI: room.activeTurn.isRedUI,
            playerId: room.activeTurn.playerId,
            playerName: room.activeTurn.playerName,
            timestamp: room.activeTurn.timestamp,
            room: room.activeTurn.room,
            quirkNote: room.activeTurn.quirkNote,
            witnessObs: room.activeTurn.witnessObs,
            badgeText: room.activeTurn.badgeText,
            prompt: room.activeTurn.prompt,
            choices: room.activeTurn.choices.map(c => ({ key: c.key, label: c.label }))
        };
    }

    const causeText = room.activeTone === 'noir' ? room.victim.noirCause : room.victim.chaoticCause;
    const caseFile = (room.status === 'board' || room.status === 'revealed') ? {
        victimName: room.victim.name,
        victimRole: room.victim.role,
        crimeRoom: room.crimeRoom,
        estimatedTime: room.murderTimestamp || room.timeWindow[3],
        causeSummary: causeText,
        weaponFound: room.weapon
    } : null;

    let truth = null;
    if (room.status === 'revealed') {
        const killer = room.players.find(p => p.id === room.killerId);
        truth = {
            killerId: killer.id,
            killerName: killer.name,
            toneLabel: room.activeTone === 'noir' ? 'Opportunistic Noir Escalation' : 'Snowballing Chaotic Accident',
            catalystDetail: room.activeTone === 'noir' ? `Hidden Motive: ${room.motive}.` : `Fatal Chain Reaction: ${room.chaoticTrigger}.`,
            decisiveWitnesses: room.players
                .filter(p => p.id !== room.killerId && p.witnessed.some(w => w.subjectId === room.killerId))
                .map(p => ({ witnessName: p.name, clues: p.witnessed.filter(w => w.subjectId === room.killerId).map(w => w.shortFact) })),
            truthEvents: room.timeline
                .filter(e => e.playerId === room.killerId || e.isFatal || e.isRedTurn)
                .map(e => ({ turnNumber: e.turnNumber, timestamp: e.timestamp, room: e.room, isFatal: e.isFatal, isRedTurn: e.isRedTurn, summary: e.summary }))
        };
    }

    // Vote tally (anonymous counts + who voted)
    const voteCounts = {};
    Object.values(room.votes || {}).forEach(suspectId => {
        voteCounts[suspectId] = (voteCounts[suspectId] || 0) + 1;
    });

    return {
        roomCode: room.roomCode,
        status: room.status, // 'lobby' | 'playing' | 'board' | 'revealed'
        themeName: room.themeName,
        themeIcon: room.themeIcon,
        settingHook: room.settingHook,
        stealthRed: room.stealthRed,
        hostMode: room.hostMode,
        roundNumber: room.roundNumber,
        turnNumber: room.turnNumber,
        totalTurnsTarget: room.totalTurnsTarget,
        currentTurnPlayerName: currentPlayer ? currentPlayer.name : null,
        isHost,
        me: me ? {
            id: me.id,
            name: me.name,
            currentRoom: me.currentRoom,
            turnsTaken: me.turnsTaken,
            publicSteps: me.publicSteps,
            witnessed: me.witnessed,
            lastOutcome: me.lastOutcome || null,
            myVote: (room.votes || {})[me.id] || null
        } : null,
        roster: room.players.map(p => ({
            id: p.id,
            name: p.name,
            turnsTaken: p.turnsTaken,
            isCurrent: Boolean(room.status === 'playing' && currentPlayer && currentPlayer.id === p.id),
            hasVoted: Boolean((room.votes || {})[p.id])
        })),
        myActiveTurn,
        myDossier: (me && (room.status === 'board' || room.status === 'revealed')) ? buildSanitizedDossierForPlayer(room, me) : null,
        caseFile,
        voteCounts,
        totalVotes: Object.keys(room.votes || {}).length,
        accusedSuspectId: room.accusedSuspectId || null,
        truth,
        updatedAt: room.updatedAt
    };
}

export async function onRequestGet(context) {
    const kv = context.env?.RED_HANDED_KV;
    if (!kv) return json({ ok: false, error: 'RED_HANDED_KV namespace is not bound.' }, 503);

    const url = new URL(context.request.url);
    const roomCode = (url.searchParams.get('room') || '').trim().toUpperCase();
    const token = (url.searchParams.get('token') || '').trim();

    if (!/^[A-Z0-9]{4,8}$/.test(roomCode)) {
        return json({ ok: false, error: 'Invalid room code.' }, 400);
    }

    const raw = await kv.get(`rh:room:${roomCode}`);
    if (!raw) return json({ ok: false, error: 'Room expired or not found.' }, 404);
    const room = JSON.parse(raw);

    return json({ ok: true, view: sanitizeRoomView(room, token) });
}

export async function onRequestPost(context) {
    const kv = context.env?.RED_HANDED_KV;
    if (!kv) return json({ ok: false, error: 'RED_HANDED_KV namespace is not bound.' }, 503);

    let body;
    try { body = await context.request.json(); } catch { return json({ ok: false, error: 'Invalid JSON body.' }, 400); }

    const action = String(body?.action || '').trim();

    // 1. CREATE ROOM
    if (action === 'create') {
        const theme = body.theme;
        if (!theme || !Array.isArray(theme.rooms) || !Array.isArray(theme.victims)) {
            return json({ ok: false, error: 'Missing theme data.' }, 400);
        }
        const roomCode = randomStr(ROOM_ALPHABET, 5);
        const hostToken = randomStr(TOKEN_ALPHABET, 16);
        const seed = Date.now() ^ Math.floor(Math.random() * 1e9);
        const rng = createRng(seed);

        const customPlaces = Array.isArray(body.customPlaces) ? body.customPlaces.map(s => String(s).trim()).filter(Boolean).slice(0, 6) : [];
        const baseRooms = shuffleWith(rng, theme.rooms);
        const rooms = [...customPlaces, ...baseRooms].slice(0, Math.max(8, customPlaces.length + 6));
        const propsPool = shuffleWith(rng, theme.props || ['Keycard', 'Letter', 'Glass', 'Notebook']);
        const activeTone = body.murderTone === 'noir' ? 'noir' : (theme.defaultTone || 'noir');
        const hostMode = body.hostMode === 'gm' ? 'gm' : 'playing';

        const players = [];
        if (hostMode === 'playing') {
            const hostName = String(body.hostName || 'Host').trim().slice(0, 28) || 'Host';
            players.push({
                id: 'p1',
                token: hostToken,
                name: hostName,
                detail: String(body.hostDetail || '').trim().slice(0, 64),
                currentRoom: rooms[0],
                startRoom: rooms[0],
                heat: 0,
                victimProximity: 0,
                turnsTaken: 0,
                isKiller: false,
                publicSteps: [],
                witnessed: [],
                seenEventTurns: [],
                coverReminders: [],
                usedScenarioIds: [],
                lastOutcome: null
            });
        }

        const room = {
            roomCode,
            hostToken,
            seed,
            rngCalls: 0,
            status: 'lobby',
            createdAt: Date.now(),
            updatedAt: Date.now(),
            themeId: theme.id,
            themeName: theme.name,
            themeIcon: theme.icon || '🔎',
            settingHook: theme.settingHook || '',
            activeTone,
            hostMode,
            stealthRed: Boolean(body.stealthRed),
            durationMinutes: Math.max(10, Math.min(60, Number(body.durationMinutes) || 20)),
            rooms,
            propsPool,
            timeWindow: theme.timeWindow || ['7:15 PM', '7:45 PM', '8:15 PM', '8:45 PM', '9:15 PM', '9:45 PM'],
            ambientEvents: theme.ambientEvents || ['The lights flicker briefly down the hall'],
            victim: theme.victims[Math.floor(rng() * theme.victims.length)],
            motive: (theme.motives || ['a buried secret'])[Math.floor(rng() * (theme.motives || ['a buried secret']).length)],
            chaoticTrigger: (theme.chaoticTriggers || ['a clumsy cover-up'])[Math.floor(rng() * (theme.chaoticTriggers || ['a clumsy cover-up']).length)],
            weapon: propsPool[0],
            crimeRoom: rooms[Math.min(2, rooms.length - 1)],
            players,
            turnNumber: 0,
            currentPlayerIndex: 0,
            roundNumber: 1,
            totalTurnsTarget: 12,
            catalystTurnThreshold: 4,
            minKillerCluesTarget: 2,
            act: 1,
            killerId: null,
            murderTimestamp: null,
            murderTurnNumber: null,
            killerWitnessIds: [],
            timeline: [],
            plantedClues: [],
            activeTurn: null,
            votes: {},
            accusedSuspectId: null
        };

        await kv.put(`rh:room:${roomCode}`, JSON.stringify(room), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, roomCode, token: hostToken, view: sanitizeRoomView(room, hostToken) });
    }

    const roomCode = String(body.roomCode || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4,8}$/.test(roomCode)) return json({ ok: false, error: 'Invalid room code.' }, 400);
    const raw = await kv.get(`rh:room:${roomCode}`);
    if (!raw) return json({ ok: false, error: 'Room expired or not found.' }, 404);
    const room = JSON.parse(raw);

    // 2. JOIN ROOM
    if (action === 'join') {
        if (room.status !== 'lobby') return json({ ok: false, error: 'This mystery has already started.' }, 409);
        if (room.players.length >= 20) return json({ ok: false, error: 'Room is full (20 players max).' }, 409);
        const name = String(body.playerName || '').trim().slice(0, 28);
        if (!name) return json({ ok: false, error: 'Please enter your name.' }, 400);
        const playerToken = randomStr(TOKEN_ALPHABET, 16);
        const idx = room.players.length;
        const startRoom = room.rooms[idx % room.rooms.length];
        room.players.push({
            id: `p${idx + 1}`,
            token: playerToken,
            name,
            detail: String(body.playerDetail || '').trim().slice(0, 64),
            currentRoom: startRoom,
            startRoom,
            heat: 0,
            victimProximity: 0,
            turnsTaken: 0,
            isKiller: false,
            publicSteps: [],
            witnessed: [],
            seenEventTurns: [],
            coverReminders: [],
            usedScenarioIds: [],
            lastOutcome: null
        });
        room.updatedAt = Date.now();
        await kv.put(`rh:room:${roomCode}`, JSON.stringify(room), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, roomCode, token: playerToken, view: sanitizeRoomView(room, playerToken) });
    }

    const token = String(body.token || '').trim();

    // 3. HOST START GAME
    if (action === 'start') {
        if (token !== room.hostToken) return json({ ok: false, error: 'Only the host can start the room.' }, 403);
        if (room.players.length < 4) return json({ ok: false, error: 'Need at least 4 players joined before starting.' }, 400);
        if (room.status !== 'lobby') return json({ ok: true, view: sanitizeRoomView(room, token) });

        const rounds = Math.max(2, Math.min(4, room.players.length <= 6 ? 3 : 2));
        room.totalTurnsTarget = rounds * room.players.length;
        room.catalystTurnThreshold = Math.max(room.players.length, Math.floor(room.totalTurnsTarget * 0.42));
        room.minKillerCluesTarget = Math.min(Math.max(2, Math.round(room.players.length * 0.3)), 5);
        room.status = 'playing';
        generateTurnForRoom(room);
        room.updatedAt = Date.now();
        await kv.put(`rh:room:${roomCode}`, JSON.stringify(room), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, view: sanitizeRoomView(room, token) });
    }

    // 4. SUBMIT CHOICE ON YOUR OWN DEVICE
    if (action === 'pick') {
        if (room.status !== 'playing' || !room.activeTurn) return json({ ok: false, error: 'No active turn right now.' }, 409);
        const me = room.players.find(p => p.token === token);
        if (!me || me.id !== room.activeTurn.playerId) return json({ ok: false, error: 'It is not your turn.' }, 403);
        resolveRoomTurn(room, String(body.choiceKey || 'A'));
        room.updatedAt = Date.now();
        await kv.put(`rh:room:${roomCode}`, JSON.stringify(room), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, view: sanitizeRoomView(room, token) });
    }

    // 5. HOST TRIGGER DISCOVERY EARLY
    if (action === 'end-story') {
        if (token !== room.hostToken) return json({ ok: false, error: 'Only the host can trigger Discovery.' }, 403);
        finalizeRoomDiscovery(room);
        room.updatedAt = Date.now();
        await kv.put(`rh:room:${roomCode}`, JSON.stringify(room), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, view: sanitizeRoomView(room, token) });
    }

    // 6. CAST SUSPECT VOTE FROM OWN DEVICE
    if (action === 'vote') {
        if (room.status !== 'board') return json({ ok: false, error: 'Voting is only open on the Investigation Board.' }, 409);
        const me = room.players.find(p => p.token === token);
        if (!me) return json({ ok: false, error: 'Only joined players can vote.' }, 403);
        const suspectId = String(body.suspectId || '').trim();
        if (!room.players.some(p => p.id === suspectId)) return json({ ok: false, error: 'Invalid suspect.' }, 400);
        if (!room.votes) room.votes = {};
        room.votes[me.id] = suspectId;
        room.updatedAt = Date.now();
        await kv.put(`rh:room:${roomCode}`, JSON.stringify(room), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, view: sanitizeRoomView(room, token) });
    }

    // 7. HOST UNSEAL TRUTH ACROSS ALL DEVICES
    if (action === 'unseal') {
        if (token !== room.hostToken) return json({ ok: false, error: 'Only the host can unseal the truth.' }, 403);
        if (room.status !== 'board') return json({ ok: true, view: sanitizeRoomView(room, token) });
        const accusedId = String(body.suspectId || '').trim();
        // Default to top voted suspect if host didn't pass one explicitly
        let finalAccused = accusedId;
        if (!finalAccused && room.votes) {
            const tally = {};
            Object.values(room.votes).forEach(s => { tally[s] = (tally[s] || 0) + 1; });
            const sorted = Object.entries(tally).sort((a, b) => b[1] - a[1]);
            if (sorted[0]) finalAccused = sorted[0][0];
        }
        room.accusedSuspectId = finalAccused || room.players[0]?.id || null;
        room.status = 'revealed';
        room.updatedAt = Date.now();
        await kv.put(`rh:room:${roomCode}`, JSON.stringify(room), { expirationTtl: TTL_SECONDS });
        return json({ ok: true, view: sanitizeRoomView(room, token) });
    }

    return json({ ok: false, error: 'Unknown action.' }, 400);
}
