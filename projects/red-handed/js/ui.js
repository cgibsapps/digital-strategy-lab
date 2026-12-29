/**
 * Red-Handed, UI View Renderers
 * Clean, clear, mobile-first views for every phase of the mystery.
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
export function renderSetupScreen(setup, savedOfflineMeta = null) {
    const selectedTheme = THEMES.find(t => t.id === setup.themeId) || THEMES[0];
    const mode = setup.playMode || 'one-phone';
    const isSolo = mode === 'solo-detective';
    const isOffline = mode === 'offline';
    const isMulti = mode === 'multi-device';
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
                <span class="badge-mono">4 PLAY MODES</span>
                <span class="badge-mono">1 TO 20 PLAYERS</span>
                <span class="badge-mono">20 THEMES</span>
            </div>
            <h1 class="hero-title">Red-Handed</h1>
            <p class="hero-lead">
                Play pass and play on one phone, completely offline with no internet after start, live across everyone’s own devices, or solo as a detective cracking 4 computer suspects.
            </p>
        </section>

        ${savedOfflineMeta ? `
            <section class="rh-card offline-resume-banner">
                <div>
                    <span class="badge-mono is-emerald">SAVED OFFLINE GAME ON THIS DEVICE</span>
                    <h3>${savedOfflineMeta.themeIcon || '🔎'} ${escapeHtml(savedOfflineMeta.themeName)} (${savedOfflineMeta.playerCount} Players · Round ${savedOfflineMeta.roundNumber})</h3>
                    <p class="muted-copy">Saved automatically to this browser so you can pick up right where you left off with no internet connection.</p>
                </div>
                <div class="resume-actions">
                    <button type="button" class="rh-btn is-primary" data-action="resume-offline">Resume Offline Game &rarr;</button>
                    <button type="button" class="rh-btn is-ghost is-sm" data-action="discard-offline">Discard Save</button>
                </div>
            </section>
        ` : ''}

        <div class="setup-grid">
            <!-- STEP 0: CHOOSE HOW TO PLAY (4 MODES) -->
            <section class="rh-card" id="setupPlayModeCard">
                <div class="card-head">
                    <span class="step-tag">MODE</span>
                    <div>
                        <h2>How Do You Want to Play?</h2>
                        <p class="muted-copy">Pick the setup that fits your room, your signal, or whether you are flying solo.</p>
                    </div>
                </div>

                <div class="play-mode-grid" role="group" aria-label="Choose how to play Red-Handed" data-no-mobile-picker>
                    <button type="button" class="play-mode-card ${mode === 'one-phone' ? 'is-active' : ''}" data-action="set-play-mode" data-play-mode="one-phone">
                        <div class="pm-top">
                            <span class="pm-icon" aria-hidden="true">📱</span>
                            <span class="badge-mono">CLASSIC</span>
                        </div>
                        <strong>One Phone (Pass &amp; Play)</strong>
                        <span>Pass one phone around 4 to 20 friends. Generates scannable QR dossier links when the body is discovered.</span>
                    </button>

                    <button type="button" class="play-mode-card ${mode === 'offline' ? 'is-active' : ''}" data-action="set-play-mode" data-play-mode="offline">
                        <div class="pm-top">
                            <span class="pm-icon" aria-hidden="true">✈️</span>
                            <span class="badge-mono is-emerald">NO INTERNET</span>
                        </div>
                        <strong>Offline Mode</strong>
                        <span>Zero network calls after launch. Auto-saves every turn to this phone and uses a private On-Device Dossier Vault at the end.</span>
                    </button>

                    <button type="button" class="play-mode-card ${mode === 'multi-device' ? 'is-active' : ''}" data-action="set-play-mode" data-play-mode="multi-device">
                        <div class="pm-top">
                            <span class="pm-icon" aria-hidden="true">📡</span>
                            <span class="badge-mono is-amber">LIVE SYNC</span>
                        </div>
                        <strong>Everyone on Their Own Device</strong>
                        <span>Create a 5-letter room code and QR. Friends join on their own phones, take turns privately, and vote live together.</span>
                    </button>

                    <button type="button" class="play-mode-card ${mode === 'solo-detective' ? 'is-active' : ''}" data-action="set-play-mode" data-play-mode="solo-detective">
                        <div class="pm-top">
                            <span class="pm-icon" aria-hidden="true">🕵️</span>
                            <span class="badge-mono is-crimson">1 PLAYER</span>
                        </div>
                        <strong>Solo Player Detective</strong>
                        <span>4 computer suspects auto-play the night. Read sworn statements and evidence to spot who is lying, who is truthful, and who did it.</span>
                    </button>
                </div>

                ${isMulti ? `
                    <div class="join-room-bar">
                        <div class="join-room-copy">
                            <strong>Joining someone else’s room?</strong>
                            <span class="muted-copy">Enter their 5-letter code to jump straight into the live lobby on your phone.</span>
                        </div>
                        <div class="join-room-inputs">
                            <input type="text" id="joinRoomCodeInput" class="rh-input is-code" placeholder="ROOM CODE" maxlength="6" value="${escapeHtml(setup.joinCodeRaw || '')}">
                            <button type="button" class="rh-btn is-secondary" data-action="open-join-room">Join Room &rarr;</button>
                        </div>
                    </div>
                ` : ''}
            </section>

            <!-- STEP 1: PLAYERS & HOST MODE -->
            ${!isSolo ? `<section class="rh-card" id="setupPlayersCard">` : `<section class="rh-card" id="setupPlayersCard" hidden>`}
                <div class="card-head">
                    <span class="step-tag">01</span>
                    <div>
                        <h2>Group Size &amp; Host Mode</h2>
                        <p class="muted-copy">Play with 4 to 20 people. Names and personal quirks are completely optional.</p>
                    </div>
                </div>

                ${isMulti ? `
                    <div class="multi-host-bar">
                        <div>
                            <label class="field-label" for="multiHostNameInput">Your Name (Room Host)</label>
                            <input type="text" id="multiHostNameInput" class="rh-input" placeholder="e.g., Christian" maxlength="28" value="${escapeHtml(setup.players[0]?.name || '')}">
                        </div>
                        <div>
                            <label class="field-label" for="multiHostDetailInput">Optional Quirk / Note</label>
                            <input type="text" id="multiHostDetailInput" class="rh-input" placeholder="e.g., always brings snacks" maxlength="64" value="${escapeHtml(setup.players[0]?.detail || '')}">
                        </div>
                    </div>
                    <p class="micro-help" style="margin-bottom:1rem;">Friends will enter their own names when they scan the room QR code on the next screen (4 to 20 total players).</p>
                ` : `
                <div class="player-count-bar">
                    <label class="field-label" for="playerCountSlider">Number of Players</label>
                    <div class="stepper-cluster">
                        <button type="button" class="rh-btn is-icon" data-action="step-players" data-delta="-1" aria-label="Remove player">&minus;</button>
                        <input type="range" id="playerCountSlider" min="4" max="20" value="${setup.playerCount}">
                        <button type="button" class="rh-btn is-icon" data-action="step-players" data-delta="1" aria-label="Add player">+</button>
                        <span class="count-readout">${setup.playerCount} Players</span>
                    </div>
                </div>

                `}

                <div class="host-mode-block">
                    <span class="field-label">Who is running this device?</span>
                    <div class="segmented-two">
                        <button type="button" class="seg-btn ${setup.hostMode === 'playing' ? 'is-active' : ''}" data-action="set-host-mode" data-mode="playing">
                            <strong>Playing Host (Zero Spoilers)</strong>
                            <span>You are playing too. Nobody sees who the killer is, and at the end we’ll ask if this phone stays as the Board or just your dossier.</span>
                        </button>
                        <button type="button" class="seg-btn ${setup.hostMode === 'gm' ? 'is-active' : ''}" data-action="set-host-mode" data-mode="gm">
                            <strong>Non-Playing Host / Game Master</strong>
                            <span>You sit out as narrator and get discreet behind-the-scenes controls (confirmed before start).</span>
                        </button>
                    </div>
                </div>

                <details class="optional-drawer" ${setup.rosterOpen ? 'open' : ''} ${isMulti ? 'hidden' : ''}>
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
                        <p class="muted-copy">Each theme packs 8 custom rooms, 8 props, 6 victims, and thousands of branching overlaps.</p>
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
                    ${(!isOffline && !isSolo && !isMulti) ? `
                    <label class="toggle-chip">
                        <input type="checkbox" id="aiPolishToggle" ${setup.aiPolishEnabled ? 'checked' : ''}>
                        <span>
                            <strong>Free Workers AI Prose Polish</strong>
                            <small>Polishes final player dossiers on Cloudflare Pages; falls back to offline mode automatically.</small>
                        </span>
                    </label>
                    ` : `
                    <div class="toggle-chip is-info-chip">
                        <span>
                            <strong>${isOffline ? '✈️ Airplane-Safe Offline Lock Active' : (isSolo ? '🕵️ Auto-Simulates 4 Computer Suspects' : '📡 Live KV Room Sync (24h Auto-Expire)')}</strong>
                            <small>${isOffline ? 'Zero network requests will fire after start. Every turn auto-saves locally on this phone.' : (isSolo ? 'Runs 12 turns instantly on this device, then presents statements and evidence for you to crack.' : 'Each player gets a private turn stream and dossier strictly on their own device.')}</small>
                        </span>
                    </div>
                    `}
                </div>

                <div class="launch-footer">
                    <div class="launch-meta">
                        <span><strong>${selectedTheme.icon} ${escapeHtml(selectedTheme.name)}</strong> &middot; ${isSolo ? 'Solo Detective vs. 4 Suspects' : (isMulti ? 'Live Multi-Device Room' : `${setup.playerCount} Players · ${setup.durationMinutes} min`)}</span>
                        <span class="muted-copy">${isSolo ? '100% offline capable · Sworn statements & evidence desk' : (isOffline ? 'Offline Mode · Auto-saved locally · On-Device Dossier Vault' : (isMulti ? 'Creates a 5-letter room code & QR for friends to join' : (setup.hostMode === 'gm' ? 'Non-Playing Game Master (Confirmation required next)' : 'Playing Host · Zero spoilers')))}</span>
                    </div>
                    <button type="button" class="rh-btn is-primary is-lg" data-action="launch-game" id="launchGameBtn">
                        ${isSolo ? 'Generate Solo Detective Case &rarr;' : (isMulti ? 'Create Live Room &amp; Join QR &rarr;' : (isOffline ? 'Start Offline Mystery (Turn 1) &rarr;' : 'Generate Mystery &amp; Start Turn 1 &rarr;'))}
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
                    <li>Nothing sensitive displays while handing the device to players, only while you press and hold.</li>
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
                    <strong>YOUR HANDS ARE RED, KEEP A COMPLETELY STRAIGHT FACE</strong>
                    <span>Nobody knows you killed ${escapeHtml(game.victim.name)} yet. Use this turn to wipe tracks, frame someone else, or build a bulletproof alibi.</span>
                </div>
            ` : ''}

            ${turn.witnessObs ? `
                <div class="witness-callout ${turn.witnessObs.type === 'quiet' ? 'is-quiet' : ''}">
                    <span class="witness-kicker">${turn.witnessObs.type === 'quiet' ? 'CORRIDOR CHECK · NOTHING NEW' : 'WHAT YOU JUST WITNESSED'}</span>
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
                <h2>Time’s Up, Compiling Private Dossiers...</h2>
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
                Have each player tap their name and scan their QR code (or tap Share/Copy Link) on their own phone. No dossier mentions the murder, just what each person chose and witnessed.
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
                        ${collectedSet.has(activeDossier.playerId) ? '✓ Collected, Next Player' : 'Mark Collected & Next →'}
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
                        <span>Shows a public Board QR code &amp; link so another screen displays the Case File, then switches <em>this</em> phone straight into ${escapeHtml(hostPlayer.name)}’s private dossier.</span>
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
                <p class="muted-copy">Scan this from a spare tablet, laptop, or TV browser, zero player spoilers inside until the group clicks <em>Unseal the Truth</em>.</p>
                <div class="qr-frame is-sm">${qrSvg}</div>
                <div class="modal-actions is-stacked">
                    <button type="button" class="rh-btn is-secondary" data-action="copy-board-link" data-url="${escapeHtml(boardUrl)}">Copy Public Board Link</button>
                    ${hostDossier ? `
                        <button type="button" class="rh-btn is-primary" data-action="switch-to-host-dossier">
                            Board Is Up, Switch This Phone to ${escapeHtml(hostDossier.playerName)}’s Dossier &rarr;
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
                        ` : '<p class="muted-copy">No direct sightings logged, pure social deduction!</p>'}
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
            body: 'Pass one device around the room. Every player picks A, B, C, or D in short scenes tailored to your theme. Your choices move you across rooms and silently determine whose path collides with the victim.'
        },
        {
            kicker: 'THE EMERGENT TWIST · 2 OF 3',
            title: 'One Player’s Screen Turns Crimson',
            body: 'Midway through the night, one player triggers the murder, either a cold-blooded noir escalation or a snowballing comedic accident. Their screen shifts to dark crimson, unlocking Cover-Up, Framing, and Alibi choices while everyone else witnesses real room overlaps.'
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
                        : `<button type="button" class="rh-btn is-primary" data-action="close-tour">Got It, Let’s Play</button>`}
                </div>
            </div>
        </div>
    `;
}


/* ============================================================================
   11. OFFLINE MODE: ON-DEVICE PRIVATE DOSSIER VAULT (No Internet Needed)
   ============================================================================ */
