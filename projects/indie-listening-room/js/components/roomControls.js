import { ACTIVITIES, ENERGIES } from '../data/cratePicks.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderRoomControls(container, state) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="roomCtrlHead" class="panel-title">1. Set the Room Vibe</h2>
            <button type="button" class="weird-btn" data-action="weird-pick">Give Me Something Weird</button>
        </div>

        <div class="ctrl-stack">
            <div class="ctrl-line" role="group" aria-label="Listening activity">
                <span class="ctrl-lbl">Right Now</span>
                ${ACTIVITIES.map(a => `
                    <button type="button" class="chip-btn" data-activity="${escapeHtml(a.id)}" aria-pressed="${!state.weirdOnly && state.activity === a.id ? 'true' : 'false'}">${escapeHtml(a.label)}</button>
                `).join('')}
            </div>

            <div class="ctrl-line" role="group" aria-label="Energy level">
                <span class="ctrl-lbl">Energy Level</span>
                ${ENERGIES.map(e => `
                    <button type="button" class="chip-btn" data-energy="${escapeHtml(e.id)}" aria-pressed="${!state.weirdOnly && state.energy === e.id ? 'true' : 'false'}">${escapeHtml(e.label)}</button>
                `).join('')}
            </div>
        </div>
    `;
}
