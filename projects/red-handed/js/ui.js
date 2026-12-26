/**
 * Red-Handed — UI View Renderers
 * Clean, plain-English, mobile-first views for every phase of the mystery.
 */

import { THEMES, THEME_CATEGORIES } from '../data/themes.js';
import { estimateTurnPacing } from './storyEngine.js';
import { renderQrSvg } from './qrRenderer.js';

export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatClock(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/* ============================================================================
   1. SETUP STUDIO
   ============================================================================ */
export function renderSetupScreen(setup) {
    const selectedTheme = THEMES.find(t => t.id === setup.themeId) || THEMES[0];
    const pacing = estimateTurnPacing(setup.playerCount, setup.durationMinutes);
    const filteredThemes = setup.themeCategory === 'All'
        ? THEMES
        : THEMES.filter(t => t.category === setup.themeCategory);

    const playerRowsHtml = Array.from({ length: setup.playerCount }, (_, idx) => {
        const entry = setup.players[idx] || { name: '', detail: '' };
        const isHost = setup.hostMode === 'playing' && setup.hostPlayerIndex === idx;
        return `
            <div class="roster-row ${isHost ? 'is-host-row' : ''}">
                <span class="roster-num">${String(idx + 1).padStart(2, '0')}</span>
                <input
                    type="text"
                    class="rh-input roster-name-input"
                    data-player-idx="${idx}"
                    data-field="name"
                    placeholder="Player ${idx + 1} (optional name)"
                    value="${escapeHtml(entry.name)}"
                    maxlength="28"
                >
                <input
                    type="text"
                    class="rh-input roster-detail-input"
                    data-player-idx="${idx}"
                    data-field="detail"
                    placeholder="Optional quirk / inside detail (e.g., always loses keys)"
                    value="${escapeHtml(entry.detail)}"
                    maxlength="64"
                >
                ${setup.hostMode === 'playing' ? `
                    <button
                        type="button"
                        class="host-slot-btn ${isHost ? 'is-active' : ''}"
                        data-action="set-host-slot"
                        data-player-idx="${idx}"
                        title="Mark this player as the device owner"
                    >${isHost ? 'Device Owner' : 'Set Owner'}</button>
                ` : ''}
            </div>
        `;
    }).join('');

    return `
        <section class="rh-hero" id="rhHeroSection">
            <div class="hero-eyebrow">
                <span class="badge-mono">4–20 PLAYERS</span>
                <span class="badge-mono">20 THEMES</span>
                <span class="badge-mono">EMERGENT KILLER ENGINE</span>
            </div>
            <h1 class="hero-title">Red-Handed</h1>
            <p class="hero-lead">
                Pass one device around the room. Nobody starts as the murderer—until one player’s seemingly harmless choices collide with the victim, their screen quietly turns crimson, and they have to cover their tracks and frame their friends before time runs out.
            </p>
        </section>

        <div class="setup-grid">
            <!-- STEP 1: PLAYERS & HOST MODE -->
            <section class="rh-card" id="setupPlayersCard">
                <div class="card-head">
                    <span class="step-tag">01</span>
                    <div>
                        <h2>Group Size &amp; Host Mode</h2>
                        <p class="muted-copy">Play with 4 to 20 people. Names and personal quirks are completely optional.</p>
                    </div>
                </div>

                <div class="player-count-bar">
                    <label class="field-label" for="playerCountSlider">Number of Players</label>
                    <div class="stepper-cluster">
                        <button type="button" class="rh-btn is-icon" data-action="step-players" data-delta="-1" aria-label="Remove player">&minus;</button>
                        <input type="range" id="playerCountSlider" min="4" max="20" value="${setup.playerCount}">
                        <button type="button" class="rh-btn is-icon" data-action="step-players" data-delta="1" aria-label="Add player">+</button>
                        <span class="count-readout">${setup.playerCount} Players</span>
                    </div>
                </div>

                <div class="host-mode-block">
                    <span class="field-label">Who is running this device?</span>
                    <div class="segmented-two">
                        <button type="button" class="seg-btn ${setup.hostMode === 'playing' ? 'is-active' : ''}" data-action="set-host-mode" data-mode="playing">
                            <strong>Playing Host (Zero Spoilers)</strong>
                            <span>You are playing too. Nobody sees who the killer is—and at the end we’ll ask if this phone stays as the Board or just your dossier.</span>
                        </button>
                        <button type="button" class="seg-btn ${setup.hostMode === 'gm' ? 'is-active' : ''}" data-action="set-host-mode" data-mode="gm">
                            <strong>Non-Playing Host / Game Master</strong>
                            <span>You sit out as narrator and get discreet behind-the-scenes controls (confirmed before start).</span>
                        </button>
                    </div>
                </div>

                <details class="optional-drawer" ${setup.rosterOpen ? 'open' : ''}>
                    <summary data-action="toggle-roster">Customize Player Names &amp; Personal Details (Optional)</summary>
                    <div class="drawer-inner">
                        <div class="quick-paste-bar">
                            <input type="text" id="quickPasteNames" class="rh-input" placeholder="Quick paste comma-separated names (e.g., Maya, Devon, Sam, Priya)">
                            <button type="button" class="rh-btn is-secondary" data-action="apply-quick-paste">Fill Names</button>
                        </div>
                        <div class="roster-list">
                            ${playerRowsHtml}
                        </div>
                    </div>
                </details>
            </section>

            <!-- STEP 2: 20-THEME PICKER -->
            <section class="rh-card" id="setupThemeCard">
                <div class="card-head">
                    <span class="step-tag">02</span>
                    <div>
                        <h2>Choose Your Setting (20 Themes)</h2>
                        <p class="muted-copy">Each theme packs 8 bespoke rooms, 8 props, 6 victims, and thousands of branching overlaps.</p>
                    </div>
                    <button type="button" class="rh-btn is-ghost is-sm" data-action="random-theme">Surprise Me</button>
                </div>

                <div class="category-pills" role="tablist" aria-label="Theme categories">
                    ${THEME_CATEGORIES.map(cat => `
                        <button type="button" class="cat-pill ${setup.themeCategory === cat ? 'is-active' : ''}" data-action="filter-theme-cat" data-cat="${escapeHtml(cat)}">
                            ${escapeHtml(cat)}
                        </button>
                    `).join('')}
                </div>

                <div class="theme-grid">
                    ${filteredThemes.map(t => {
                        const active = t.id === setup.themeId;
                        const toneLabel = t.defaultTone === 'noir' ? 'Dark Noir' : 'Chaotic Social';
                        return `
                            <button type="button" class="theme-tile ${active ? 'is-selected' : ''}" data-action="select-theme" data-theme-id="${t.id}">
                                <div class="theme-tile-top">
                                    <span class="theme-icon" aria-hidden="true">${t.icon}</span>
                                    <span class="tone-chip is-${t.defaultTone}">${toneLabel}</span>
                                </div>
                                <strong class="theme-name">${escapeHtml(t.name)}</strong>
                                <span class="theme-tagline">${escapeHtml(t.tagline)}</span>
                            </button>
                        `;
                    }).join('')}
                </div>

                <div class="selected-theme-bar">
                    <span>Selected: <strong>${selectedTheme.icon} ${escapeHtml(selectedTheme.name)}</strong></span>
                    <span class="muted-copy">${escapeHtml(selectedTheme.rooms.slice(0, 4).join(' · '))} + 4 more rooms</span>
                </div>
            </section>

            <!-- STEP 3: TIMER, MURDER TONE & OPTIONAL DETAILS -->
            <section class="rh-card" id="setupRulesCard">
                <div class="card-head">
                    <span class="step-tag">03</span>
                    <div>
                        <h2>Timer, Murder Style &amp; Custom Details</h2>
                        <p class="muted-copy">The engine automatically scales Act I, the Emergent Killer twist, and Cover-Up turns to fit your clock.</p>
                    </div>
                </div>

                <div class="rules-two-col">
                    <div>
                        <span class="field-label">Story Timer (Pass-and-Play Phase)</span>
                        <div class="time-pills">
                            ${[10, 15, 20, 30, 45, 60].map(m => `
                                <button type="button" class="time-pill ${setup.durationMinutes === m ? 'is-active' : ''}" data-action="set-duration" data-mins="${m}">
                                    ${m} min
                                </button>
                            `).join('')}
                        </div>
                        <p class="pace-hint">
                            Auto-pacing target for <strong>${setup.playerCount} players</strong>: ~<strong>${pacing.roundsEst} rounds</strong> (~${pacing.secondsPerTurn}s/turn). You can also trigger Discovery early anytime.
                        </p>
                    </div>

                    <div>
                        <span class="field-label">How the Murder Happens</span>
                        <div class="segmented-two is-compact">
                            <button type="button" class="seg-btn ${setup.murderTone === 'theme-dependent' ? 'is-active' : ''}" data-action="set-murder-tone" data-tone="theme-dependent">
                                <strong>Theme-Dependent</strong>
                                <span>Dark themes = cold-blooded noir; comedic themes = chaotic accidents.</span>
                            </button>
                            <button type="button" class="seg-btn ${setup.murderTone === 'noir' ? 'is-active' : ''}" data-action="set-murder-tone" data-tone="noir">
                                <strong>Always Opportunistic Noir</strong>
                                <span>Every theme locks a secret motive that escalates into a deliberate kill.</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="custom-details-grid">
                    <div>
                        <label class="field-label" for="customPlacesInput">Custom Places (Optional, comma-separated)</label>
                        <input
                            type="text"
                            id="customPlacesInput"
                            class="rh-input"
                            placeholder="e.g., Grandpa’s Basement Bar, Rooftop Hot Tub, The Breakroom"
                            value="${escapeHtml(setup.customPlacesRaw)}"
                        >
                        <span class="micro-help">Spliced right into the theme’s live room map and witness sightings.</span>
                    </div>
                    <div>
                        <label class="field-label" for="groupNotesInput">Group Inside Jokes / Context (Optional)</label>
                        <input
                            type="text"
                            id="groupNotesInput"
                            class="rh-input"
                            placeholder="e.g., Celebrating Sarah’s 30th in DC; everyone argues about parking"
                            value="${escapeHtml(setup.groupNotes)}"
                        >
                        <span class="micro-help">Woven into final dossier prose when free Cloudflare Workers AI is active.</span>
                    </div>
                </div>

                <div class="toggles-row">
                    <label class="toggle-chip">
                        <input type="checkbox" id="stealthRedToggle" ${setup.stealthRed ? 'checked' : ''}>
                        <span>
                            <strong>Stealth Red Mode (Dim-Room Safe)</strong>
                            <small>Uses subtle dark burgundy accents on Killer turns so a glowing red screen won’t reflect on their face.</small>
                        </span>
                    </label>
                    <label class="toggle-chip">
                        <input type="checkbox" id="aiPolishToggle" ${setup.aiPolishEnabled ? 'checked' : ''}>
                        <span>
                            <strong>Free Workers AI Prose Polish</strong>
                            <small>Polishes final player dossiers on Cloudflare Pages; falls back cleanly to offline mode automatically.</small>
                        </span>
                    </label>
                </div>

                <div class="launch-footer">
                    <div class="launch-meta">
                        <span><strong>${selectedTheme.icon} ${escapeHtml(selectedTheme.name)}</strong> &middot; ${setup.playerCount} Players &middot; ${setup.durationMinutes} min</span>
                        <span class="muted-copy">${setup.hostMode === 'gm' ? 'Non-Playing Game Master (Confirmation required next)' : 'Playing Host · Zero spoilers'}</span>
                    </div>
                    <button type="button" class="rh-btn is-primary is-lg" data-action="launch-game" id="launchGameBtn">
                        Generate Mystery &amp; Start Turn 1 &rarr;
                    </button>
                </div>
            </section>
        </div>
    `;
}

/* ============================================================================
   2. GAME MASTER PRE-START CONFIRMATION MODAL
   ============================================================================ */
export function renderGmConfirmModal(setup) {
    return `
        <div class="rh-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="gmConfirmTitle">
            <div class="rh-modal">
                <span class="badge-mono is-amber">HOST CONFIRMATION REQUIRED</span>
                <h2 id="gmConfirmTitle">Start in Non-Playing Game Master Mode?</h2>
                <p>
                    You selected <strong>Non-Playing Host / Game Master</strong>. Before we begin, confirm that you are <em>not</em> one of the ${setup.playerCount} players in the roster.
                </p>
                <ul class="confirm-bullets">
                    <li>You will get a discreet <strong>Hold for GM Strip</strong> button on pass screens to check Act pacing, killer activation, and clue coverage.</li>
                    <li>Nothing sensitive displays while handing the device to players—only while you press and hold.</li>
                    <li>When time expires, this device becomes the full-screen public <strong>Investigation Board</strong> after players scan their links.</li>
                </ul>
                <div class="modal-actions">
                    <button type="button" class="rh-btn is-ghost" data-action="cancel-gm-confirm">Switch Back to Playing Host</button>
                    <button type="button" class="rh-btn is-primary" data-action="confirm-gm-start">Confirm Game Master &amp; Start</button>
                </div>
            </div>
        </div>
    `;
}

/* ============================================================================
   3. PRIVACY HANDOFF LOCK SCREEN (Between Every Turn)
   ============================================================================ */
export function renderHandoffScreen(game, secondsRemaining, gmStripVisible) {
    const nextPlayer = game.players[game.currentPlayerIndex];
    const actLabels = { 1: 'Act I · Mingling', 2: 'Act II · Tension Rising', 3: 'Act III · Shadows Moving' };
    const killer = game.killerId ? game.players.find(p => p.id === game.killerId) : null;

    return `
        <div class="play-topbar">
            <div class="topbar-pill-group">
                <span class="badge-mono">${game.themeIcon} ${escapeHtml(game.themeName)}</span>
                <span class="badge-mono">ROUND ${game.roundNumber} · TURN ${game.turnNumber + 1}</span>
                <span class="badge-mono is-soft">${actLabels[game.act] || 'In Progress'}</span>
            </div>
            <div class="topbar-right">
                <span class="clock-pill ${secondsRemaining <= 60 ? 'is-urgent' : ''}" id="liveGameClock">${formatClock(secondsRemaining)}</span>
                <button type="button" class="rh-btn is-ghost is-xs" data-action="prompt-early-discovery">End &amp; Dispatch Links</button>
            </div>
        </div>

        <section class="handoff-stage">
            <div class="handoff-card">
                <span class="handoff-kicker">PRIVACY SHIELD ACTIVE · PASS THE DEVICE</span>
                <h2 class="handoff-player">${escapeHtml(nextPlayer.name)} is up</h2>
                <p class="handoff-copy">
                    Hand the device to <strong>${escapeHtml(nextPlayer.name)}</strong>. Make sure nobody is peeking over your shoulder before tapping below.
                </p>
                ${game.turnNumber === 0 ? `<p class="setting-opener">${escapeHtml(game.settingHook)}</p>` : ''}
                <button type="button" class="rh-btn is-primary is-xl" data-action="reveal-turn">
                    I am ${escapeHtml(nextPlayer.name)} — Reveal My Turn
                </button>
                <p class="micro-help">Every player’s choices weave directly into what others witness later tonight.</p>
            </div>

            ${game.hostMode === 'gm' ? `
                <div class="gm-controls-bar">
                    <button
                        type="button"
                        class="rh-btn is-ghost is-sm gm-hold-btn"
                        data-hold-target="gm-strip"
                    >Hold to Peek: Game Master Strip (Spoilers Hidden Until Held)</button>
                    <div class="gm-strip ${gmStripVisible ? 'is-visible' : ''}" id="gmStripPanel">
                        <div class="gm-stat"><span>Emergent Killer</span><strong>${killer ? escapeHtml(killer.name) : 'Not triggered yet'}</strong></div>
                        <div class="gm-stat"><span>Crime Room</span><strong>${escapeHtml(game.crimeRoom)}</strong></div>
                        <div class="gm-stat"><span>Killer Clues Logged</span><strong>${game.killerWitnessIds.length} / ${game.minKillerCluesTarget} target</strong></div>
                        <div class="gm-stat"><span>Planted Frames</span><strong>${game.plantedClues.length}</strong></div>
                    </div>
                </div>
            ` : ''}
        </section>
    `;
}

/* ============================================================================
   4. ACTIVE TURN STAGE (Normal Obsidian OR Killer Crimson / Stealth-Red!)
   ============================================================================ */
export function renderActiveTurnScreen(game, turn, secondsRemaining) {
    const redClass = turn.isRedUI
        ? (game.stealthRed ? 'is-red-stealth' : 'is-red-turn')
        : '';

    return `
        <div class="play-topbar ${redClass}">
            <div class="topbar-pill-group">
                <span class="badge-mono ${turn.isRedUI ? 'is-crimson' : ''}">${escapeHtml(turn.badgeText)}</span>
                <span class="badge-mono">${escapeHtml(turn.room)}</span>
            </div>
            <div class="topbar-right">
                <span class="clock-pill ${secondsRemaining <= 60 ? 'is-urgent' : ''}" id="liveGameClock">${formatClock(secondsRemaining)}</span>
            </div>
        </div>

        <section class="turn-stage ${redClass}" id="activeTurnStage">
            <div class="turn-header">
                <span class="turn-player-label">${escapeHtml(turn.playerName)}’s Perspective &middot; ${escapeHtml(turn.timestamp)}</span>
                ${turn.quirkNote ? `<span class="quirk-tag">${escapeHtml(turn.quirkNote)}</span>` : ''}
            </div>

            ${turn.isRedUI ? `
                <div class="red-alert-banner">
                    <strong>YOUR HANDS ARE RED — KEEP A COMPLETELY STRAIGHT FACE</strong>
                    <span>Nobody knows you killed ${escapeHtml(game.victim.name)} yet. Use this turn to wipe tracks, frame someone else, or build a bulletproof alibi.</span>
                </div>
            ` : ''}

            ${turn.witnessObs ? `
                <div class="witness-callout">
                    <span class="witness-kicker">WHAT YOU JUST WITNESSED</span>
                    <p>${escapeHtml(turn.witnessObs.text)}</p>
                </div>
            ` : ''}

            <div class="scenario-prompt">
                <p>${escapeHtml(turn.prompt)}</p>
            </div>

            <div class="choices-grid" role="group" aria-label="Choose A, B, C, or D">
                ${turn.choices.map(c => `
                    <button type="button" class="choice-card ${turn.isRedUI ? 'is-red-choice' : ''}" data-action="pick-choice" data-choice-key="${c.key}">
                        <span class="choice-letter">${c.key}</span>
                        <span class="choice-text">${escapeHtml(c.label)}</span>
                    </button>
                `).join('')}
            </div>
        </section>
    `;
}

/* ============================================================================
   5. TURN OUTCOME BEAT (Immediate Consequence Before Clearing Screen)
   ============================================================================ */
export function renderOutcomeScreen(game, outcome, secondsRemaining) {
    const isRedBeat = outcome.flippedRedNow || outcome.player.isKiller;
    const redClass = isRedBeat
        ? (game.stealthRed ? 'is-red-stealth' : 'is-red-turn')
        : '';

    return `
        <div class="play-topbar ${redClass}">
            <div class="topbar-pill-group">
                <span class="badge-mono ${isRedBeat ? 'is-crimson' : ''}">${isRedBeat ? 'EYES ONLY · DO NOT REACT' : 'CHOICE RECORDED'}</span>
            </div>
            <div class="topbar-right">
                <span class="clock-pill" id="liveGameClock">${formatClock(secondsRemaining)}</span>
            </div>
        </div>

        <section class="outcome-stage ${redClass}">
            <div class="outcome-card">
                ${outcome.flippedRedNow ? `<div class="fatal-stamp">CRIMSON ACTIVATED</div>` : ''}
                <h2>${escapeHtml(outcome.outcomeHeadline)}</h2>
                <p class="outcome-body">${escapeHtml(outcome.outcomeBody)}</p>
                <div class="outcome-next-hint">
                    Next up: <strong>${escapeHtml(outcome.nextPlayer.name)}</strong>. Tap below to wipe this screen back to dark neutral before passing the device.
                </div>
                <button type="button" class="rh-btn is-primary is-lg" data-action="clear-and-pass">
                    Hide Screen &amp; Pass to ${escapeHtml(outcome.nextPlayer.name)} &rarr;
                </button>
            </div>
        </section>
    `;
}

/* ============================================================================
   6. DOSSIER DISPATCH SCREEN (QR Codes + Short Links + Host Device Prompt!)
   ============================================================================ */
export function renderDispatchScreen(game, dispatch, uiState) {
    if (!dispatch) {
        return `
            <section class="loading-stage">
                <div class="spinner-ring"></div>
                <h2>Time’s Up — Compiling Private Dossiers...</h2>
                <p class="muted-copy">Writing each player’s murder-free evening recap, weaving witness overlaps, and sealing 24-hour private links.</p>
            </section>
        `;
    }

    const activePlayerId = uiState.selectedDispatchPlayerId || game.players[0].id;
    const activeDossier = dispatch.dossiers.find(d => d.playerId === activePlayerId) || dispatch.dossiers[0];
    const activeUrl = dispatch.linksByPlayer[activeDossier.playerId];
    const qrSvg = renderQrSvg(activeUrl, { ariaLabel: `Private dossier QR code for ${activeDossier.playerName}` });
    const collectedSet = uiState.collectedPlayerIds;
    const hostPlayer = game.hostMode === 'playing' ? game.players[game.hostPlayerIndex] : null;

    return `
        <section class="dispatch-header">
            <div class="hero-eyebrow">
                <span class="badge-mono is-crimson">BODY DISCOVERED · STORY PHASE COMPLETE</span>
                <span class="badge-mono">${escapeHtml(dispatch.storageLabel)}</span>
                <span class="badge-mono is-soft">${escapeHtml(dispatch.aiReason)}</span>
            </div>
            <h2>Distribute Private Dossier Links</h2>
            <p class="muted-copy">
                Have each player tap their name and scan their QR code (or tap Share/Copy Link) on their own phone. No dossier mentions the murder—just what each person chose and witnessed.
            </p>
        </section>

        <div class="dispatch-grid">
            <aside class="rh-card dispatch-roster">
                <div class="dispatch-roster-head">
                    <h3>Players (${collectedSet.size}/${game.players.length} Collected)</h3>
                </div>
                <div class="dispatch-player-list">
                    ${game.players.map(p => {
                        const isSelected = p.id === activeDossier.playerId;
                        const isDone = collectedSet.has(p.id);
                        const isHost = hostPlayer && hostPlayer.id === p.id;
                        return `
                            <button type="button" class="dispatch-player-btn ${isSelected ? 'is-selected' : ''} ${isDone ? 'is-done' : ''}" data-action="select-dispatch-player" data-player-id="${p.id}">
                                <span class="dp-name">${escapeHtml(p.name)} ${isHost ? '<em class="host-mini-tag">Owner</em>' : ''}</span>
                                <span class="dp-state">${isDone ? '✓ Collected' : 'Tap for QR'}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            </aside>

            <section class="rh-card dispatch-qr-panel">
                <span class="badge-mono">PRIVATE LINK FOR ${escapeHtml(activeDossier.playerName.toUpperCase())}</span>
                <h3>${escapeHtml(activeDossier.playerName)}’s Evening Dossier</h3>
                <p class="muted-copy">Only ${escapeHtml(activeDossier.playerName)} should scan or open this link.</p>

                <div class="qr-frame">
                    ${qrSvg}
                </div>

                <div class="dispatch-actions">
                    <button type="button" class="rh-btn is-primary" data-action="copy-player-link" data-url="${escapeHtml(activeUrl)}" data-name="${escapeHtml(activeDossier.playerName)}">
                        Copy Link
                    </button>
                    ${typeof navigator !== 'undefined' && navigator.share ? `
                        <button type="button" class="rh-btn is-secondary" data-action="share-player-link" data-url="${escapeHtml(activeUrl)}" data-name="${escapeHtml(activeDossier.playerName)}">
                            Share (AirDrop / Text)
                        </button>
                    ` : ''}
                    <button type="button" class="rh-btn is-ghost" data-action="mark-collected" data-player-id="${activeDossier.playerId}">
                        ${collectedSet.has(activeDossier.playerId) ? '✓ Collected — Next Player' : 'Mark Collected & Next →'}
                    </button>
                </div>
                <p class="micro-help">Zero murder spoilers inside these links. Even if someone glances over a friend’s shoulder, nobody’s cover is blown.</p>
            </section>
        </div>

        <!-- EXPLICIT ENDGAME DEVICE PROMPT FOR PLAYING HOST VS GM -->
        <section class="rh-card endgame-device-gate" id="endgameDeviceGate">
            ${game.hostMode === 'playing' ? `
                <div class="gate-head">
                    <span class="badge-mono is-amber">BEFORE OPENING THE INVESTIGATION BOARD</span>
                    <h3>Is this device also ${escapeHtml(hostPlayer.name)}’s personal phone?</h3>
                    <p class="muted-copy">
                        Choose how you want to run the live room debate so you never have to choose between seeing the public Case File and checking your own timeline.
                    </p>
                </div>
                <div class="gate-choices">
                    <button type="button" class="gate-choice-btn" data-action="open-board-shared">
                        <strong>Option 1 · Keep Board on This Device + Private Hold-to-Peek</strong>
                        <span>Opens the public Investigation Board here, with a discreet bottom button that reveals ${escapeHtml(hostPlayer.name)}’s dossier <em>only while you hold your thumb down</em>.</span>
                    </button>
                    <button type="button" class="gate-choice-btn" data-action="open-board-cast">
                        <strong>Option 2 · Cast Board to a TV / Tablet / Laptop (Free Up My Phone)</strong>
                        <span>Shows a public Board QR code &amp; link so another screen displays the Case File—then switches <em>this</em> phone straight into ${escapeHtml(hostPlayer.name)}’s private dossier.</span>
                    </button>
                </div>
            ` : `
                <div class="gate-head">
                    <span class="badge-mono is-amber">GAME MASTER READY</span>
                    <h3>Everyone Have Their Dossier?</h3>
                    <p class="muted-copy">Switch this device to the public Investigation Board to reveal the Case File, run the group debate timer, and lock in the final accusation.</p>
                </div>
                <div class="dispatch-actions">
                    <button type="button" class="rh-btn is-primary is-lg" data-action="open-board-gm">
                        Open Public Investigation Board &rarr;
                    </button>
                    <button type="button" class="rh-btn is-ghost" data-action="open-board-cast">
                        Cast Board to Another Screen (QR)
                    </button>
                </div>
            `}
        </section>
    `;
}

/* ============================================================================
   7. CAST BOARD MODAL (Option 2: Put Board on TV/Laptop, Keep Phone Private)
   ============================================================================ */
export function renderCastBoardModal(boardUrl, hostDossier) {
    const qrSvg = renderQrSvg(boardUrl, { ariaLabel: 'Public Investigation Board QR Code' });
    return `
        <div class="rh-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="castBoardTitle">
            <div class="rh-modal is-centered">
                <span class="badge-mono is-amber">PUBLIC INVESTIGATION BOARD LINK</span>
                <h2 id="castBoardTitle">Open the Case File on Any Second Screen</h2>
                <p class="muted-copy">Scan this from a spare tablet, laptop, or TV browser—zero player spoilers inside until the group clicks <em>Unseal the Truth</em>.</p>
                <div class="qr-frame is-sm">${qrSvg}</div>
                <div class="modal-actions is-stacked">
                    <button type="button" class="rh-btn is-secondary" data-action="copy-board-link" data-url="${escapeHtml(boardUrl)}">Copy Public Board Link</button>
                    ${hostDossier ? `
                        <button type="button" class="rh-btn is-primary" data-action="switch-to-host-dossier">
                            Board Is Up — Switch This Phone to ${escapeHtml(hostDossier.playerName)}’s Dossier &rarr;
                        </button>
                    ` : ''}
                    <button type="button" class="rh-btn is-ghost" data-action="close-cast-modal">Back to Dispatch</button>
                </div>
            </div>
        </div>
    `;
}

/* ============================================================================
   8. PUBLIC INVESTIGATION BOARD & "UNSEAL THE TRUTH" REVEAL
   ============================================================================ */
export function renderBoardScreen(board, uiState, hostDossier = null) {
    const cf = board.caseFile;
    const isRevealed = uiState.boardRevealed;
    const votedId = uiState.selectedSuspectId;
    const truth = board.truth;
    const caught = isRevealed && votedId === truth.killerId;

    return `
        <section class="board-header">
            <div class="hero-eyebrow">
                <span class="badge-mono is-crimson">OFFICIAL CASE FILE · ${escapeHtml(board.gameId)}</span>
                <span class="badge-mono">${board.themeIcon || '🔎'} ${escapeHtml(board.themeName)}</span>
            </div>
            <h1>Investigation Board</h1>
            <p class="muted-copy">Compare everyone’s private dossiers out loud. Watch for alibi gaps, room overlaps, and whoever is trying a little too hard to point fingers.</p>
        </section>

        <!-- PUBLIC CASE FILE CARD (ZERO KILLER SPOILERS) -->
        <section class="rh-card case-file-card" id="caseFileCard">
            <div class="case-grid">
                <div class="case-cell">
                    <span class="case-label">Victim Discovered</span>
                    <strong class="case-val">${escapeHtml(cf.victimName)}</strong>
                    <span class="case-sub">${escapeHtml(cf.victimRole)}</span>
                </div>
                <div class="case-cell">
                    <span class="case-label">Crime Scene</span>
                    <strong class="case-val">${escapeHtml(cf.crimeRoom)}</strong>
                    <span class="case-sub">Scene sealed upon discovery</span>
                </div>
                <div class="case-cell">
                    <span class="case-label">Estimated Time</span>
                    <strong class="case-val">${escapeHtml(cf.estimatedTime)}</strong>
                    <span class="case-sub">Compare everyone’s timeline here</span>
                </div>
                <div class="case-cell">
                    <span class="case-label">Key Item Linked</span>
                    <strong class="case-val">${escapeHtml(cf.weaponFound)}</strong>
                    <span class="case-sub">${escapeHtml(cf.causeSummary)}</span>
                </div>
            </div>
        </section>

        <!-- DISCUSSION TIMER -->
        <section class="rh-card debate-timer-card">
            <div class="debate-timer-row">
                <div>
                    <span class="case-label">Group Debate Countdown</span>
                    <div class="debate-clock" id="debateClockDisplay">${formatClock(uiState.debateSeconds)}</div>
                </div>
                <div class="debate-controls">
                    <button type="button" class="rh-btn is-secondary is-sm" data-action="toggle-debate-timer">
                        ${uiState.debateRunning ? 'Pause' : 'Start Timer'}
                    </button>
                    ${[5, 10, 15].map(m => `
                        <button type="button" class="rh-btn is-ghost is-sm" data-action="set-debate-mins" data-mins="${m}">${m}m</button>
                    `).join('')}
                </div>
            </div>
        </section>

        ${!isRevealed ? `
            <!-- GROUP ACCUSATION SELECTOR -->
            <section class="rh-card accusation-card" id="accusationCard">
                <div class="card-head">
                    <span class="step-tag">VOTE</span>
                    <div>
                        <h2>Lock In the Group’s Accusation</h2>
                        <p class="muted-copy">Select the person the room believes committed the murder, then unseal the truth.</p>
                    </div>
                </div>

                <div class="suspect-grid">
                    ${board.roster.map(p => `
                        <button type="button" class="suspect-btn ${votedId === p.id ? 'is-accused' : ''}" data-action="select-suspect" data-player-id="${p.id}">
                            <span>${escapeHtml(p.name)}</span>
                            ${votedId === p.id ? '<small>Accused</small>' : ''}
                        </button>
                    `).join('')}
                </div>

                <div class="unseal-bar">
                    <button type="button" class="rh-btn is-crimson is-lg" data-action="unseal-truth" ${!votedId ? 'disabled' : ''}>
                        ${votedId ? 'Unseal the Truth &amp; Replay the Night' : 'Select a Suspect Above to Unseal'}
                    </button>
                </div>
            </section>
        ` : `
            <!-- UNSEAL THE TRUTH REVEAL -->
            <section class="rh-card truth-reveal-card ${caught ? 'is-caught' : 'is-escaped'}" id="truthRevealCard">
                <span class="badge-mono ${caught ? 'is-emerald' : 'is-crimson'}">
                    ${caught ? 'CASE SOLVED · KILLER CAUGHT RED-HANDED' : 'THE KILLER ESCAPED · WRONG SUSPECT ACCUSED'}
                </span>
                <h2 class="truth-headline">The Killer Was ${escapeHtml(truth.killerName)}</h2>
                <p class="truth-sub">
                    <strong>${escapeHtml(truth.toneLabel)}:</strong> ${escapeHtml(truth.catalystDetail)}
                </p>

                <div class="truth-columns">
                    <div>
                        <h3>Chronological Truth Replay</h3>
                        <ol class="truth-timeline">
                            ${truth.truthEvents.map(ev => `
                                <li class="${ev.isFatal ? 'is-fatal-step' : (ev.isRedTurn ? 'is-red-step' : '')}">
                                    <span class="tl-time">${escapeHtml(ev.timestamp)} · ${escapeHtml(ev.room)}</span>
                                    <p>${escapeHtml(ev.summary)}</p>
                                </li>
                            `).join('')}
                        </ol>
                    </div>

                    <div>
                        <h3>Who Held the Decisive Clues</h3>
                        ${truth.decisiveWitnesses.length > 0 ? `
                            <ul class="witness-receipts">
                                ${truth.decisiveWitnesses.map(w => `
                                    <li>
                                        <strong>${escapeHtml(w.witnessName)}</strong>
                                        ${w.clues.map(c => `<p>${escapeHtml(c)}</p>`).join('')}
                                    </li>
                                `).join('')}
                            </ul>
                        ` : '<p class="muted-copy">No direct sightings logged—pure social deduction!</p>'}
                    </div>
                </div>

                <div class="truth-footer">
                    <button type="button" class="rh-btn is-primary is-lg" data-action="new-game">Start a Brand-New Mystery</button>
                </div>
            </section>
        `}

        ${hostDossier ? `
            <!-- PLAYING HOST SINGLE-DEVICE PRIVATE HOLD-TO-PEEK BAR -->
            <div class="host-peek-dock">
                <button type="button" class="rh-btn is-secondary host-peek-btn" data-hold-target="host-dossier">
                    Hold to Peek: ${escapeHtml(hostDossier.playerName)}’s Private Dossier (Blurs Instantly on Release)
                </button>
                <div class="host-peek-overlay ${uiState.hostPeekVisible ? 'is-visible' : ''}" id="hostPeekOverlay">
                    <div class="host-peek-sheet">
                        <span class="badge-mono">EYES ONLY · RELEASE TO HIDE</span>
                        <h3>${escapeHtml(hostDossier.playerName)}’s Evening</h3>
                        <p>${escapeHtml(hostDossier.paragraph)}</p>
                        <div class="private-notes-box">
                            <strong>Private Notes</strong>
                            <ul>
                                ${hostDossier.privateNotes.map(n => `<li>${escapeHtml(n)}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        ` : ''}
    `;
}

/* ============================================================================
   9. STANDALONE PRIVATE PLAYER DOSSIER VIEW (?d=... or #d=...)
   ============================================================================ */
export function renderStandaloneDossierScreen(dossier, uiState) {
    const marks = uiState.scratchpadMarks || {};
    const statusCycle = { '': 'Unsure', 'cleared': 'Cleared', 'suspect': 'Suspect' };

    return `
        <section class="dossier-shell">
            <div class="dossier-top-meta">
                <span class="badge-mono">${dossier.themeIcon || '🔎'} ${escapeHtml(dossier.themeName)}</span>
                <span class="badge-mono is-soft">PRIVATE DOSSIER · ${escapeHtml(dossier.gameId)}</span>
            </div>

            <article class="rh-card dossier-paper">
                <span class="dossier-label">PERSONAL EVENING RECAP</span>
                <h1 class="dossier-player-title">${escapeHtml(dossier.playerName)}</h1>

                <p class="dossier-narrative">${escapeHtml(dossier.paragraph)}</p>

                <div class="dossier-facts-block">
                    <h2>Rooms &amp; Sightings You Remember</h2>
                    <ul class="dossier-fact-list">
                        ${(dossier.facts || []).map(f => `<li>${escapeHtml(f)}</li>`).join('')}
                    </ul>
                </div>

                <!-- IDENTICAL BUTTON FOR EVERY PLAYER (INNOCENTS + KILLER) SO ZERO VISUAL TELLS -->
                <div class="private-hold-wrap">
                    <button type="button" class="rh-btn is-ghost is-block" data-hold-target="dossier-notes">
                        Hold to View Private Notes (Hides Instantly on Release)
                    </button>
                    <div class="private-notes-drawer ${uiState.dossierNotesVisible ? 'is-visible' : ''}" id="dossierNotesDrawer">
                        <ul>
                            ${(dossier.privateNotes || []).map(n => `<li>${escapeHtml(n)}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </article>

            <!-- PERSONAL DEBATE SCRATCHPAD -->
            <section class="rh-card scratchpad-card">
                <div class="card-head">
                    <span class="step-tag">NOTES</span>
                    <div>
                        <h2>Your Personal Suspect Scratchpad</h2>
                        <p class="muted-copy">Tap any guest’s name during the live debate to cycle: Unsure &rarr; Cleared &rarr; Suspect. Stays private on your phone.</p>
                    </div>
                </div>
                <div class="scratchpad-grid">
                    ${(dossier.rosterNames || []).map(name => {
                        const state = marks[name] || '';
                        return `
                            <button type="button" class="scratch-chip is-${state || 'neutral'}" data-action="cycle-scratch" data-name="${escapeHtml(name)}">
                                <span>${escapeHtml(name)}</span>
                                <small>${statusCycle[state]}</small>
                            </button>
                        `;
                    }).join('')}
                </div>
            </section>
        </section>
    `;
}

/* ============================================================================
   10. SKIPPABLE 3-SLIDE ? TOUR MODAL (Matches cgibsonlab.com Standard)
   ============================================================================ */
export function renderTourModal(step) {
    const slides = [
        {
            kicker: 'HOW RED-HANDED WORKS · 1 OF 3',
            title: 'Nobody Starts as the Killer',
            body: 'Pass one device around the room. Every player picks A, B, C, or D in short scenes tailored to your theme. Your choices move you across rooms and quietly determine whose path collides with the victim.'
        },
        {
            kicker: 'THE EMERGENT TWIST · 2 OF 3',
            title: 'One Player’s Screen Turns Crimson',
            body: 'Midway through the night, one player triggers the murder—either a cold-blooded noir escalation or a snowballing comedic accident. Their screen shifts to dark crimson, unlocking Cover-Up, Framing, and Alibi choices while everyone else witnesses real room overlaps.'
        },
        {
            kicker: 'THE LIVE ROOM DEBATE · 3 OF 3',
            title: 'Instant Private Links, Zero Spoilers',
            body: 'When time expires, everyone scans their own QR code to read a murder-free paragraph of what they did and who they saw. Then the room argues it out around the public Investigation Board before clicking Unseal the Truth.'
        }
    ];
    const s = slides[step] || slides[0];
    return `
        <div class="rh-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="tourModalTitle">
            <div class="rh-modal">
                <span class="badge-mono is-amber">${s.kicker}</span>
                <h2 id="tourModalTitle">${s.title}</h2>
                <p>${s.body}</p>
                <div class="modal-actions">
                    <button type="button" class="rh-btn is-ghost" data-action="close-tour">Skip Tour</button>
                    ${step < slides.length - 1
                        ? `<button type="button" class="rh-btn is-primary" data-action="next-tour">Next &rarr;</button>`
                        : `<button type="button" class="rh-btn is-primary" data-action="close-tour">Got It — Let’s Play</button>`}
                </div>
            </div>
        </div>
    `;
}
