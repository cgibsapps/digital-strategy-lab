import { LEAGUE_IMPACTS } from '../data/impactData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderGuessPanel(container, state) {
    if (!container) return;
    const lg = LEAGUE_IMPACTS[state.leagueId] || LEAGUE_IMPACTS.nfl;

    const sportBtns = Object.values(LEAGUE_IMPACTS).map(item => `
        <button type="button" class="chip-btn" data-sport="${escapeHtml(item.id)}" aria-pressed="${state.leagueId === item.id ? 'true' : 'false'}">${escapeHtml(item.label)}</button>
    `).join('');

    const slidersHtml = lg.factors.map(f => `
        <div class="guess-card">
            <div class="guess-top">
                <label for="guess_${f.key}">${escapeHtml(f.name)}</label>
                <span id="val_${f.key}" class="guess-pct">${state.guesses[f.key]}%</span>
            </div>
            <input type="range" id="guess_${f.key}" data-guess-key="${f.key}" min="0" max="70" step="1" value="${state.guesses[f.key]}">
            <div style="font-size:0.73rem;color:var(--text-muted);margin-top:0.25rem;">
                Guess what % of ${escapeHtml(lg.label.split(' ')[0])} games are meaningfully swung by this factor.
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="guessHead" class="panel-title">1. Pick a League &amp; Log Your Gut Guess First</h2>
            <span class="badge badge-slate">${escapeHtml(lg.sampleNote)}</span>
        </div>

        <div class="sport-pills" role="group" aria-label="League selector">
            ${sportBtns}
        </div>

        <div class="sliders-grid">
            ${slidersHtml}
        </div>

        <div style="display:flex;gap:0.65rem;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn-primary" data-action="reveal-reality">
                ${state.revealed ? 'Update Comparison Chart' : 'Reveal Data Reality'}
            </button>
            <button type="button" class="btn-ghost" data-action="reset-guesses">Reset Sliders</button>
        </div>
    `;
}
