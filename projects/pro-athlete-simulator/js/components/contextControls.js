import { SPORTS_PROFILES, CONTEXT_OPTIONS } from '../data/athleteData.js';
import { escapeHtml } from '../utils/athleteMath.js';

export function renderContextControls(container, state) {
    if (!container) return;
    const sport = SPORTS_PROFILES[state.sportId] || SPORTS_PROFILES.basketball;

    const sportBtns = Object.values(SPORTS_PROFILES).map(s => `
        <button type="button" class="chip-btn" data-sport="${escapeHtml(s.id)}" aria-pressed="${state.sportId === s.id ? 'true' : 'false'}">${escapeHtml(s.label)}</button>
    `).join('');

    const makeSelect = (key, label) => `
        <div>
            <label class="field-label" for="ctx_${key}">${escapeHtml(label)}</label>
            <select id="ctx_${key}" class="field-select" data-ctx="${key}">
                ${CONTEXT_OPTIONS[key].map(opt => `
                    <option value="${escapeHtml(opt.id)}" ${state[key] === opt.id ? 'selected' : ''}>${escapeHtml(opt.label)}</option>
                `).join('')}
            </select>
        </div>
    `;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="ctxHead" class="panel-title">1. Choose Sport &amp; Starting Context (The Hidden Playing Field)</h2>
            <button type="button" class="btn-ghost" data-action="reset-athlete">Reset Defaults</button>
        </div>

        <div class="sport-row" role="group" aria-label="Sport selector">
            ${sportBtns}
        </div>

        <div class="sport-fact-strip">
            <div>
                <strong style="color:#93c5fd;">${escapeHtml(sport.label)} Youth Cost Reality:</strong> ${escapeHtml(sport.avgYouthCost)} &bull;
                Base HS-to-Pro Funnel: <strong>~${sport.baseHsToProPct}%</strong>
            </div>
            <div style="font-size:0.78rem;color:#cbd5e1;">${escapeHtml(sport.geoNote)}</div>
        </div>

        <div class="context-grid">
            ${makeSelect('income', 'Family Household Income')}
            ${makeSelect('geography', 'Where You Grow Up')}
            ${makeSelect('support', 'Family & Community Support')}
            ${makeSelect('genetics', 'Physical / Genetic Profile')}
            ${makeSelect('access', 'Year-Round Training Access')}
        </div>
    `;
}
