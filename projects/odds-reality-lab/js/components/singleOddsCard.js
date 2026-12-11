import {
    formatAmerican,
    americanToImpliedProb,
    americanToDecimal,
    formatProbabilityPct,
    formatOneIn
} from '../utils/oddsMath.js';

export function renderSingleOddsCard(container, state) {
    if (!container) return;

    const odds = state.singleOdds;
    const implied = americanToImpliedProb(odds);
    const fairProb = Math.max(0.01, Math.min(0.98, implied / 1.045));
    const payout = state.stake * americanToDecimal(odds);
    const profit = payout - state.stake;

    const presets = [-1000, -400, -200, -110, 100, 250, 500, 1000];

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="singleOddsHead" class="panel-title">1. Single-Odds Decoder (-1000 to +1000)</h2>
            <span class="badge ${odds < 0 ? 'badge-blue' : 'badge-amber'}">${odds < 0 ? 'Favorite' : 'Underdog'}</span>
        </div>

        <div class="slider-row">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:0.35rem;">
                <label for="singleOddsRange" style="font-size:0.82rem;font-weight:700;">American Odds Slider (-1000 to +1000)</label>
                <strong id="singleOddsDisplay" style="font-size:1.05rem;color:var(--accent);">${formatAmerican(odds)}</strong>
            </div>
            <input type="range" id="singleOddsRange" min="-1000" max="1000" step="10" value="${odds}">
            <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-muted);margin-top:0.2rem;">
                <span>-1000 (Huge Favorite)</span>
                <span>-110 / +100 (Even)</span>
                <span>+1000 (Big Longshot)</span>
            </div>
        </div>

        <div class="quick-odds" role="group" aria-label="Quick odds presets">
            ${presets.map(val => `
                <button type="button" class="chip-btn" data-quick-odds="${val}" aria-pressed="${odds === val ? 'true' : 'false'}">${formatAmerican(val)}</button>
            `).join('')}
        </div>

        <div class="odds-hero">
            <div>
                <div class="oh-lbl">Implied Win %</div>
                <div class="oh-val">${formatProbabilityPct(implied)}</div>
                <div class="oh-sub">${formatOneIn(implied)}</div>
            </div>
            <div>
                <div class="oh-lbl">Est. True % (No Vig)</div>
                <div class="oh-val">${formatProbabilityPct(fairProb)}</div>
                <div class="oh-sub">House takes ~4.5% edge</div>
            </div>
            <div>
                <div class="oh-lbl">$${state.stake} Bet Returns</div>
                <div class="oh-val">$${payout.toFixed(2)}</div>
                <div class="oh-sub">+$${profit.toFixed(2)} profit</div>
            </div>
        </div>

        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
            <label for="stakeInput" style="font-size:0.8rem;font-weight:700;">Sample Stake ($):</label>
            <input id="stakeInput" type="number" min="1" max="10000" value="${state.stake}" class="field-input" style="width:95px;">
            <button type="button" class="btn-secondary" data-action="add-single-to-parlay" ${state.legs.length >= 25 ? 'disabled' : ''}>+ Add ${formatAmerican(odds)} to Parlay</button>
        </div>
    `;
}