export function renderOfflineVaultScreen(game, dispatch, uiState) {
    const viewedSet = uiState.collectedPlayerIds;
    const hostPlayer = game.hostMode === 'playing' ? game.players[game.hostPlayerIndex] : null;

    // Sub-state A: Privacy lock before showing a single player's dossier on this shared phone
    if (uiState.offlineVaultStage === 'lock' && uiState.offlineVaultPlayerId) {
        const p = game.players.find(x => x.id === uiState.offlineVaultPlayerId);
        if (p) {
            return `
                <section class="handoff-stage">
                    <div class="handoff-card">
                        <span class="badge-mono is-emerald">OFFLINE DOSSIER VAULT · PRIVACY LOCK</span>
                        <h1 class="handoff-name">Pass Device to ${escapeHtml(p.name)}</h1>
                        <p class="handoff-sub">Make sure nobody else is looking at the screen before opening your private evening recap.</p>
                        <button type="button" class="rh-btn is-primary is-xl" data-action="offline-reveal-dossier">
                            I am ${escapeHtml(p.name)} — Open My Dossier
                        </button>
                        <button type="button" class="rh-btn is-ghost is-sm" style="margin-top:0.85rem;" data-action="offline-back-vault">
                            &larr; Back to Player List
                        </button>
                    </div>
                </section>
            `;
        }
    }

    // Sub-state B: Reading one player's dossier completely offline
    if (uiState.offlineVaultStage === 'read' && uiState.offlineVaultPlayerId && dispatch) {
        const dossier = dispatch.dossiers.find(d => d.playerId === uiState.offlineVaultPlayerId);
        if (dossier) {
            return `
                <section class="dossier-shell">
                    <div class="dossier-top-meta">
                        <span class="badge-mono is-emerald">OFFLINE VAULT · EYES ONLY</span>
                        <span class="badge-mono">${dossier.themeIcon || '🔎'} ${escapeHtml(dossier.themeName)}</span>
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

                    <div style="text-align:center;margin-top:1.25rem;">
                        <button type="button" class="rh-btn is-primary is-xl" data-action="offline-finish-dossier" data-player-id="${dossier.playerId}">
                            Hide Screen &amp; Return to Dossier Vault &rarr;
                        </button>
                    </div>
                </section>
            `;
        }
    }

    // Sub-state C: Main On-Device Dossier Vault Roster
    return `
        <section class="dispatch-header">
            <div class="hero-eyebrow">
                <span class="badge-mono is-crimson">BODY DISCOVERED · STORY PHASE COMPLETE</span>
                <span class="badge-mono is-emerald">✈️ 100% OFFLINE VAULT</span>
            </div>
            <h2>Pass the Phone to Read Private Dossiers</h2>
            <p class="muted-copy">
                No internet or QR scanning needed. Tap each player’s name, pass them the phone to read their recap behind a privacy lock, then open the Investigation Board when everyone is ready to debate.
            </p>
        </section>

        <section class="rh-card">
            <div class="dispatch-roster-head">
                <h3>Players (${viewedSet.size}/${game.players.length} Read)</h3>
            </div>
            <div class="offline-vault-grid">
                ${game.players.map(p => {
                    const done = viewedSet.has(p.id);
                    const isHost = hostPlayer && hostPlayer.id === p.id;
                    return `
                        <button type="button" class="dispatch-player-btn ${done ? 'is-done' : ''}" data-action="offline-open-lock" data-player-id="${p.id}">
                            <span class="dp-name">${escapeHtml(p.name)} ${isHost ? '<em class="host-mini-tag">Owner</em>' : ''}</span>
                            <span class="dp-state">${done ? '✓ Read (Tap to Re-read)' : 'Tap to Read'}</span>
                        </button>
                    `;
                }).join('')}
            </div>

            <div class="launch-footer" style="margin-top:1.5rem;">
                <div class="launch-meta">
                    <span><strong>Ready for the Room Debate?</strong></span>
                    <span class="muted-copy">${hostPlayer ? `Opens the Investigation Board with a Hold-to-Peek bar for ${escapeHtml(hostPlayer.name)}.` : 'Opens the full-screen Investigation Board offline.'}</span>
                </div>
                <button type="button" class="rh-btn is-primary is-lg" data-action="${hostPlayer ? 'open-board-shared' : 'open-board-gm'}">
                    Open Offline Investigation Board &rarr;
                </button>
            </div>
        </section>
    `;
}


