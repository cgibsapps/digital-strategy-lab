/**
 * Red-Handed, Procedural Emergent Mystery Engine
 *
 * Manages:
 *  - Seeded PRNG for tens of thousands of unique, reproducible runs
 *  - 4–20 player pacing across Act I (Setup), Act II (Fatal Catalyst), Act III (Cover-Up)
 *  - Shared Room & Event Timeline (zero continuity errors)
 *  - Emergent Killer activation based on player choices (nobody starts as the killer)
 *  - Live Cross-Player Witnessing with Guaranteed Clue Trail Floor (2–5 real killer clues + balanced innocent red herrings)
 *  - Safe early-end synthesis if the timer runs out or host triggers Discovery early
 */

import { THEMES } from '../data/themes.js';
import {
    ACT1_SCENARIOS,
    INNOCENT_LATE_SCENARIOS,
    FATAL_CATALYST_SCENARIO,
    KILLER_RED_SCENARIOS
} from '../data/scenarioTemplates.js';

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

function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
}

function shuffle(rng, arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function fillTemplate(str, vars) {
    return String(str || '').replace(/\{(\w+)\}/g, (_, key) => {
        return vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : `{${key}}`;
    });
}

export function getThemeById(themeId) {
    return THEMES.find(t => t.id === themeId) || THEMES[0];
}

export function estimateTurnPacing(playerCount, durationMinutes) {
    const secondsPerTurn = playerCount >= 14 ? 22 : (playerCount >= 9 ? 26 : 32);
    const totalTurnsEst = Math.max(playerCount * 2, Math.round((durationMinutes * 60) / secondsPerTurn));
    const roundsEst = Math.max(2, Math.min(6, Math.round(totalTurnsEst / playerCount)));
    return {
        secondsPerTurn,
        roundsEst,
        totalTurnsTarget: roundsEst * playerCount
    };
}

/**
 * Initialize a brand-new Red-Handed match state.
 */
export function createGameState(config) {
    const theme = getThemeById(config.themeId);
    const seed = config.seed || (Date.now() ^ hashString(`${theme.id}:${config.players.length}:${Math.random()}`));
    const rng = createRng(seed);

    // Splice optional custom places into the theme's room list (preserving 8+ rooms)
    const customPlaces = (config.customPlaces || [])
        .map(s => s.trim())
        .filter(Boolean)
        .slice(0, 6);

    const baseRooms = shuffle(rng, theme.rooms);
    const rooms = [...customPlaces, ...baseRooms].slice(0, Math.max(8, customPlaces.length + 6));

    // Resolve tone: 'theme-dependent' uses theme.defaultTone; 'noir' forces Opportunistic Noir
    const activeTone = config.murderTone === 'noir' ? 'noir' : theme.defaultTone;

    const victim = pick(rng, theme.victims);
    const motive = pick(rng, theme.motives);
    const chaoticTrigger = pick(rng, theme.chaoticTriggers);
    const propsPool = shuffle(rng, theme.props);
    const weapon = propsPool[0];
    const crimeRoom = rooms[Math.min(2, rooms.length - 1)];

    // Build player roster (4..20 players)
    const players = config.players.map((p, idx) => {
        const cleanName = (p.name || '').trim() || `Player ${idx + 1}`;
        const startRoom = rooms[idx % rooms.length];
        return {
            id: `p${idx + 1}`,
            index: idx,
            name: cleanName,
            detail: (p.detail || '').trim(),
            currentRoom: startRoom,
            startRoom,
            heat: 0,
            victimProximity: 0,
            propsHeld: [],
            turnsTaken: 0,
            isKiller: false,
            killerRevealedToSelf: false,
            framedCount: 0,
            // Public safe timeline events + witnessed sightings
            publicSteps: [],
            witnessed: [],
            seenEventTurns: [],
            // Private killer-only cover-up reminders
            coverReminders: [],
            usedScenarioIds: []
        };
    });

    const pacing = estimateTurnPacing(players.length, config.durationMinutes);
    // Midpoint turn index where Emergent Killer Catalyst fires:
    // Guarantees enough Act I turns so choices shape who becomes the killer,
    // AND guarantees at least 1 full round afterward for Red Turns + Witness Clues!
    const catalystTurnThreshold = players.length >= 12
        ? Math.max(Math.ceil(players.length * 0.7), 6)
        : Math.max(players.length, Math.floor(pacing.totalTurnsTarget * 0.42));

    const minKillerCluesTarget = Math.min(Math.max(2, Math.round(players.length * 0.3)), 5);

    return {
        gameId: `RH-${(seed % 899999 + 100000)}`,
        seed,
        rngCalls: 0,
        createdAt: Date.now(),
        themeId: theme.id,
        themeName: theme.name,
        themeIcon: theme.icon,
        themeCategory: theme.category,
        settingHook: theme.settingHook,
        activeTone, // 'noir' | 'chaotic'
        murderToneSetting: config.murderTone,
        playMode: config.playMode || 'one-phone', // 'one-phone' | 'offline' | 'multi-device' | 'solo-detective'
        hostMode: config.hostMode, // 'playing' | 'gm'
        hostPlayerIndex: config.hostMode === 'playing' ? (config.hostPlayerIndex || 0) : -1,
        stealthRed: Boolean(config.stealthRed),
        aiPolishEnabled: Boolean(config.aiPolishEnabled),
        durationMinutes: config.durationMinutes,
        groupNotes: (config.groupNotes || '').trim(),
        customPlaces,
        rooms,
        propsPool,
        timeWindow: theme.timeWindow,
        ambientEvents: theme.ambientEvents,
        victim,
        motive,
        chaoticTrigger,
        weapon,
        crimeRoom,
        players,
        // Dynamic live state
        turnNumber: 0,
        currentPlayerIndex: 0,
        roundNumber: 1,
        pacing,
        catalystTurnThreshold,
        minKillerCluesTarget,
        act: 1, // 1 = Setup, 2 = Fatal Catalyst / Rising Tension, 3 = Cover-Up & Framing
        killerId: null,
        murderTimestamp: null,
        murderTurnNumber: null,
        murderTactic: null,
        murderChoiceLabel: null,
        killerWitnessIds: [],
        redHerringWitnessIds: [],
        // Shared chronological event ledger (for witness injection + Endgame Truth Replay)
        timeline: [],
        // Active planted clues from killer framing moves
        plantedClues: [],
        // Current pending turn card
        activeTurn: null,
        status: 'playing', // 'playing' | 'dispatch' | 'board' | 'revealed'
        startedAtMs: Date.now(),
        endedAtMs: null
    };
}

function nextRand(state) {
    state.rngCalls += 1;
    const rng = createRng(state.seed + state.rngCalls * 7919);
    return rng();
}

function pickFrom(state, arr) {
    return arr[Math.floor(nextRand(state) * arr.length)];
}

function getTimestampForTurn(state, turnNum) {
    const totalExpected = Math.max(state.pacing.totalTurnsTarget, state.players.length * 2);
    const ratio = Math.min(0.99, turnNum / Math.max(1, totalExpected));
    const idx = Math.min(state.timeWindow.length - 1, Math.floor(ratio * state.timeWindow.length));
    return state.timeWindow[idx];
}

function pickDistinctRooms(state, currentRoom, avoidRoom = null) {
    const others = state.rooms.filter(r => r !== currentRoom && r !== avoidRoom);
    const pool = others.length >= 3 ? others : state.rooms.filter(r => r !== currentRoom);
    const shuffled = pool.slice().sort(() => nextRand(state) - 0.5);
    return {
        nextRoom: shuffled[0] || state.rooms[0],
        altRoom: shuffled[1] || state.rooms[1 % state.rooms.length],
        quietRoom: shuffled[2] || state.rooms[2 % state.rooms.length],
        socialRoom: state.rooms[0] === currentRoom ? (shuffled[0] || state.rooms[1]) : state.rooms[0]
    };
}

/**
 * Decide whether the current turn should trigger the Emergent Killer Fatal Catalyst.
 */
function shouldTriggerFatalCatalyst(state, player) {
    if (state.killerId) return false;
    if (state.turnNumber < state.catalystTurnThreshold) return false;

    // Evaluate top catalyst candidates among players who haven't just had 0 heat
    const ranked = state.players
        .slice()
        .sort((a, b) => (b.heat * 1.4 + b.victimProximity * 1.2) - (a.heat * 1.4 + a.victimProximity * 1.2));

    const topCutoff = Math.max(2, Math.ceil(state.players.length * 0.35));
    const topIds = new Set(ranked.slice(0, topCutoff).map(p => p.id));

    // If current player is in the top catalyst tier, trigger now!
    // Or if we are 3+ turns past threshold, trigger immediately so the killer always activates in time.
    if (topIds.has(player.id) || state.turnNumber >= state.catalystTurnThreshold + Math.min(3, state.players.length - 1)) {
        return true;
    }
    return false;
}

/**
 * Build a live cross-player witness observation for an innocent player's turn.
 * Enforces the Clue Trail Floor so 2–5 innocent players get real killer-linked evidence,
 * balanced by innocent red herrings and any killer-planted frame clues!
 */
function buildWitnessObservation(state, observer) {
    if (!Array.isArray(observer.seenEventTurns)) observer.seenEventTurns = [];
    const seenTurns = new Set(observer.seenEventTurns);
    const currentTs = getTimestampForTurn(state, state.turnNumber);

    // 1. If the killer recently planted a framing clue and nobody has witnessed it yet, inject it!
    const unconsumedPlant = state.plantedClues.find(pc => !pc.seenBy && pc.targetId !== observer.id);
    if (unconsumedPlant && state.killerId && observer.id !== state.killerId) {
        unconsumedPlant.seenBy = observer.id;
        return {
            type: 'planted-frame',
            eventTurn: null,
            subjectId: unconsumedPlant.targetId,
            subjectName: unconsumedPlant.targetName,
            room: unconsumedPlant.room,
            timestamp: unconsumedPlant.timestamp,
            text: `Around ${unconsumedPlant.timestamp}, while passing near the ${unconsumedPlant.room}, you notice ${unconsumedPlant.snippet}.`,
            shortFact: `Around ${unconsumedPlant.timestamp}, noticed ${unconsumedPlant.snippet} near the ${unconsumedPlant.room}.`
        };
    }

    // 2. After the murder, prioritize an UNSEEN killer trail clue (rotating across distinct killer events)
    if (state.killerId && observer.id !== state.killerId) {
        const killer = state.players.find(p => p.id === state.killerId);
        const alreadySawKiller = state.killerWitnessIds.includes(observer.id);
        const needMoreClues = state.killerWitnessIds.length < state.minKillerCluesTarget;
        const unseenKillerEvents = state.timeline.filter(
            e => e.playerId === state.killerId && e.witnessSnippet && !seenTurns.has(e.turnNumber) && (e.isFatal || e.isRedTurn || e.shadyTag)
        );

        if (!alreadySawKiller && unseenKillerEvents.length > 0 && (needMoreClues || nextRand(state) < 0.38)) {
            // Prefer least-witnessed killer event first, then most recent
            unseenKillerEvents.sort((a, b) => ((a.witnessCount || 0) - (b.witnessCount || 0)) || (b.turnNumber - a.turnNumber));
            const ev = unseenKillerEvents[0];
            ev.witnessCount = (ev.witnessCount || 0) + 1;
            observer.seenEventTurns.push(ev.turnNumber);
            state.killerWitnessIds.push(observer.id);
            return {
                type: 'killer-clue',
                eventTurn: ev.turnNumber,
                subjectId: killer.id,
                subjectName: killer.name,
                room: ev.room,
                timestamp: ev.timestamp,
                text: `Before you move on, something catches your eye: around ${ev.timestamp}, you spotted ${killer.name} ${ev.witnessSnippet}.`,
                shortFact: `Around ${ev.timestamp}, spotted ${killer.name} ${ev.witnessSnippet}.`
            };
        }
    }

    // 3. Pull an UNSEEN event by another player (never repeat an event this player already witnessed!)
    const unseenCandidates = state.timeline.filter(
        e => e.playerId !== observer.id && e.witnessSnippet && !seenTurns.has(e.turnNumber)
    );

    if (unseenCandidates.length === 0) {
        return {
            type: 'quiet',
            eventTurn: null,
            subjectId: null,
            subjectName: null,
            room: observer.currentRoom,
            timestamp: currentTs,
            text: `Nothing new crosses your path near the ${observer.currentRoom} right now. The hallway stays quiet before your next move.`,
            shortFact: null
        };
    }

    // Strongly prioritize fresh events that NOBODY has witnessed yet so players stop seeing duplicate sightings!
    const freshUnwitnessed = unseenCandidates.filter(e => (e.witnessCount || 0) === 0);
    const tierPool = freshUnwitnessed.length > 0 ? freshUnwitnessed : unseenCandidates;

    // Within the freshest tier, still keep a nice balance of shady red herrings and normal overlaps
    const shadyInTier = tierPool.filter(e => e.shadyTag && e.playerId !== state.killerId);
    const weightedPool = (shadyInTier.length > 0 && nextRand(state) < 0.6) ? shadyInTier : tierPool;
    const recentSlice = weightedPool.slice(-Math.min(5, weightedPool.length));
    const ev = pickFrom(state, recentSlice);

    ev.witnessCount = (ev.witnessCount || 0) + 1;
    observer.seenEventTurns.push(ev.turnNumber);

    if (ev.playerId !== state.killerId && !state.redHerringWitnessIds.includes(observer.id)) {
        state.redHerringWitnessIds.push(observer.id);
    }

    return {
        type: ev.playerId === state.killerId ? 'killer-clue' : 'innocent-overlap',
        eventTurn: ev.turnNumber,
        subjectId: ev.playerId,
        subjectName: ev.playerName,
        room: ev.room,
        timestamp: ev.timestamp,
        text: `As you cross the hallway around ${ev.timestamp}, you cross paths with ${ev.playerName} and clearly see them ${ev.witnessSnippet}.`,
        shortFact: `Around ${ev.timestamp}, saw ${ev.playerName} ${ev.witnessSnippet}.`
    };
}

/**
 * Generate the active turn card for the current player.
 */
export function generateCurrentTurn(state) {
    const player = state.players[state.currentPlayerIndex];
    const timestamp = getTimestampForTurn(state, state.turnNumber);
    const ambient = pickFrom(state, state.ambientEvents);
    const prop = pickFrom(state, state.propsPool);
    const { nextRoom, altRoom, quietRoom, socialRoom } = pickDistinctRooms(state, player.currentRoom, state.crimeRoom);

    const quirkNote = player.detail
        ? `(${player.name}’s note: ${player.detail})`
        : '';

    // CASE 1: Emergent Killer's Fatal Catalyst Turn!
    if (shouldTriggerFatalCatalyst(state, player)) {
        const tpl = FATAL_CATALYST_SCENARIO[state.activeTone] || FATAL_CATALYST_SCENARIO.noir;
        const vars = {
            player: player.name,
            victim: `${state.victim.name} (${state.victim.role})`,
            crimeRoom: state.crimeRoom,
            weapon: state.weapon,
            motive: state.motive,
            chaoticTrigger: state.chaoticTrigger,
            ambient
        };

        const turn = {
            kind: 'fatal-catalyst',
            isRedUI: false, // Turns crimson RIGHT AFTER they make this fateful choice!
            playerId: player.id,
            playerName: player.name,
            timestamp,
            room: state.crimeRoom,
            quirkNote,
            witnessObs: null,
            badgeText: state.activeTone === 'noir' ? 'PRIVATE CONFRONTATION' : 'SPLIT-SECOND CALL',
            prompt: fillTemplate(tpl.prompt, vars),
            choices: tpl.choices.map(c => ({
                key: c.key,
                label: fillTemplate(c.label, vars),
                tactic: c.tactic,
                destRoom: state.crimeRoom,
                publicAction: fillTemplate(c.publicAction, vars),
                witnessSnippet: fillTemplate(c.witnessSnippet, vars)
            }))
        };
        state.activeTurn = turn;
        return turn;
    }

    // CASE 2: Awakened Killer "RED TURN" (Cover-Up & Framing!)
    if (player.isKiller) {
        const unused = KILLER_RED_SCENARIOS.filter(s => !player.usedScenarioIds.includes(s.id));
        const tpl = unused.length > 0 ? pickFrom(state, unused) : pickFrom(state, KILLER_RED_SCENARIOS);
        player.usedScenarioIds.push(tpl.id);

        const innocents = state.players.filter(p => p.id !== player.id);
        const frameTarget = pickFrom(state, innocents);
        const otherInnocents = innocents.filter(p => p.id !== frameTarget.id);
        const alibiTarget = otherInnocents.length > 0 ? pickFrom(state, otherInnocents) : frameTarget;

        const vars = {
            player: player.name,
            victim: state.victim.name,
            crimeRoom: state.crimeRoom,
            weapon: state.weapon,
            prop,
            room: player.currentRoom,
            nextRoom,
            altRoom,
            quietRoom,
            socialRoom,
            targetRoom: frameTarget.currentRoom,
            frameTarget: frameTarget.name,
            alibiTarget: alibiTarget.name,
            ambient
        };

        const turn = {
            kind: 'killer-red',
            isRedUI: true,
            playerId: player.id,
            playerName: player.name,
            timestamp,
            room: player.currentRoom,
            quirkNote,
            witnessObs: null,
            badgeText: 'RED TURN · COVER YOUR TRACKS',
            prompt: fillTemplate(tpl.prompt, vars),
            frameTargetId: frameTarget.id,
            frameTargetName: frameTarget.name,
            alibiTargetName: alibiTarget.name,
            choices: tpl.choices.map(c => {
                const destMap = {
                    quietRoom,
                    targetRoom: frameTarget.currentRoom,
                    socialRoom,
                    altRoom,
                    crimeRoom: state.crimeRoom,
                    stay: player.currentRoom
                };
                const destRoom = destMap[c.moveMode] || altRoom;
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
        state.activeTurn = turn;
        return turn;
    }

    // CASE 3: Act I or Innocent Late Turn (with Live Cross-Player Witness Injection!)
    const pool = state.act === 1 ? ACT1_SCENARIOS : INNOCENT_LATE_SCENARIOS;
    const unused = pool.filter(s => !player.usedScenarioIds.includes(s.id));
    const tpl = unused.length > 0 ? pickFrom(state, unused) : pickFrom(state, pool);
    player.usedScenarioIds.push(tpl.id);

    const witnessObs = state.turnNumber >= 1 ? buildWitnessObservation(state, player) : null;

    const vars = {
        player: player.name,
        victim: state.victim.name,
        room: player.currentRoom,
        nextRoom,
        altRoom,
        quietRoom,
        socialRoom,
        prop,
        ambient
    };

    const turn = {
        kind: state.act === 1 ? 'act1' : 'innocent-late',
        isRedUI: false,
        playerId: player.id,
        playerName: player.name,
        timestamp,
        room: player.currentRoom,
        quirkNote,
        witnessObs,
        badgeText: state.act === 1 ? `ACT I · ${timestamp}` : `ACT ${state.act === 2 ? 'II' : 'III'} · ${timestamp}`,
        prompt: fillTemplate(tpl.prompt, vars),
        choices: tpl.choices.map(c => {
            const destMap = {
                stay: player.currentRoom,
                nextRoom,
                altRoom,
                quietRoom,
                socialRoom
            };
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

    state.activeTurn = turn;
    return turn;
}

/**
 * Commit the current player's A/B/C/D choice, update the shared timeline,
 * and return the immediate outcome beat before passing the device.
 */
export function resolveCurrentTurn(state, choiceKey) {
    const turn = state.activeTurn;
    if (!turn) throw new Error('No active turn to resolve.');
    const player = state.players.find(p => p.id === turn.playerId);
    const choice = turn.choices.find(c => c.key === choiceKey) || turn.choices[0];

    player.turnsTaken += 1;

    // Record any real witness observation from this turn onto the player's dossier memory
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
        // LOCK THE EMERGENT KILLER!
        player.isKiller = true;
        player.killerRevealedToSelf = true;
        player.currentRoom = state.crimeRoom;
        state.killerId = player.id;
        state.act = 3;
        state.murderTimestamp = turn.timestamp;
        state.murderTurnNumber = state.turnNumber + 1;
        state.murderTactic = choice.tactic;
        state.murderChoiceLabel = choice.label;
        flippedRedNow = true;

        const causeLine = state.activeTone === 'noir'
            ? state.victim.noirCause
            : state.victim.chaoticCause;

        outcomeHeadline = state.activeTone === 'noir'
            ? 'YOUR HANDS ARE RED, YOU KILLED THEM'
            : 'IT WENT HORRIBLY WRONG, YOU KILLED THEM';

        outcomeBody = state.activeTone === 'noir'
            ? `${state.victim.name} drops silently in the ${state.crimeRoom} (${causeLine}). Keep your face completely neutral when you hand the device over. From now on, your turns will turn CRIMSON so you can cover your tracks and frame someone else.`
            : `What started as a split-second move snowballed catastrophically, ${state.victim.name} is unresponsive in the ${state.crimeRoom} (${causeLine}). Do NOT react out loud! From now on, your turns will turn CRIMSON so you can cover your tracks and shift the blame.`;

        player.publicSteps.push({
            timestamp: turn.timestamp,
            room: state.crimeRoom,
            text: choice.publicAction
        });
        player.coverReminders.push(
            `You were in the ${state.crimeRoom} at ${turn.timestamp} (${state.activeTone === 'noir' ? 'motive: ' + state.motive : 'mishap: ' + state.chaoticTrigger}). Never volunteer that you saw ${state.victim.name} there.`
        );

        state.timeline.push({
            turnNumber: state.turnNumber + 1,
            timestamp: turn.timestamp,
            playerId: player.id,
            playerName: player.name,
            room: state.crimeRoom,
            isFatal: true,
            isRedTurn: false,
            shadyTag: true,
            summary: `Fatal turning point in the ${state.crimeRoom}: ${player.name} chose "${choice.label}".`,
            witnessSnippet: choice.witnessSnippet,
            witnessCount: 0
        });
    } else if (turn.kind === 'killer-red') {
        player.currentRoom = choice.destRoom;
        outcomeHeadline = 'Cover-Up Executed · Keep a Poker Face';
        outcomeBody = choice.outcome;

        player.publicSteps.push({
            timestamp: turn.timestamp,
            room: choice.destRoom,
            text: choice.publicAction
        });
        if (choice.coverReminder) {
            player.coverReminders.push(`${turn.timestamp}: ${choice.coverReminder}`);
        }

        if (choice.strategy === 'frame' && choice.plantedWitnessSnippet) {
            const target = state.players.find(p => p.id === turn.frameTargetId);
            if (target) target.framedCount += 1;
            state.plantedClues.push({
                timestamp: turn.timestamp,
                targetId: turn.frameTargetId,
                targetName: turn.frameTargetName,
                room: choice.destRoom,
                snippet: choice.plantedWitnessSnippet,
                seenBy: null
            });
        }

        state.timeline.push({
            turnNumber: state.turnNumber + 1,
            timestamp: turn.timestamp,
            playerId: player.id,
            playerName: player.name,
            room: choice.destRoom,
            isFatal: false,
            isRedTurn: true,
            strategy: choice.strategy,
            frameTargetName: choice.strategy === 'frame' ? turn.frameTargetName : null,
            shadyTag: true,
            summary: `Red-Turn ${choice.strategy.toUpperCase()} by ${player.name}: ${choice.coverReminder || choice.label}`,
            witnessSnippet: choice.witnessSnippet,
            witnessCount: 0
        });
    } else {
        player.currentRoom = choice.destRoom;
        player.heat += choice.heatDelta || 0;
        player.victimProximity += choice.victimProximity || 0;
        if (choice.takeProp && choice.propUsed && !player.propsHeld.includes(choice.propUsed)) {
            player.propsHeld.push(choice.propUsed);
        }

        outcomeHeadline = `Now in the ${choice.destRoom}`;
        outcomeBody = choice.outcome;

        player.publicSteps.push({
            timestamp: turn.timestamp,
            room: choice.destRoom,
            text: choice.publicAction
        });

        state.timeline.push({
            turnNumber: state.turnNumber + 1,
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

    // Advance turn pointer
    state.turnNumber += 1;
    state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    if (state.currentPlayerIndex === 0) {
        state.roundNumber += 1;
    }
    if (!state.killerId && state.turnNumber >= Math.max(2, state.catalystTurnThreshold - 1)) {
        state.act = 2;
    }

    state.activeTurn = null;

    return {
        player,
        choice,
        outcomeHeadline,
        outcomeBody,
        flippedRedNow,
        nextPlayer: state.players[state.currentPlayerIndex]
    };
}

/**
 * Finalize the game when the timer expires or Discovery is triggered early.
 * Guarantees a solvable mystery with at least 2 genuine killer witnesses even if ended early.
 */
export function finalizeDiscovery(state) {
    if (state.status === 'dispatch' || state.status === 'board' || state.status === 'revealed') {
        return state;
    }

    state.endedAtMs = Date.now();

    // Safety net: if ended very early before the Fatal Catalyst played naturally,
    // bind the highest-catalyst player cleanly to the crime room so the mystery is still 100% playable.
    if (!state.killerId) {
        const ranked = state.players
            .slice()
            .sort((a, b) => (b.heat * 1.4 + b.victimProximity) - (a.heat * 1.4 + a.victimProximity));
        const killer = ranked[0];
        const ts = getTimestampForTurn(state, Math.max(1, state.turnNumber));

        killer.isKiller = true;
        killer.killerRevealedToSelf = false;
        killer.currentRoom = state.crimeRoom;
        state.killerId = killer.id;
        state.murderTimestamp = ts;
        state.murderTurnNumber = state.turnNumber + 1;
        state.murderTactic = 'offscreen-escalation';
        state.murderChoiceLabel = `Crossed paths alone with ${state.victim.name} inside the ${state.crimeRoom}`;

        killer.publicSteps.push({
            timestamp: ts,
            room: state.crimeRoom,
            text: `passed silently through the ${state.crimeRoom} just before the alarm went up`
        });
        killer.coverReminders.push(
            `SURPRISE TWIST: Your earlier choices collided with ${state.victim.name} in the ${state.crimeRoom} at ${ts}. You are the killer, improvise an alibi and deflect suspicion!`
        );

        state.timeline.push({
            turnNumber: state.turnNumber + 1,
            timestamp: ts,
            playerId: killer.id,
            playerName: killer.name,
            room: state.crimeRoom,
            isFatal: true,
            isRedTurn: false,
            shadyTag: true,
            summary: `Fatal escalation in the ${state.crimeRoom} involving ${killer.name} (${state.activeTone === 'noir' ? state.victim.noirCause : state.victim.chaoticCause}).`,
            witnessSnippet: `slipping quickly out of the ${state.crimeRoom} looking unusually flustered`
        });
    }

    // Guarantee Clue Trail Floor: at least 2 innocent players carry a concrete witness link to the killer
    const killer = state.players.find(p => p.id === state.killerId);
    const killerEventsAll = state.timeline.filter(e => e.playerId === state.killerId && e.witnessSnippet);
    const fallbackKillerEvent = {
        turnNumber: state.murderTurnNumber || 999,
        timestamp: state.murderTimestamp,
        room: state.crimeRoom,
        witnessSnippet: `hurrying out of the ${state.crimeRoom}`,
        witnessCount: 0
    };

    const innocentsWithoutKillerClue = state.players.filter(
        p => p.id !== state.killerId && !state.killerWitnessIds.includes(p.id)
    );

    while (state.killerWitnessIds.length < Math.min(2, state.players.length - 1) && innocentsWithoutKillerClue.length > 0) {
        const w = innocentsWithoutKillerClue.shift();
        if (!Array.isArray(w.seenEventTurns)) w.seenEventTurns = [];
        const unseenK = killerEventsAll.filter(e => !w.seenEventTurns.includes(e.turnNumber));
        unseenK.sort((a, b) => ((a.witnessCount || 0) - (b.witnessCount || 0)) || (b.turnNumber - a.turnNumber));
        const ev = unseenK[0] || killerEventsAll[killerEventsAll.length - 1] || fallbackKillerEvent;
        ev.witnessCount = (ev.witnessCount || 0) + 1;
        if (ev.turnNumber) w.seenEventTurns.push(ev.turnNumber);
        state.killerWitnessIds.push(w.id);
        w.witnessed.push({
            timestamp: ev.timestamp,
            subjectId: killer.id,
            subjectName: killer.name,
            room: ev.room,
            type: 'killer-clue',
            shortFact: `Around ${ev.timestamp}, spotted ${killer.name} ${ev.witnessSnippet}.`
        });
    }

    // Also flush any unseen planted framing clue onto one innocent observer so Killer framing choices always pay off!
    for (const pc of state.plantedClues) {
        if (pc.seenBy) continue;
        const obs = state.players.find(p => p.id !== state.killerId && p.id !== pc.targetId);
        if (obs) {
            pc.seenBy = obs.id;
            obs.witnessed.push({
                timestamp: pc.timestamp,
                subjectId: pc.targetId,
                subjectName: pc.targetName,
                room: pc.room,
                type: 'planted-frame',
                shortFact: `Around ${pc.timestamp}, noticed ${pc.snippet} near the ${pc.room}.`
            });
        }
    }

    // Ensure every player has at least one room step for a full dossier paragraph
    for (const p of state.players) {
        if (p.publicSteps.length === 0) {
            p.publicSteps.push({
                timestamp: state.timeWindow[0],
                room: p.startRoom,
                text: `spent the opening stretch mingling around the ${p.startRoom}`
            });
        }
    }

    state.status = 'dispatch';
    return state;
}

/**
 * Compile the public Case File & hidden Truth Replay for the Endgame Board.
 */
export function buildBoardPayload(state) {
    const killer = state.players.find(p => p.id === state.killerId);
    const causeText = state.activeTone === 'noir'
        ? state.victim.noirCause
        : state.victim.chaoticCause;

    const decisiveWitnesses = state.players
        .filter(p => p.id !== state.killerId && p.witnessed.some(w => w.subjectId === state.killerId))
        .map(p => ({
            witnessName: p.name,
            clues: p.witnessed.filter(w => w.subjectId === state.killerId).map(w => w.shortFact)
        }));

    const truthEvents = state.timeline
        .filter(e => e.playerId === state.killerId || e.isFatal || e.isRedTurn)
        .map(e => ({
            turnNumber: e.turnNumber,
            timestamp: e.timestamp,
            room: e.room,
            isFatal: e.isFatal,
            isRedTurn: e.isRedTurn,
            summary: e.summary
        }));

    return {
        gameId: state.gameId,
        themeName: state.themeName,
        themeIcon: state.themeIcon,
        activeTone: state.activeTone,
        caseFile: {
            victimName: state.victim.name,
            victimRole: state.victim.role,
            victimQuirk: state.victim.quirk,
            crimeRoom: state.crimeRoom,
            estimatedTime: state.murderTimestamp || state.timeWindow[3],
            causeSummary: causeText,
            weaponFound: state.weapon
        },
        roster: state.players.map(p => ({ id: p.id, name: p.name })),
        truth: {
            killerId: killer.id,
            killerName: killer.name,
            toneLabel: state.activeTone === 'noir' ? 'Opportunistic Noir Escalation' : 'Snowballing Chaotic Accident',
            catalystDetail: state.activeTone === 'noir'
                ? `Hidden Motive: ${state.motive}.`
                : `Fatal Chain Reaction: ${state.chaoticTrigger}.`,
            decisiveWitnesses,
            truthEvents
        }
    };
}


/* ============================================================================
   SOLO PLAYER DETECTIVE ENGINE (You vs. 4 Computer Suspects)
   Auto-plays 4 computer suspects through a full emergent mystery, then builds
   verifiable Sworn Statements (with the Killer always lying + 0 or 1 nervous
   innocent liar) alongside Physical Evidence & Cross-Checked Sightings.
   ============================================================================ */

const SOLO_SUSPECT_POOL = [
    { name: 'Nadia Okafor', role: 'Archivist' },
    { name: 'Devon Brooks', role: 'Event Planner' },
    { name: 'Tessa Morales', role: 'Sound Engineer' },
    { name: 'Eli Park', role: 'Operations Lead' },
    { name: 'Simone Carter', role: 'Art Curator' },
    { name: 'Grant Alvarez', role: 'Finance Auditor' },
    { name: 'Kenji Sato', role: 'Systems Architect' },
    { name: 'Hannah Reed', role: 'Press Liaison' },
    { name: 'Caleb Porter', role: 'Logistics Chief' },
    { name: 'Naomi Cho', role: 'Design Director' },
    { name: 'Owen Diaz', role: 'Field Producer' },
    { name: 'Claire Bennett', role: 'Policy Analyst' }
];

export function generateSoloDetectiveCase(config = {}) {
    const theme = getThemeById(config.themeId);
    const seed = config.seed || (Date.now() ^ hashString(`solo:${theme.id}:${Math.random()}`));
    const rng = createRng(seed);

    const chosenCast = shuffle(rng, SOLO_SUSPECT_POOL).slice(0, 4);
    const customPlayers = chosenCast.map((c, idx) => {
        const provided = (config.players && config.players[idx]?.name || '').trim();
        return {
            name: provided || c.name,
            detail: c.role
        };
    });

    const state = createGameState({
        themeId: theme.id,
        players: customPlayers,
        durationMinutes: 15,
        murderTone: config.murderTone || 'theme-dependent',
        hostMode: 'gm',
        hostPlayerIndex: -1,
        playMode: 'solo-detective',
        stealthRed: false,
        aiPolishEnabled: false,
        customPlaces: config.customPlaces || [],
        groupNotes: config.groupNotes || ''
    });

    // Guarantee midpoint murder on Round 2 (turn index 4..6) across 12 total turns (3 full rounds)
    state.catalystTurnThreshold = 4 + Math.floor(nextRand(state) * 2);
    const totalTurns = 12;

    for (let t = 0; t < totalTurns; t++) {
        const turn = generateCurrentTurn(state);
        // Computer players pick realistically across choices
        const picked = pickFrom(state, turn.choices);
        resolveCurrentTurn(state, picked.key);
    }

    finalizeDiscovery(state);
    const board = buildBoardPayload(state);
    const killer = state.players.find(p => p.id === state.killerId);
    const murderTs = state.murderTimestamp || state.timeWindow[3];

    // Pick 0 or 1 nervous innocent liar (~65% chance of 1 nervous innocent liar so "lying" != automatic killer!)
    const innocents = state.players.filter(p => p.id !== state.killerId);
    const nervousInnocent = nextRand(state) < 0.68 ? pickFrom(state, innocents) : null;

    const evidenceLog = [];
    let evIdx = 1;
    const addEvidence = (category, timestamp, text, linkedSuspectIds = []) => {
        evidenceLog.push({
            id: `EV-${String(evIdx++).padStart(2, '0')}`,
            category,
            timestamp,
            text,
            linkedSuspectIds
        });
    };

    // Forensics anchor
    addEvidence(
        'Scene Forensics',
        murderTs,
        `${state.victim.name} was found in the ${state.crimeRoom} around ${murderTs}. Investigators recovered the ${state.weapon} at the scene (${state.activeTone === 'noir' ? state.victim.noirCause : state.victim.chaoticCause}).`,
        []
    );

    const suspects = state.players.map((p, idx) => {
        const role = chosenCast[idx]?.role || 'Guest';
        const steps = p.publicSteps;
        const firstStep = steps[0] || { timestamp: state.timeWindow[0], room: p.startRoom, text: `arrived in the ${p.startRoom}` };
        const murderStep = steps.find(s => s.timestamp === murderTs) || steps[Math.min(1, steps.length - 1)] || firstStep;
        const lastStep = steps[steps.length - 1] || murderStep;
        const otherRooms = state.rooms.filter(r => r !== state.crimeRoom && r !== murderStep.room && r !== firstStep.room);
        const fakeAlibiRoom = otherRooms[0] || state.rooms[0];

        let truthStatus = 'truth';
        let statement = '';
        let claimedAlibi = '';
        let actualTruth = '';
        let contradictionNote = '';

        if (p.isKiller) {
            truthStatus = 'lie';
            claimedAlibi = `Claims they stayed in the ${fakeAlibiRoom} around ${murderTs} and never went near the ${state.crimeRoom}.`;
            statement = `I started in the ${p.startRoom}, and around ${murderTs} I was nowhere near the ${state.crimeRoom}. I stayed over in the ${fakeAlibiRoom} the entire time and only heard the commotion afterward when I walked into the ${lastStep.room}.`;
            actualTruth = `Actually confronted ${state.victim.name} inside the ${state.crimeRoom} around ${murderTs} (${state.activeTone === 'noir' ? state.motive : state.chaoticTrigger}).`;
            contradictionNote = `Multiple verified records place ${p.name} right at the ${state.crimeRoom} around ${murderTs}, directly contradicting their ${fakeAlibiRoom} alibi.`;

            // Guarantee 2 clear verifiable contradictions for the killer in the evidence log
            const killerWitnesses = state.players.filter(w => w.id !== p.id && w.witnessed.some(obs => obs.subjectId === p.id));
            if (killerWitnesses.length > 0) {
                killerWitnesses.slice(0, 2).forEach(w => {
                    const obs = w.witnessed.find(o => o.subjectId === p.id);
                    addEvidence(
                        'Witness Sighting',
                        obs.timestamp,
                        `${w.name} reported: "${obs.shortFact}"`,
                        [p.id, w.id]
                    );
                });
            }
            addEvidence(
                'Access & Room Log',
                murderTs,
                `Door sensor / corridor log recorded ${p.name} exiting the ${state.crimeRoom} right around ${murderTs} (zero activity from ${p.name} in the ${fakeAlibiRoom}).`,
                [p.id]
            );
        } else if (nervousInnocent && p.id === nervousInnocent.id) {
            truthStatus = 'lie';
            const fakeEarlyRoom = otherRooms[1] || otherRooms[0] || state.rooms[1 % state.rooms.length];
            const safeMurderRoom = murderStep.room === state.crimeRoom ? (otherRooms[0] || p.startRoom) : murderStep.room;
            claimedAlibi = `Claims they never entered the ${firstStep.room} at ${firstStep.timestamp} (and was in the ${safeMurderRoom} at ${murderTs}).`;
            statement = `Look, I was in the ${safeMurderRoom} around ${murderTs}, so I had nothing to do with ${state.victim.name}. Earlier around ${firstStep.timestamp}, I was just grabbing air in the ${fakeEarlyRoom}. I definitely never stepped into the ${firstStep.room}.`;
            actualTruth = `Innocent of the murder (verified in the ${safeMurderRoom} at ${murderTs}), but lied about ${firstStep.timestamp} because they ${firstStep.text} in the ${firstStep.room} and panicked about looking shady.`;
            contradictionNote = `Caught in a smaller lie about ${firstStep.timestamp} (verified in the ${firstStep.room}, not the ${fakeEarlyRoom}), yet their ${murderTs} alibi in the ${safeMurderRoom} is completely solid.`;

            addEvidence(
                'Corridor Log (Early)',
                firstStep.timestamp,
                `Independent badge / hallway check places ${p.name} inside the ${firstStep.room} at ${firstStep.timestamp} (${firstStep.text}), not the ${fakeEarlyRoom}.`,
                [p.id]
            );
            addEvidence(
                'Verified Alibi Check',
                murderTs,
                `Two neutral staff members confirmed ${p.name} remained in plain sight inside the ${safeMurderRoom} during the ${murderTs} murder window.`,
                [p.id]
            );
        } else {
            truthStatus = 'truth';
            const safeMurderRoom = murderStep.room === state.crimeRoom ? (otherRooms[0] || p.startRoom) : murderStep.room;
            const witnessExtra = p.witnessed.length > 0
                ? ` I also remember this clearly: ${p.witnessed[0].shortFact}`
                : '';
            claimedAlibi = `Started in the ${p.startRoom}, stayed in the ${safeMurderRoom} around ${murderTs}, and ended near the ${lastStep.room}.`;
            statement = `I started the evening in the ${p.startRoom} around ${firstStep.timestamp}, then moved to the ${safeMurderRoom} where I stayed through ${murderTs}. Later I headed to the ${lastStep.room}.${witnessExtra}`;
            actualTruth = `Told the complete truth. Both their early movements and their ${murderTs} alibi in the ${safeMurderRoom} line up with verified logs.`;
            contradictionNote = `Zero contradictions found. Every room and timestamp in ${p.name}'s statement checks out.`;

            addEvidence(
                'Verified Alibi Check',
                murderTs,
                `Corridor check confirms ${p.name} was in the ${safeMurderRoom} at ${murderTs} and never entered the ${state.crimeRoom}.`,
                [p.id]
            );
        }

        return {
            id: p.id,
            name: p.name,
            role,
            statement,
            claimedAlibi,
            truthStatus, // 'truth' | 'lie'
            isKiller: p.isKiller,
            actualTruth,
            contradictionNote,
            witnessNotes: p.witnessed.map(w => w.shortFact)
        };
    });

    // Shuffle evidence log (keeping Forensics first) so order doesn't give away killer slot
    const forensicsFirst = evidenceLog[0];
    const restEvidence = shuffle(rng, evidenceLog.slice(1));
    const finalEvidence = [forensicsFirst, ...restEvidence];

    const hintText = nervousInnocent
        ? `Careful, Detective: ${suspects.filter(s => s.truthStatus === 'lie').length} suspects are lying in their statements, but only ONE of them lied about where they were during the ${murderTs} murder window inside the ${state.crimeRoom}.`
        : `Compare every suspect's claimed location at ${murderTs} against the Access & Room Log and Witness Sightings — only one statement breaks down under scrutiny.`;

    return {
        gameId: state.gameId,
        themeId: state.themeId,
        themeName: state.themeName,
        themeIcon: state.themeIcon,
        settingHook: state.settingHook,
        caseFile: board.caseFile,
        suspects,
        evidenceLog: finalEvidence,
        hintText,
        truth: board.truth
    };
}

export function gradeSoloDeduction(soloCase, accusedId, veracityGuesses = {}) {
    const killerCorrect = accusedId === soloCase.truth.killerId;
    let truthCallsCorrect = 0;

    const breakdown = soloCase.suspects.map(s => {
        const guessed = veracityGuesses[s.id] || 'unmarked';
        const isCorrect = guessed === s.truthStatus;
        if (isCorrect) truthCallsCorrect += 1;
        return {
            id: s.id,
            name: s.name,
            role: s.role,
            isKiller: s.isKiller,
            actualStatus: s.truthStatus,
            guessedStatus: guessed,
            isCorrect,
            claimedAlibi: s.claimedAlibi,
            actualTruth: s.actualTruth,
            contradictionNote: s.contradictionNote
        };
    });

    let rankTitle = 'Case Cold';
    if (killerCorrect && truthCallsCorrect === soloCase.suspects.length) {
        rankTitle = 'Master Detective (Perfect Sweep)';
    } else if (killerCorrect && truthCallsCorrect >= 3) {
        rankTitle = 'Lead Investigator (Killer Caught)';
    } else if (killerCorrect) {
        rankTitle = 'Right Killer, Shaky Notes';
    } else if (truthCallsCorrect >= 3) {
        rankTitle = 'Sharp Lie Detector, Wrong Accusation';
    }

    return {
        killerCorrect,
        accusedId,
        truthCallsCorrect,
        totalSuspects: soloCase.suspects.length,
        rankTitle,
        breakdown
    };
}
