import { DURATIONS, WEATHERS, ENERGIES } from '../data/questsData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderGrassControls(container, state) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="grassCtrlHead" class="panel-title">1. Match Your Current Break</h2>
            <button type="button" class="btn-primary" data-action="reroll-quest">Reroll Side Quest</button>
        </div>

        <div class="ctrl-stack">
            <div class="ctrl-line" role="group" aria-label="Available minutes">
                <span class="ctrl-lbl">Time Window</span>
                ${DURATIONS.map(d => `
                    <button type="button" class="chip-btn" data-minutes="${d.id}" aria-pressed="${state.minutes === d.id ? 'true' : 'false'}">${escapeHtml(d.label)}</button>
                `).join('')}
            </div>

            <div class="ctrl-line" role="group" aria-label="Weather outside">
                <span class="ctrl-lbl">Weather</span>
                ${WEATHERS.map(w => `
                    <button type="button" class="chip-btn" data-weather="${escapeHtml(w.id)}" aria-pressed="${state.weather === w.id ? 'true' : 'false'}">${escapeHtml(w.label)}</button>
                `).join('')}
            </div>

            <div class="ctrl-line" role="group" aria-label="Energy level">
                <span class="ctrl-lbl">Energy Level</span>
                ${ENERGIES.map(e => `
                    <button type="button" class="chip-btn" data-energy="${escapeHtml(e.id)}" aria-pressed="${state.energy === e.id ? 'true' : 'false'}">${escapeHtml(e.label)}</button>
                `).join('')}
            </div>
        </div>
    `;
}
