import { escapeHtml } from '../utils/helpers.js';

export function renderDcItinerary(container, { route, matchCount, usedFallback }) {
    if (!container || !route) return;

    const cardsHtml = route.stops.map((s, idx) => `
        <article class="stop-card s${idx + 1}">
            <div class="stop-num">${escapeHtml(s.step)}</div>
            <h3 class="stop-name">${escapeHtml(s.name)}</h3>
            <p class="stop-note">${escapeHtml(s.note)}</p>
            <div class="stop-tip"><strong>Local Tip:</strong> ${escapeHtml(s.tip)}</div>
        </article>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="dcItinHead" class="panel-title">2. Your Curated 3-Stop DC Loop</h2>
            <span class="badge badge-blue">${usedFallback ? 'Closest Match in DC' : `${matchCount} matching route${matchCount === 1 ? '' : 's'}`}</span>
        </div>

        <div class="itin-hero">
            <div>
                <p class="itin-eyebrow">${escapeHtml(route.metro)} &bull; Quadrant: ${escapeHtml(route.quadrant.toUpperCase())}</p>
                <h3 class="itin-title">${escapeHtml(route.title)}</h3>
                <p class="itin-vibe">${escapeHtml(route.vibe)}</p>
            </div>
            <span class="badge badge-green">Zero Monuments Required</span>
        </div>

        <div class="stops-grid">
            ${cardsHtml}
        </div>

        <div class="action-strip">
            <button type="button" class="btn-primary" id="copyFriendTextBtn">Copy Text-to-a-Friend Plan</button>
            <button type="button" class="btn-secondary" data-action="reroll">Spin Another DC Loop</button>
        </div>
    `;
}
