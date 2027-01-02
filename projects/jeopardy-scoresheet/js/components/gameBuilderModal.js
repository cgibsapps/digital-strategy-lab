/**
 * Create Party Game Wizard:
 *   Mode 1 (Default): Preloaded 30 Theme Bank (594 Hidden Categories, 5,940 Verified Clues)
 *     - Displays themes and desired difficulty only (never reveals hidden category names beforehand)
 *     - Deals 12 random categories across Round 1 and Round 2 with no repeats during the session
 *   Mode 2 (Optional): Custom AI Board via Cloudflare Workers AI
 *     - Clearly explains when and how to use it for niche custom topics
 * + Live Multiplayer Room Lobby & Inline SVG QR Code Modal
 */

import { escapeHtml } from './scoreboardStrip.js';
import {
    THEME_MANIFEST,
    BANK_TOTALS,
    DIFFICULTY_LABELS,
    getSessionUsedCategoryIds,
    getThemeUsedCount,
    estimatePoolSummary
} from '../data/themeBank.js';
import { renderQrSvg } from '../utils/qrRenderer.js';

function diffClass(diff) {
    return String(diff || 'medium').toLowerCase().replace(/\s+/g, '-');
}

export function renderGameBuilderModal(container, builderState) {
    if (!container) return;

    const mode = builderState.mode === 'custom-ai' ? 'custom-ai' : 'bank';
    const titleVal = builderState.title || 'Living Room Jeopardy Night';
    const playerCount = builderState.playerCount || 6;
    const createLiveRoom = Boolean(builderState.createLiveRoom);

    const sharedConfigHtml = `
        <div class="builder-config-bar">
            <label class="field-group is-grow">
                <span>Game Night Title</span>
                <input type="text" id="builderGameTitle" class="field-input" value="${escapeHtml(titleVal)}" placeholder="Friday Night Jeopardy">
            </label>
            <label class="field-group">
                <span>Players / Teams</span>
                <select id="builderPlayerCount" class="field-select">
                    ${[2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}" ${playerCount === n ? 'selected' : ''}>${n} Players</option>`).join('')}
                </select>
            </label>
            <label class="toggle-chip builder-live-toggle">
                <input type="checkbox" id="builderCreateRoomToggle" ${createLiveRoom ? 'checked' : ''}>
                <span>Create Live Phone Buzzer Room</span>
            </label>
        </div>
    `;

    const modeSwitcherHtml = `
        <div class="builder-mode-tabs" role="tablist" aria-label="Board source mode">
            <button
                type="button"
                class="builder-mode-tab ${mode === 'bank' ? 'is-active' : ''}"
                data-action="builder-set-mode"
                data-mode="bank"
                role="tab"
                aria-selected="${mode === 'bank'}"
            >
                <strong>Preloaded Trivia Bank</strong>
                <span>${BANK_TOTALS.themeCount} themes &middot; ${BANK_TOTALS.clueCount.toLocaleString()} ready questions (Instant)</span>
            </button>
            <button
                type="button"
                class="builder-mode-tab ${mode === 'custom-ai' ? 'is-active' : ''}"
                data-action="builder-set-mode"
                data-mode="custom-ai"
                role="tab"
                aria-selected="${mode === 'custom-ai'}"
            >
                <strong>Custom AI Topics (Optional)</strong>
                <span>Write brand new clues live for niche topics or inside jokes</span>
            </button>
        </div>
    `;

    let bodyHtml = '';

    if (mode === 'bank') {
        const search = (builderState.search || '').trim().toLowerCase();
        const selectedThemeIds = builderState.selectedThemeIds || [];
        const selectedSet = new Set(selectedThemeIds);
        const globalDiff = builderState.globalDifficulty || 'mixed';
        const boardVibe = builderState.boardVibe || 'all';
        const overrides = builderState.themeDifficultyOverrides || {};
        const usedSet = getSessionUsedCategoryIds();
        const summary = estimatePoolSummary(selectedThemeIds, globalDiff, overrides, boardVibe);

        const filteredThemes = THEME_MANIFEST.filter(t => {
            if (!search) return true;
            const hay = `${t.number} ${t.name} ${t.description}`.toLowerCase();
            return hay.includes(search);
        });

        const selectedChips = selectedThemeIds
            .map(id => THEME_MANIFEST.find(t => t.themeId === id))
            .filter(Boolean)
            .map(t => {
                const ov = overrides[t.themeId] || '';
                const usedHere = getThemeUsedCount(t.themeId, usedSet);
                const freshHere = Math.max(0, t.categoryCount - usedHere);
                return `
                    <div class="selected-theme-chip">
                        <div class="selected-theme-chip-top">
                            <span class="slot-num">#${t.number}</span>
                            <span class="selected-theme-name">${escapeHtml(t.name)}</span>
                            <button type="button" class="chip-remove-btn" data-action="builder-toggle-theme" data-theme-id="${t.themeId}" title="Remove theme" aria-label="Remove ${escapeHtml(t.name)}">&times;</button>
                        </div>
                        <div class="selected-theme-chip-controls">
                            <span class="muted-tiny">${freshHere} fresh hidden</span>
                            <select class="theme-diff-select" data-action="builder-theme-diff" data-theme-id="${t.themeId}" aria-label="Desired difficulty for ${escapeHtml(t.name)}">
                                <option value="" ${ov === '' ? 'selected' : ''}>Use board setting (${escapeHtml(DIFFICULTY_LABELS[globalDiff] || 'Balanced Mix')})</option>
                                <option value="easy" ${ov === 'easy' ? 'selected' : ''}>Easy</option>
                                <option value="medium" ${ov === 'medium' ? 'selected' : ''}>Medium</option>
                                <option value="hard" ${ov === 'hard' ? 'selected' : ''}>Hard</option>
                                <option value="very hard" ${ov === 'very hard' ? 'selected' : ''}>Very Hard</option>
                            </select>
                        </div>
                    </div>
                `;
            }).join('');

        const themeCards = filteredThemes.map(t => {
            const isPicked = selectedSet.has(t.themeId);
            const usedHere = getThemeUsedCount(t.themeId, usedSet);
            const freshHere = Math.max(0, t.categoryCount - usedHere);
            const ov = overrides[t.themeId];
            const activeDiffLabel = ov ? DIFFICULTY_LABELS[ov] : '';

            return `
                <button
                    type="button"
                    class="theme-pick-card ${isPicked ? 'is-selected' : ''} ${freshHere === 0 ? 'is-exhausted' : ''}"
                    data-action="builder-toggle-theme"
                    data-theme-id="${t.themeId}"
                    aria-pressed="${isPicked}"
                >
                    <div class="cat-pick-top">
                        <span class="theme-num-pill">Theme ${t.number}</span>
                        <span class="fresh-count-pill ${freshHere === 0 ? 'is-empty' : ''}">
                            ${usedHere > 0 ? `${freshHere} of ${t.categoryCount} fresh` : `${t.categoryCount} hidden`}
                        </span>
                    </div>
                    <strong>${escapeHtml(t.name)}</strong>
                    <span class="cat-pick-hint">${escapeHtml(t.description)}</span>
                    <div class="theme-card-foot">
                        <span>${t.clueCount} questions loaded</span>
                        ${activeDiffLabel ? `<span class="diff-badge is-${diffClass(ov)}">${escapeHtml(activeDiffLabel)}</span>` : (isPicked ? '<span class="picked-check">Selected</span>' : '')}
                    </div>
                </button>
            `;
        }).join('');

        const canLaunch = selectedThemeIds.length >= 1 && !builderState.isGenerating;
        let poolNotice = '';
        if (selectedThemeIds.length === 0) {
            poolNotice = 'Pick at least 1 theme below. Categories stay hidden until the board deals at random.';
        } else if (summary.freshInThemes < 12) {
            poolNotice = `Only ${summary.freshInThemes} unplayed categories remain in your chosen themes this session. Add another theme or reset session history so nothing repeats.`;
        } else if (globalDiff !== 'mixed' && summary.estimatedExactMatch < 12) {
            poolNotice = `${summary.freshInThemes} fresh hidden categories available across ${summary.selectedThemeCount} themes. Exact ${DIFFICULTY_LABELS[globalDiff]} picks fill first, then neighboring difficulty tiers inside your chosen themes fill any remaining slots.`;
        } else {
            poolNotice = `${summary.freshInThemes} fresh hidden categories ready across ${summary.selectedThemeCount} themes. 12 random categories will be dealt without repeating anything played this session.`;
        }

        bodyHtml = `
            ${sharedConfigHtml}

            <div class="builder-prefs-strip">
                <div class="prefs-group">
                    <span class="field-label">Desired Difficulty (Applies to Selected Themes)</span>
                    <div class="filter-row">
                        ${['mixed', 'easy', 'medium', 'hard', 'very hard'].map(d => `
                            <button
                                type="button"
                                class="filter-pill ${globalDiff === d ? 'is-active' : ''}"
                                data-action="builder-set-diff"
                                data-diff="${d}"
                            >
                                ${escapeHtml(DIFFICULTY_LABELS[d])}
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div class="prefs-group">
                    <span class="field-label">Category Style Mix</span>
                    <div class="filter-row">
                        ${[
                            ['all', 'All Styles'],
                            ['classic', 'Classic Trivia'],
                            ['wildcard', 'Wildcard & Fun']
                        ].map(([val, label]) => `
                            <button
                                type="button"
                                class="filter-pill ${boardVibe === val ? 'is-active' : ''}"
                                data-action="builder-set-vibe"
                                data-vibe="${val}"
                            >
                                ${label}
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="builder-selected-tray">
                <div class="tray-head">
                    <div>
                        <strong>Selected Themes (${selectedThemeIds.length} of ${BANK_TOTALS.themeCount})</strong>
                        <span class="tray-mix">Session used: ${summary.sessionUsedTotal}/${BANK_TOTALS.categoryCount} hidden categories</span>
                    </div>
                    <div class="tray-quick-btns">
                        <button type="button" class="btn-outline btn-sm" data-action="builder-quick-themes" data-preset="all30">All 30 Themes</button>
                        <button type="button" class="btn-outline btn-sm" data-action="builder-quick-themes" data-preset="random6">Random 6</button>
                        <button type="button" class="btn-outline btn-sm" data-action="builder-quick-themes" data-preset="pop">Pop &amp; Culture</button>
                        <button type="button" class="btn-outline btn-sm" data-action="builder-quick-themes" data-preset="world">World &amp; Science</button>
                        <button type="button" class="btn-outline btn-sm" data-action="builder-quick-themes" data-preset="brainy">Brainy Mix</button>
                        ${summary.sessionUsedTotal > 0 ? `<button type="button" class="btn-outline btn-sm" data-action="builder-reset-session" title="Allow previously dealt categories from this session again">Reset Session</button>` : ''}
                        <button type="button" class="btn-ghost-danger btn-sm" data-action="builder-clear-themes">Clear</button>
                    </div>
                </div>
                ${selectedThemeIds.length
                    ? `<div class="selected-themes-grid">${selectedChips}</div>`
                    : `<div class="selected-themes-empty">No themes selected yet. Click any theme card below or use a Quick Pick preset above. Individual category names stay hidden until the game starts.</div>`}
            </div>

            <div class="builder-filter-bar">
                <input
                    type="search"
                    id="builderSearchInput"
                    class="field-input"
                    value="${escapeHtml(builderState.search || '')}"
                    placeholder="Search 30 themes (History, Music, Space, Food, Crime, Spies, Weather)..."
                >
                <span class="muted-small">Categories stay hidden until deal time</span>
            </div>

            <div class="builder-catalog-grid is-theme-grid">
                ${themeCards || '<div class="empty-cell">No themes match your search filter.</div>'}
            </div>

            ${builderState.isGenerating ? `
                <div class="builder-loading-bar">
                    <span class="spinner-dot"></span>
                    <span>${escapeHtml(builderState.statusMessage || 'Loading selected theme files and dealing 12 random categories...')}</span>
                </div>
            ` : ''}

            <div class="modal-footer-actions">
                <span class="muted-small">${escapeHtml(poolNotice)}</span>
                <div class="modal-footer-right">
                    <button type="button" class="btn-outline" data-action="close-modal">Cancel</button>
                    <button type="button" class="btn-primary" data-action="builder-launch-bank" ${canLaunch ? '' : 'disabled'}>
                        ${builderState.isGenerating ? 'Dealing Board...' : 'Deal Random Board & Start Game'}
                    </button>
                </div>
            </div>
        `;
    } else {
        // Mode 2: Optional Custom AI Board
        const aiDiff = builderState.aiDifficulty || 'mixed';
        const aiTopicsText = builderState.aiTopicsText || '';
        const parsedTopics = aiTopicsText
            .split(/[\r\n,]+/)
            .map(s => s.trim())
            .filter(Boolean)
            .slice(0, 12);
        const canLaunchAi = parsedTopics.length >= 1 && !builderState.isGenerating;

        bodyHtml = `
            ${sharedConfigHtml}

            <div class="ai-explainer-card">
                <div class="ai-explainer-head">
                    <strong>When to Use Custom AI Mode (and Why You Probably Do Not Need It)</strong>
                    <button type="button" class="btn-outline btn-sm" data-action="builder-set-mode" data-mode="bank">Back to 30 Preloaded Themes</button>
                </div>
                <p>
                    You already have <strong>${BANK_TOTALS.themeCount} themes, ${BANK_TOTALS.categoryCount} hidden categories, and ${BANK_TOTALS.clueCount.toLocaleString()} prewritten questions</strong> loaded in the Preloaded Bank. Those deal immediately with no waiting and no repeat categories during your session.
                </p>
                <p>
                    <strong>Only use Custom AI Mode if you do not see enough themes you like or want a niche custom subject</strong> (such as hometown trivia, friend group inside jokes, or a specific TV show).
                </p>
                <div class="ai-how-box">
                    <strong>How Custom AI Mode Works:</strong>
                    <ol>
                        <li>Type 1 to 12 custom topics below and pick your desired difficulty level.</li>
                        <li>When you launch, the app sends your topics to Cloudflare Workers AI (two parallel Llama 3.3 70B calls) to invent 12 short board categories, 60 scaled clues, and a Final Jeopardy clue live.</li>
                        <li>Live AI writing takes roughly 5 to 12 seconds on the deployed site. If you test locally offline, any slots AI cannot reach fill automatically from the local trivia bank.</li>
                    </ol>
                </div>
            </div>

            <div class="builder-prefs-strip">
                <div class="prefs-group">
                    <span class="field-label">Desired Difficulty for Custom AI Clues</span>
                    <div class="filter-row">
                        ${['mixed', 'easy', 'medium', 'hard', 'very hard'].map(d => `
                            <button
                                type="button"
                                class="filter-pill ${aiDiff === d ? 'is-active' : ''}"
                                data-action="builder-set-ai-diff"
                                data-diff="${d}"
                            >
                                ${escapeHtml(DIFFICULTY_LABELS[d])}
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div class="prefs-group">
                    <span class="field-label">Quick Example Starters</span>
                    <div class="tray-quick-btns">
                        <button type="button" class="btn-outline btn-sm" data-action="builder-ai-preset" data-preset="hometown">Hometown &amp; Travel</button>
                        <button type="button" class="btn-outline btn-sm" data-action="builder-ai-preset" data-preset="niche">Niche Pop Culture</button>
                        <button type="button" class="btn-ghost-danger btn-sm" data-action="builder-ai-preset" data-preset="clear">Clear</button>
                    </div>
                </div>
            </div>

            <label class="field-group ai-topics-field">
                <span>Your Custom Topics (Enter 1 to 12 topics, one per line or comma separated; AI will expand fewer than 12 into a full 12 category board)</span>
                <textarea
                    id="builderAiTopicsInput"
                    class="field-textarea"
                    rows="5"
                    placeholder="Example:&#10;Washington DC Neighborhoods&#10;2000s NBA Draft Busts&#10;90s Cartoons&#10;Coffee Shop Orders&#10;Classic Video Game Soundtracks"
                >${escapeHtml(aiTopicsText)}</textarea>
            </label>

            ${builderState.isGenerating ? `
                <div class="builder-loading-bar">
                    <span class="spinner-dot"></span>
                    <span>${escapeHtml(builderState.statusMessage || 'Asking Cloudflare Workers AI for 12 custom categories and 60 clues...')}</span>
                </div>
            ` : ''}

            <div class="modal-footer-actions">
                <span class="muted-small">
                    ${parsedTopics.length ? `Detected ${parsedTopics.length} custom topic${parsedTopics.length === 1 ? '' : 's'} (target: ${escapeHtml(DIFFICULTY_LABELS[aiDiff])}).` : 'Enter at least 1 custom topic above, or switch back to the 30 preloaded themes.'}
                </span>
                <div class="modal-footer-right">
                    <button type="button" class="btn-outline" data-action="close-modal">Cancel</button>
                    <button type="button" class="btn-primary" data-action="builder-launch-ai" ${canLaunchAi ? '' : 'disabled'}>
                        ${builderState.isGenerating ? 'Writing Custom AI Board...' : 'Generate Custom AI Board'}
                    </button>
                </div>
            </div>
        `;
    }

    container.innerHTML = `
        <div class="export-modal-head">
            <div>
                <h2>Create Jeopardy! Party Game</h2>
                <p class="panel-sub">Pick themes and your desired difficulty. Individual categories stay hidden and deal at random with no repeats during your session.</p>
            </div>
            <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close Game Builder">&times;</button>
        </div>

        ${modeSwitcherHtml}
        ${bodyHtml}
    `;
}

export function renderRoomLobbyModal(container, state, liveRoom) {
    if (!container) return;

    const baseUrl = window.location.origin + window.location.pathname;
    const code = liveRoom?.code || '';
    const joinUrl = code ? `${baseUrl}?room=${encodeURIComponent(code)}` : '';
    const stageUrl = code ? `${baseUrl}?stage=${encodeURIComponent(code)}` : '';
    const qrSvg = joinUrl ? renderQrSvg(joinUrl, { dark: '#060a1c', light: '#ffffff', quiet: 3, ariaLabel: `QR code to join room ${code}` }) : '';

    if (!code) {
        container.innerHTML = `
            <div class="export-modal-head">
                <div>
                    <h2>Open Live Multiplayer Room</h2>
                    <p class="panel-sub">Turn your current board into a live room with phone buzzers, automatic score sync, and a spoiler free TV Stage link.</p>
                </div>
                <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close Room Modal">&times;</button>
            </div>
            <div class="lobby-empty-box">
                <p>No live room is open for this board yet. Launch a live room using your current <strong>${escapeHtml(state.episodeTitle)}</strong> board, or deal 12 fresh random categories from the 30 theme bank.</p>
                <div class="lobby-empty-actions">
                    <button type="button" class="btn-primary" data-action="start-room-from-current">Launch Live Room for Current Board</button>
                    <button type="button" class="btn-outline" data-action="open-game-builder">Pick Themes &amp; Deal Random Board</button>
                </div>
            </div>
        `;
        return;
    }

    const joinedCount = state.players.filter(p => p.joined).length;
    const playerPills = state.players.map((p, idx) => `
        <div class="lobby-player-item ${p.joined ? 'is-joined' : ''}">
            <span class="pod-conn-dot ${p.joined ? 'is-live' : ''}"></span>
            <strong>${escapeHtml(p.name)}</strong>
            <span class="muted-small">${p.joined ? 'Joined on phone' : `Open slot #${idx + 1}`}</span>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="export-modal-head">
            <div>
                <h2>Live Party Room: <span class="gold-code">${escapeHtml(code)}</span></h2>
                <p class="panel-sub">Friends scan the QR code or open the Player Link on their phone to add themselves and buzz in. Cast the Stage Link to a living room TV.</p>
            </div>
            <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close Room Lobby">&times;</button>
        </div>

        <div class="lobby-grid">
            <div class="lobby-qr-card">
                <div class="qr-frame">${qrSvg}</div>
                <div class="lobby-code-readout">ROOM CODE: <strong>${escapeHtml(code)}</strong></div>
                <span class="muted-small">Auto expires in 24 hours via JEOPARDY_KV</span>
            </div>

            <div class="lobby-links-col">
                <div class="lobby-link-block">
                    <span class="field-label">1. Player Buzzer Link (Send to Friends)</span>
                    <div class="copy-link-row">
                        <input type="text" class="field-input mono" value="${escapeHtml(joinUrl)}" readonly>
                        <button type="button" class="btn-primary btn-sm" data-action="copy-text" data-text="${escapeHtml(joinUrl)}" data-msg="Copied Player Join Link!">Copy Link</button>
                    </div>
                </div>

                <div class="lobby-link-block">
                    <span class="field-label">2. TV / Projector Stage View (Spoiler Free Big Screen)</span>
                    <div class="copy-link-row">
                        <input type="text" class="field-input mono" value="${escapeHtml(stageUrl)}" readonly>
                        <button type="button" class="btn-outline btn-sm" data-action="copy-text" data-text="${escapeHtml(stageUrl)}" data-msg="Copied TV Stage Link!">Copy</button>
                        <a href="${escapeHtml(stageUrl)}" target="_blank" rel="noopener" class="btn-outline btn-sm">Open TV View</a>
                    </div>
                </div>

                <div class="lobby-roster-box">
                    <div class="lobby-roster-head">
                        <strong>Player Roster (${joinedCount} of ${state.players.length} Joined on Phone)</strong>
                        <span class="muted-small">Players can claim open slots or rename themselves</span>
                    </div>
                    <div class="lobby-roster-grid">${playerPills}</div>
                </div>
            </div>
        </div>

        <div class="modal-footer-actions">
            <button type="button" class="btn-ghost-danger" data-action="disconnect-room">Disconnect Live Room</button>
            <div class="modal-footer-right">
                <button type="button" class="btn-primary" data-action="close-modal">Return to Host Board</button>
            </div>
        </div>
    `;
}