/* ============================================================================
   12. SOLO PLAYER DETECTIVE DESK (You vs. 4 Computer Suspects)
   ============================================================================ */
export function renderSoloDetectiveScreen(soloCase, uiState) {
    const cf = soloCase.caseFile;
    const guesses = uiState.soloVeracity || {};
    const accusedId = uiState.soloAccusedId;
    const result = uiState.soloResult;
    const allMarked = soloCase.suspects.every(s => guesses[s.id] === 'truth' || guesses[s.id] === 'lie');

    return `
        <section class="board-header">
            <div class="hero-eyebrow">
                <span class="badge-mono is-crimson">SOLO DETECTIVE CASE · ${escapeHtml(soloCase.gameId)}</span>
                <span class="badge-mono">${soloCase.themeIcon || '🔎'} ${escapeHtml(soloCase.themeName)}</span>
                <span class="badge-mono is-emerald">4 COMPUTER SUSPECTS</span>
            </div>
            <h1>Crack the Case</h1>
            <p class="muted-copy">Four computer suspects played out the night. Read their sworn statements against the verified case evidence below, mark who is telling the truth and who is lying, and accuse the killer.</p>
        </section>

        <!-- CASE FILE SUMMARY -->
        <section class="rh-card case-file-card">
            <div class="case-grid">
                <div class="case-cell">
                    <span class="case-label">Victim</span>
                    <strong class="case-val">${escapeHtml(cf.victimName)}</strong>
                    <span class="case-sub">${escapeHtml(cf.victimRole)}</span>
                </div>
                <div class="case-cell">
                    <span class="case-label">Crime Scene</span>
                    <strong class="case-val">${escapeHtml(cf.crimeRoom)}</strong>
                    <span class="case-sub">Sealed at discovery</span>
                </div>
                <div class="case-cell">
                    <span class="case-label">Murder Window</span>
                    <strong class="case-val">${escapeHtml(cf.estimatedTime)}</strong>
                    <span class="case-sub">Check every alibi here</span>
                </div>
                <div class="case-cell">
                    <span class="case-label">Key Item Linked</span>
                    <strong class="case-val">${escapeHtml(cf.weaponFound)}</strong>
                    <span class="case-sub">${escapeHtml(cf.causeSummary)}</span>
                </div>
            </div>
        </section>

        <!-- VERIFIED EVIDENCE & CROSS-CHECKS -->
        <section class="rh-card solo-evidence-card">
            <div class="card-head">
                <span class="step-tag">FACTS</span>
                <div>
                    <h2>Verified Case Evidence &amp; Room Logs</h2>
                    <p class="muted-copy">Every log entry below is verified fact. Cross-check these timestamps and rooms against the 4 sworn statements.</p>
                </div>
                ${!result ? `
                    <button type="button" class="rh-btn is-ghost is-sm" data-action="solo-toggle-hint">
                        ${uiState.soloShowHint ? 'Hide Hint' : 'Need a Hint?'}
                    </button>
                ` : ''}
            </div>

            ${uiState.soloShowHint && !result ? `
                <div class="solo-hint-box">
                    <strong>Detective’s Hint:</strong> ${escapeHtml(soloCase.hintText)}
                </div>
            ` : ''}

            <ul class="solo-evidence-list">
                ${soloCase.evidenceLog.map(ev => `
                    <li class="solo-ev-item">
                        <div class="solo-ev-meta">
                            <span class="badge-mono is-soft">${escapeHtml(ev.id)}</span>
                            <span class="badge-mono">${escapeHtml(ev.category)}</span>
                            <span class="badge-mono is-amber">${escapeHtml(ev.timestamp)}</span>
                        </div>
                        <p>${escapeHtml(ev.text)}</p>
                    </li>
                `).join('')}
            </ul>
        </section>

        <!-- 4 SWORN SUSPECT STATEMENTS + TRUTH/LIE & ACCUSE CONTROLS -->
        <section class="rh-card solo-suspects-card">
            <div class="card-head">
                <span class="step-tag">SUSPECTS</span>
                <div>
                    <h2>Sworn Statements (Mark Truth vs. Lie &amp; Pick the Killer)</h2>
                    <p class="muted-copy">Watch out: an innocent suspect may still tell a nervous lie about an earlier slip. Only the killer’s alibi breaks at ${escapeHtml(cf.estimatedTime)}.</p>
                </div>
            </div>

            <div class="solo-suspect-grid">
                ${soloCase.suspects.map(s => {
                    const mark = guesses[s.id] || '';
                    const isAccused = accusedId === s.id;
                    return `
                        <article class="solo-suspect-box ${isAccused ? 'is-accused' : ''}">
                            <div class="solo-sus-head">
                                <div>
                                    <h3>${escapeHtml(s.name)}</h3>
                                    <span class="muted-copy" style="font-size:0.8rem;">${escapeHtml(s.role)}</span>
                                </div>
                                ${isAccused ? '<span class="badge-mono is-crimson">ACCUSED</span>' : ''}
                            </div>
                            <blockquote class="solo-quote">“${escapeHtml(s.statement)}”</blockquote>

                            ${!result ? `
                                <div class="solo-controls-row">
                                    <div class="veracity-pills" role="group" aria-label="Mark ${escapeHtml(s.name)} truth or lie" data-no-mobile-picker>
                                        <button type="button" class="veracity-btn is-truth ${mark === 'truth' ? 'is-active' : ''}" data-action="solo-mark-veracity" data-suspect-id="${s.id}" data-veracity="truth">
                                            ✓ Telling Truth
                                        </button>
                                        <button type="button" class="veracity-btn is-lie ${mark === 'lie' ? 'is-active' : ''}" data-action="solo-mark-veracity" data-suspect-id="${s.id}" data-veracity="lie">
                                            ✕ Lying
                                        </button>
                                    </div>
                                    <button type="button" class="rh-btn is-sm ${isAccused ? 'is-crimson' : 'is-secondary'}" data-action="solo-select-accused" data-suspect-id="${s.id}">
                                        ${isAccused ? 'Accused as Killer' : 'Accuse as Killer'}
                                    </button>
                                </div>
                            ` : ''}
                        </article>
                    `;
                }).join('')}
            </div>

            ${!result ? `
                <div class="unseal-bar" style="margin-top:1.4rem;">
                    <button type="button" class="rh-btn is-crimson is-lg" data-action="solo-submit" ${!accusedId ? 'disabled' : ''}>
                        ${!accusedId ? 'Accuse One Suspect Above to Submit' : (allMarked ? 'Submit Deduction &amp; Reveal Truth &rarr;' : 'Submit Accusation (Tip: Mark All 4 Truth/Lie Too) &rarr;')}
                    </button>
                </div>
            ` : ''}
        </section>

        ${result ? `
            <!-- SOLO DETECTIVE GRADE & SIDE-BY-SIDE BREAKDOWN -->
            <section class="rh-card truth-reveal-card ${result.killerCorrect ? 'is-caught' : 'is-escaped'}">
                <div class="hero-eyebrow">
                    <span class="badge-mono ${result.killerCorrect ? 'is-emerald' : 'is-crimson'}">${escapeHtml(result.rankTitle)}</span>
                    <span class="badge-mono">KILLER CALL: ${result.killerCorrect ? 'CORRECT ✓' : 'MISSED ✕'}</span>
                    <span class="badge-mono">TRUTH / LIE CALLS: ${result.truthCallsCorrect} / ${result.totalSuspects}</span>
                </div>
                <h2 class="truth-headline">The Killer Was ${escapeHtml(soloCase.truth.killerName)}</h2>
                <p class="truth-sub"><strong>${escapeHtml(soloCase.truth.toneLabel)}:</strong> ${escapeHtml(soloCase.truth.catalystDetail)}</p>

                <div class="solo-grade-list">
                    ${result.breakdown.map(b => `
                        <div class="solo-grade-row ${b.isKiller ? 'is-killer-row' : ''}">
                            <div class="solo-grade-top">
                                <strong>${escapeHtml(b.name)} (${escapeHtml(b.role)}) ${b.isKiller ? '· KILLER' : ''}</strong>
                                <div class="solo-grade-badges">
                                    <span class="badge-mono ${b.actualStatus === 'lie' ? 'is-crimson' : 'is-emerald'}">ACTUALLY: ${b.actualStatus === 'lie' ? 'LYING' : 'TELLING TRUTH'}</span>
                                    <span class="badge-mono is-soft">YOUR CALL: ${b.guessedStatus === 'unmarked' ? 'SKIPPED' : b.guessedStatus.toUpperCase()} ${b.isCorrect ? '✓' : '✕'}</span>
                                </div>
                            </div>
                            <p class="solo-grade-detail"><strong>What Actually Happened:</strong> ${escapeHtml(b.actualTruth)}</p>
                            <p class="muted-copy" style="margin:0.25rem 0 0;font-size:0.84rem;">${escapeHtml(b.contradictionNote)}</p>
                        </div>
                    `).join('')}
                </div>

                <div class="truth-footer" style="display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:center;">
                    <button type="button" class="rh-btn is-primary is-lg" data-action="solo-replay-new">Generate Another Solo Case &rarr;</button>
                    <button type="button" class="rh-btn is-ghost is-lg" data-action="new-game">Back to Play Modes</button>
                </div>
            </section>
        ` : ''}
    `;
}


