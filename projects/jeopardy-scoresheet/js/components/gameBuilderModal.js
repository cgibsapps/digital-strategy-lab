/**
 * Create Party Game Wizard (300 Categories: 100 Easy, 100 Medium, 100 Hard)
 * + Live Multiplayer Room Lobby & Inline SVG QR Code Modal
 */

import { escapeHtml } from './scoreboardStrip.js';
import { CATEGORIES_300, CATEGORY_TOPICS } from '../data/categories300.js';
import { renderQrSvg } from '../utils/qrRenderer.js';

export function renderGameBuilderModal(container, builderState) {
    if (!container) return;

    const search = (builderState.search || '').trim().toLowerCase();
    const diffFilter = builderState.difficulty || 'all';
    const topicFilter = builderState.topic || 'all';
    const selectedIds = builderState.selectedIds || [];
    const selectedSet = new Set(selectedIds);
    const selectedCats = selectedIds
        .map(id => CATEGORIES_300.find(c => c.id === id))
        .filter(Boolean);

    const filtered = CATEGORIES_300.filter(c => {
        if (diffFilter !== 'all' && c.difficulty !== diffFilter) return false;
        if (topicFilter !== 'all' && c.topic !== topicFilter) return false;
        if (search) {
            const hay = `${c.title} ${c.topic} ${c.hint} ${c.difficulty}`.toLowerCase();
            if (!hay.includes(search)) return false;
        }
        return true;
    });

    const topicOptions = [
        `<option value="all" ${topicFilter === 'all' ? 'selected' : ''}>All 10 Topics (300)</option>`,
        ...CATEGORY_TOPICS.map(t => `<option value="${escapeHtml(t)}" ${topicFilter === t ? 'selected' : ''}>${escapeHtml(t)}</option>`)
    ].join('');

    const r1Slots = [0, 1, 2, 3, 4, 5].map(i => {
        const c = selectedCats[i];
        return c
            ? `<button type="button" class="picked-slot is-filled" data-action="builder-toggle-cat" data-cat-id="${c.id}" title="Click to remove">
                   <span class="slot-num">R1.${i + 1}</span>
                   <span class="slot-title">${escapeHtml(c.title)}</span>
                   <span class="diff-dot is-${c.difficulty}"></span>
               </button>`
            : `<div class="picked-slot is-empty">R1.${i + 1} Empty</div>`;
    }).join('');

    const r2Slots = [6, 7, 8, 9, 10, 11].map(i => {
        const c = selectedCats[i];
        return c
            ? `<button type="button" class="picked-slot is-filled" data-action="builder-toggle-cat" data-cat-id="${c.id}" title="Click to remove">
                   <span class="slot-num">R2.${i - 5}</span>
                   <span class="slot-title">${escapeHtml(c.title)}</span>
                   <span class="diff-dot is-${c.difficulty}"></span>
               </button>`
            : `<div class="picked-slot is-empty">R2.${i - 5} Empty</div>`;
    }).join('');

    const catalogCards = filtered.map(c => {
        const isPicked = selectedSet.has(c.id);
        const disabled = !isPicked && selectedIds.length >= 12;
        return `
            <button
                type="button"
                class="cat-pick-card ${isPicked ? 'is-selected' : ''}"
                data-action="builder-toggle-cat"
                data-cat-id="${c.id}"
                ${disabled ? 'disabled' : ''}
            >
                <div class="cat-pick-top">
                    <span class="diff-badge is-${c.difficulty}">${c.difficulty.toUpperCase()}</span>
                    <span class="cat-topic-tag">${escapeHtml(c.topic)}</span>
                </div>
                <strong>${escapeHtml(c.title)}</strong>
                <span class="cat-pick-hint">${escapeHtml(c.hint)}</span>
            </button>
        `;
    }).join('');

    const canCreate = selectedIds.length === 12 && !builderState.isGenerating;
    const easyPicked = selectedCats.filter(c => c.difficulty === 'easy').length;
    const medPicked = selectedCats.filter(c => c.difficulty === 'medium').length;
    const hardPicked = selectedCats.filter(c => c.difficulty === 'hard').length;

    container.innerHTML = `
        <div class="export-modal-head">
            <div>
                <h2>Create Jeopardy! Party Game</h2>
                <p class="panel-sub">Pick 12 categories from 300 curated themes (100 Easy, 100 Medium, 100 Hard). Workers AI generates 60 fresh clues, answers on hover, and Final Jeopardy! with a live buzzer room link.</p>
            </div>
            <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close Game Builder">&times;</button>
        </div>

        <div class="builder-config-bar">
            <label class="field-group is-grow">
                <span>Game Night Title</span>
                <input type="text" id="builderGameTitle" class="field-input" value="${escapeHtml(builderState.title || 'Living Room Jeopardy Night')}" placeholder="Friday Night Jeopardy">
            </label>
            <label class="field-group">
                <span>Players / Teams</span>
                <select id="builderPlayerCount" class="field-select">
                    ${[2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}" ${builderState.playerCount === n ? 'selected' : ''}>${n} Players</option>`).join('')}
                </select>
            </label>
            <label class="toggle-chip builder-live-toggle">
                <input type="checkbox" id="builderCreateRoomToggle" ${builderState.createLiveRoom ? 'checked' : ''}>
                <span>Create Live Phone Buzzer Room</span>
            </label>
        </div>

        <div class="builder-selected-tray">
            <div class="tray-head">
                <div>
                    <strong>Selected Board (${selectedIds.length} / 12)</strong>
                    <span class="tray-mix">Easy: ${easyPicked} | Medium: ${medPicked} | Hard: ${hardPicked}</span>
                </div>
                <div class="tray-quick-btns">
                    <button type="button" class="btn-outline btn-sm" data-action="builder-quick-pick" data-mode="balanced">Balanced Mix (4/4/4)</button>
                    <button type="button" class="btn-outline btn-sm" data-action="builder-quick-pick" data-mode="crowd">Crowd Pleaser</button>
                    <button type="button" class="btn-outline btn-sm" data-action="builder-quick-pick" data-mode="brain">Brain Buster</button>
                    <button type="button" class="btn-outline btn-sm" data-action="builder-quick-pick" data-mode="surprise">Surprise 12</button>
                    <button type="button" class="btn-ghost-danger btn-sm" data-action="builder-clear-cats">Clear</button>
                </div>
            </div>
            <div class="tray-rounds">
                <div class="tray-round-col">
                    <span class="tray-round-label">Round 1: Jeopardy! (Slots 1 to 6)</span>
                    <div class="picked-slots-grid">${r1Slots}</div>
                </div>
                <div class="tray-round-col">
                    <span class="tray-round-label">Round 2: Double Jeopardy! (Slots 7 to 12)</span>
                    <div class="picked-slots-grid">${r2Slots}</div>
                </div>
            </div>
        </div>

        <div class="builder-filter-bar">
            <input
                type="search"
                id="builderSearchInput"
                class="field-input"
                value="${escapeHtml(builderState.search || '')}"
                placeholder="Search 300 categories (e.g., Film, Music, Space, Food, Wordplay)..."
            >
            <div class="filter-row">
                ${['all', 'easy', 'medium', 'hard'].map(d => `
                    <button type="button" class="filter-pill ${diffFilter === d ? 'is-active' : ''}" data-action="builder-set-diff" data-diff="${d}">
                        ${d === 'all' ? 'All (300)' : `${d[0].toUpperCase() + d.slice(1)} (100)`}
                    </button>
                `).join('')}
            </div>
            <select id="builderTopicSelect" class="field-select builder-topic-sel">${topicOptions}</select>
        </div>

        <div class="builder-catalog-grid">
            ${catalogCards || '<div class="empty-cell">No categories match your search filter.</div>'}
        </div>

        ${builderState.isGenerating ? `
            <div class="builder-loading-bar">
                <span class="spinner-dot"></span>
                <span>${escapeHtml(builderState.statusMessage || 'Generating 60 fresh clues and Final Jeopardy with Workers AI...')}</span>
            </div>
        ` : ''}

        <div class="modal-footer-actions">
            <span class="muted-small">Showing ${filtered.length} of 300 categories. Every clue stays editable after creation.</span>
            <div class="modal-footer-right">
                <button type="button" class="btn-outline" data-action="close-modal">Cancel</button>
                <button type="button" class="btn-primary" data-action="builder-launch" ${canCreate ? '' : 'disabled'}>
                    ${builderState.isGenerating ? 'Building Board...' : (selectedIds.length === 12 ? 'Generate Board & Create Game' : `Pick ${12 - selectedIds.length} More Categories`)}
                </button>
            </div>
        </div>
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
                <p>No live room is open for this board yet. Launch a live room using your current <strong>${escapeHtml(state.episodeTitle)}</strong> board, or pick 12 fresh categories in the Party Game Builder.</p>
                <div class="lobby-empty-actions">
                    <button type="button" class="btn-primary" data-action="start-room-from-current">Launch Live Room for Current Board</button>
                    <button type="button" class="btn-outline" data-action="open-game-builder">Pick 12 Categories &amp; Generate Board</button>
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
