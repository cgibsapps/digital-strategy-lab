import { MOODS, QUADRANTS } from '../data/dcRoutes.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderDcControls(container, state) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="dcCtrlHead" class="panel-title">1. Dial In Your Weekend Vibe</h2>
            <button type="button" class="btn-primary" data-action="reroll">Reroll Weekend Plan</button>
        </div>

        <div class="filter-stack">
            <div class="filter-line" role="group" aria-label="Weekend mood">
                <span class="filter-lbl">Mood</span>
                ${MOODS.map(m => `
                    <button type="button" class="chip-btn" data-mood="${escapeHtml(m.id)}" aria-pressed="${state.mood === m.id ? 'true' : 'false'}">${escapeHtml(m.label)}</button>
                `).join('')}
            </div>
            <div class="filter-line" role="group" aria-label="DC quadrant">
                <span class="filter-lbl">Quadrant</span>
                ${QUADRANTS.map(q => `
                    <button type="button" class="chip-btn" data-quad="${escapeHtml(q.id)}" aria-pressed="${state.quadrant === q.id ? 'true' : 'false'}">${escapeHtml(q.label)}</button>
                `).join('')}
            </div>
        </div>
    `;
}