/* ============================================================================
   13. MULTI-DEVICE LIVE ROOM SCREENS (Everyone on Their Own Device)
   ============================================================================ */
export function renderMultiDeviceScreen(roomState, uiState) {
    const view = roomState.view;

    // A. Joining an existing room via ?room=CODE (no player token yet)
    if (roomState.stage === 'join' || (view && !view.me && !view.isHost)) {
        return `
            <section class="handoff-stage">
                <div class="handoff-card" style="max-width:520px;">
                    <span class="badge-mono is-amber">LIVE MULTI-DEVICE ROOM · ${escapeHtml(roomState.roomCode)}</span>
                    ${view ? `<h2>${view.themeIcon || '🔎'} ${escapeHtml(view.themeName)}</h2>` : '<h2>Join Live Mystery Room</h2>'}
                    <p class="muted-copy">Enter your name to join on your own device. Your turns, clues, and private dossier will stay strictly on your screen.</p>

                    ${roomState.error ? `<div class="solo-hint-box" style="border-color:var(--accent-crimson);margin-bottom:1rem;">${escapeHtml(roomState.error)}</div>` : ''}

                    <div class="join-form-stack">
                        <input type="text" id="joinPlayerNameInput" class="rh-input" placeholder="Your Name (required)" maxlength="28" value="${escapeHtml(roomState.joinName || '')}">
                        <input type="text" id="joinPlayerDetailInput" class="rh-input" placeholder="Optional quirk / inside note" maxlength="64" value="${escapeHtml(roomState.joinDetail || '')}">
                        <button type="button" class="rh-btn is-primary is-lg" data-action="multi-submit-join">
                            Join Room ${escapeHtml(roomState.roomCode)} &rarr;
                        </button>
                        <button type="button" class="rh-btn is-ghost is-sm" data-action="new-game">Cancel &amp; Return to Setup</button>
                    </div>
                </div>
            </section>
        `;
    }

    if (!view) {
        return `
            <section class="loading-stage">
                <div class="spinner-ring"></div>
                <h2>Connecting to Live Room ${escapeHtml(roomState.roomCode || '')}...</h2>
                ${roomState.error ? `<p class="muted-copy" style="color:#ff8a99;">${escapeHtml(roomState.error)}</p><button type="button" class="rh-btn is-secondary" data-action="new-game" style="margin-top:1rem;">Back to Setup</button>` : ''}
            </section>
        `;
    }

    const joinUrl = roomState.joinUrl || '';

    // B. LOBBY (Waiting for players to scan QR & join)
    if (view.status === 'lobby') {
        const qrSvg = joinUrl ? renderQrSvg(joinUrl, { ariaLabel: `Join Red-Handed Room ${view.roomCode}` }) : '';
        const canStart = view.isHost && view.roster.length >= 4;
        return `
            <section class="dispatch-header">
                <div class="hero-eyebrow">
                    <span class="badge-mono is-amber">LIVE ROOM · CODE ${escapeHtml(view.roomCode)}</span>
                    <span class="badge-mono">${view.themeIcon || '🔎'} ${escapeHtml(view.themeName)}</span>
                </div>
                <h2>Waiting Room (${view.roster.length} / 20 Joined)</h2>
                <p class="muted-copy">Have everyone scan this QR code or enter code <strong>${escapeHtml(view.roomCode)}</strong> on their own phone. Live syncing updates automatically every few seconds.</p>
            </section>

            <div class="dispatch-grid">
                <section class="rh-card dispatch-qr-panel">
                    <span class="badge-mono">ROOM CODE: ${escapeHtml(view.roomCode)}</span>
                    <div class="qr-frame is-sm">${qrSvg}</div>
                    <div class="dispatch-actions">
                        <button type="button" class="rh-btn is-secondary" data-action="copy-player-link" data-url="${escapeHtml(joinUrl)}" data-name="Room ${escapeHtml(view.roomCode)}">Copy Join Link</button>
                        <button type="button" class="rh-btn is-ghost" data-action="multi-refresh">↻ Refresh Lobby</button>
                    </div>
                </section>

                <aside class="rh-card">
                    <div class="dispatch-roster-head">
                        <h3>Joined Players (${view.roster.length})</h3>
                    </div>
                    <ul class="dossier-fact-list" style="margin-bottom:1.25rem;">
                        ${view.roster.map((p, i) => `<li><strong>${String(i + 1).padStart(2, '0')}.</strong> ${escapeHtml(p.name)} ${view.me && view.me.id === p.id ? '<em class="host-mini-tag">You</em>' : ''}</li>`).join('')}
                    </ul>
                    ${view.isHost ? `
                        <button type="button" class="rh-btn is-primary is-lg is-block" data-action="multi-start-game" ${!canStart ? 'disabled' : ''}>
                            ${canStart ? `Start Mystery With ${view.roster.length} Players &rarr;` : `Waiting for ${4 - view.roster.length} More Player${4 - view.roster.length === 1 ? '' : 's'} (Min 4)`}
                        </button>
                    ` : `
                        <p class="muted-copy">You are in as <strong>${escapeHtml(view.me?.name || 'Player')}</strong>. Waiting for the host to start the mystery...</p>
                    `}
                </aside>
            </div>
        `;
    }

    // C. LIVE PLAYING PHASE — Either YOUR ACTIVE TURN or WAITING ROOM + MEMORY NOTEBOOK
    if (view.status === 'playing') {
        if (view.myActiveTurn) {
            const turn = view.myActiveTurn;
            const redClass = turn.isRedUI ? (view.stealthRed ? 'is-red-stealth' : 'is-red-turn') : '';
            return `
                <div class="play-topbar ${redClass}">
                    <div class="topbar-pill-group">
                        <span class="badge-mono ${turn.isRedUI ? 'is-crimson' : 'is-emerald'}">YOUR TURN · ROOM ${escapeHtml(view.roomCode)}</span>
                        <span class="badge-mono">${escapeHtml(turn.room)}</span>
                    </div>
                    <div class="topbar-right">
                        <span class="badge-mono is-soft">ROUND ${view.roundNumber} · TURN ${view.turnNumber + 1}/${view.totalTurnsTarget}</span>
                    </div>
                </div>

                <section class="turn-stage ${redClass}">
                    <div class="turn-header">
                        <span class="turn-player-label">${escapeHtml(turn.playerName)}’s Perspective &middot; ${escapeHtml(turn.timestamp)}</span>
                        ${turn.quirkNote ? `<span class="quirk-tag">${escapeHtml(turn.quirkNote)}</span>` : ''}
                    </div>

                    ${turn.isRedUI ? `
                        <div class="red-alert-banner">
                            <strong>YOUR HANDS ARE RED, KEEP A STRAIGHT FACE</strong>
                            <span>Nobody else’s phone shows this. Use this turn to cover your tracks, frame someone else, or build an alibi.</span>
                        </div>
                    ` : ''}

                    ${turn.witnessObs ? `
                        <div class="witness-callout ${turn.witnessObs.type === 'quiet' ? 'is-quiet' : ''}">
                            <span class="witness-kicker">${turn.witnessObs.type === 'quiet' ? 'CORRIDOR CHECK · NOTHING NEW' : 'WHAT YOU JUST WITNESSED'}</span>
                            <p>${escapeHtml(turn.witnessObs.text)}</p>
                        </div>
                    ` : ''}

                    <div class="scenario-prompt">
                        <p>${escapeHtml(turn.prompt)}</p>
                    </div>

                    <div class="choices-grid" role="group" aria-label="Choose A, B, C, or D" data-no-mobile-picker>
                        ${turn.choices.map(c => `
                            <button type="button" class="choice-card ${turn.isRedUI ? 'is-red-choice' : ''}" data-action="multi-pick-choice" data-choice-key="${c.key}">
                                <span class="choice-letter">${c.key}</span>
                                <span class="choice-text">${escapeHtml(c.label)}</span>
                            </button>
                        `).join('')}
                    </div>
                </section>
            `;
        }

        // Waiting for another player's turn on their own phone
        const myOut = view.me?.lastOutcome;
        return `
            <div class="play-topbar">
                <div class="topbar-pill-group">
                    <span class="badge-mono is-amber">LIVE ROOM ${escapeHtml(view.roomCode)}</span>
                    <span class="badge-mono">ROUND ${view.roundNumber} · TURN ${view.turnNumber + 1}/${view.totalTurnsTarget}</span>
                </div>
                <div class="topbar-right">
                    ${view.isHost ? `<button type="button" class="rh-btn is-ghost is-xs" data-action="multi-end-story">Trigger Discovery Now</button>` : ''}
                </div>
            </div>

            <section class="rh-card" style="text-align:center;margin-bottom:1.1rem;">
                <span class="badge-mono is-soft">WAITING FOR ANOTHER DEVICE</span>
                <h2 style="margin:0.5rem 0 0.35rem;">${escapeHtml(view.currentTurnPlayerName || 'Next Player')} is taking their turn...</h2>
                <p class="muted-copy">Keep this screen open — your turn will pop up automatically when it reaches you.</p>
                <div class="multi-roster-pills">
                    ${view.roster.map(p => `<span class="badge-mono ${p.isCurrent ? 'is-amber' : 'is-soft'}">${escapeHtml(p.name)}${p.isCurrent ? ' ●' : ''}</span>`).join('')}
                </div>
            </section>

            ${myOut ? `
                <section class="rh-card" style="margin-bottom:1.1rem;border-color:${myOut.flippedRedNow ? 'var(--accent-crimson)' : 'var(--border-subtle)'};">
                    <span class="badge-mono ${myOut.flippedRedNow ? 'is-crimson' : 'is-soft'}">YOUR LAST OUTCOME</span>
                    <h3 style="margin:0.35rem 0;">${escapeHtml(myOut.outcomeHeadline)}</h3>
                    <p class="muted-copy" style="margin:0;">${escapeHtml(myOut.outcomeBody)}</p>
                </section>
            ` : ''}

            ${view.me ? `
                <section class="rh-card">
                    <h3 style="margin-top:0;">Your Private Memory Notebook (${escapeHtml(view.me.name)})</h3>
                    ${view.me.publicSteps.length ? `
                        <ul class="dossier-fact-list">
                            ${view.me.publicSteps.map(s => `<li><strong>${escapeHtml(s.timestamp)} · ${escapeHtml(s.room)}:</strong> ${escapeHtml(s.text)}</li>`).join('')}
                            ${view.me.witnessed.map(w => `<li><strong>Witnessed (${escapeHtml(w.timestamp)}):</strong> ${escapeHtml(w.shortFact)}</li>`).join('')}
                        </ul>
                    ` : `<p class="muted-copy">You started in the ${escapeHtml(view.me.currentRoom)}. Your choices and sightings will build here as the night unfolds.</p>`}
                </section>
            ` : ''}
        `;
    }

    // D. DISCOVERY BOARD + PERSONAL DOSSIER + LIVE VOTING + UNSEAL TRUTH
    const cf = view.caseFile;
    const myDossier = view.myDossier;
    const isRevealed = view.status === 'revealed' && view.truth;
    const caught = isRevealed && view.accusedSuspectId === view.truth.killerId;

    return `
        <section class="board-header">
            <div class="hero-eyebrow">
                <span class="badge-mono is-crimson">LIVE DISCOVERY · ROOM ${escapeHtml(view.roomCode)}</span>
                <span class="badge-mono">${view.themeIcon || '🔎'} ${escapeHtml(view.themeName)}</span>
            </div>
            <h1>${isRevealed ? 'Truth Unsealed' : 'Case File &amp; Your Private Dossier'}</h1>
            <p class="muted-copy">${isRevealed ? 'Every device in the room now sees the full truth replay.' : 'Compare your private recap below out loud with the room, cast your suspect vote on your phone, and have the host unseal the truth.'}</p>
        </section>

        ${cf ? `
            <section class="rh-card case-file-card">
                <div class="case-grid">
                    <div class="case-cell"><span class="case-label">Victim</span><strong class="case-val">${escapeHtml(cf.victimName)}</strong><span class="case-sub">${escapeHtml(cf.victimRole)}</span></div>
                    <div class="case-cell"><span class="case-label">Crime Scene</span><strong class="case-val">${escapeHtml(cf.crimeRoom)}</strong><span class="case-sub">Sealed at discovery</span></div>
                    <div class="case-cell"><span class="case-label">Estimated Time</span><strong class="case-val">${escapeHtml(cf.estimatedTime)}</strong><span class="case-sub">Compare alibis here</span></div>
                    <div class="case-cell"><span class="case-label">Key Item Linked</span><strong class="case-val">${escapeHtml(cf.weaponFound)}</strong><span class="case-sub">${escapeHtml(cf.causeSummary)}</span></div>
                </div>
            </section>
        ` : ''}

        ${myDossier && !isRevealed ? `
            <article class="rh-card dossier-paper" style="margin-bottom:1.15rem;">
                <span class="dossier-label">YOUR PRIVATE DOSSIER (${escapeHtml(myDossier.playerName.toUpperCase())})</span>
                <p class="dossier-narrative">${escapeHtml(myDossier.paragraph)}</p>
                <div class="private-hold-wrap">
                    <button type="button" class="rh-btn is-ghost is-block" data-hold-target="dossier-notes">
                        Hold to View Private Notes (Hides Instantly on Release)
                    </button>
                    <div class="private-notes-drawer ${uiState.dossierNotesVisible ? 'is-visible' : ''}" id="dossierNotesDrawer">
                        <ul>${(myDossier.privateNotes || []).map(n => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
                    </div>
                </div>
            </article>
        ` : ''}

        ${!isRevealed ? `
            <section class="rh-card accusation-card">
                <div class="card-head">
                    <span class="step-tag">VOTE</span>
                    <div>
                        <h2>Live Room Vote (${view.totalVotes}/${view.roster.length} Voted)</h2>
                        <p class="muted-copy">Tap who you think did it from your own phone.</p>
                    </div>
                </div>
                <div class="suspect-grid">
                    ${view.roster.map(p => {
                        const votesFor = view.voteCounts[p.id] || 0;
                        const isMine = view.me?.myVote === p.id;
                        return `
                            <button type="button" class="suspect-btn ${isMine ? 'is-accused' : ''}" data-action="multi-vote" data-player-id="${p.id}">
                                <span>${escapeHtml(p.name)}</span>
                                <small>${votesFor} vote${votesFor === 1 ? '' : 's'}${isMine ? ' · Your Pick' : ''}</small>
                            </button>
                        `;
                    }).join('')}
                </div>
                ${view.isHost ? `
                    <div class="unseal-bar">
                        <button type="button" class="rh-btn is-crimson is-lg" data-action="multi-unseal">
                            Unseal the Truth on All Devices &rarr;
                        </button>
                    </div>
                ` : `<p class="muted-copy" style="text-align:center;margin-top:1rem;">Waiting for the host to unseal the truth once everyone finishes voting...</p>`}
            </section>
        ` : `
            <section class="rh-card truth-reveal-card ${caught ? 'is-caught' : 'is-escaped'}">
                <span class="badge-mono ${caught ? 'is-emerald' : 'is-crimson'}">
                    ${caught ? 'CASE SOLVED · KILLER CAUGHT RED-HANDED' : 'THE KILLER ESCAPED · WRONG SUSPECT ACCUSED'}
                </span>
                <h2 class="truth-headline">The Killer Was ${escapeHtml(view.truth.killerName)}</h2>
                <p class="truth-sub"><strong>${escapeHtml(view.truth.toneLabel)}:</strong> ${escapeHtml(view.truth.catalystDetail)}</p>
                <div class="truth-columns">
                    <div>
                        <h3>Chronological Truth Replay</h3>
                        <ol class="truth-timeline">
                            ${view.truth.truthEvents.map(ev => `
                                <li class="${ev.isFatal ? 'is-fatal-step' : (ev.isRedTurn ? 'is-red-step' : '')}">
                                    <span class="tl-time">${escapeHtml(ev.timestamp)} · ${escapeHtml(ev.room)}</span>
                                    <p>${escapeHtml(ev.summary)}</p>
                                </li>
                            `).join('')}
                        </ol>
                    </div>
                    <div>
                        <h3>Who Held the Decisive Clues</h3>
                        ${view.truth.decisiveWitnesses.length > 0 ? `
                            <ul class="witness-receipts">
                                ${view.truth.decisiveWitnesses.map(w => `
                                    <li><strong>${escapeHtml(w.witnessName)}</strong>${w.clues.map(c => `<p>${escapeHtml(c)}</p>`).join('')}</li>
                                `).join('')}
                            </ul>
                        ` : '<p class="muted-copy">No direct sightings logged, pure social deduction!</p>'}
                    </div>
                </div>
                <div class="truth-footer">
                    <button type="button" class="rh-btn is-primary is-lg" data-action="new-game">Start a Brand-New Mystery</button>
                </div>
            </section>
        `}
    `;
}
