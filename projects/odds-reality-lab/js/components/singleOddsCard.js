import {
    formatAmerican,
    americanToImpliedProb,
    americanToDecimal,
    getLegTrueProb,
    getLegSpectrumMeta,
    formatProbabilityPct,
    formatOneIn
} from '../utils/oddsMath.js';

const PRESETS = [-2000, -1000, -400, -110, 100, 400, 1000, 2000];

export function oddsToSliderVal(odds) {
    if (odds <= -100) return Math.max(-1900, Math.min(-5, odds + 100));
    return Math.max(0, Math.min(1900, odds - 100));
}

export function sliderValToOdds(sliderVal) {
    const v = Math.round(Number(sliderVal));
    if (!Number.isFinite(v)) return -110;
    if (v < 0) return Math.max(-2000, v - 100);
    return Math.min(2000, v + 100);
}

export function renderSingleOddsCard(container, state) {
    if (!container) return;

    const odds = state.singleOdds;
    const sliderVal = oddsToSliderVal(odds);

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="singleOddsHead" class="panel-title">1. Single-Odds Decoder (-2000 to +2000)</h2>
            <span id="singleOddsBadge" class="badge ${odds < 0 ? 'badge-blue' : 'badge-amber'}">${odds < 0 ? 'Favorite' : 'Underdog'}</span>
        </div>

        <form id="singleOddsForm" class="odds-input-bar" novalidate>
            <label for="singleOddsInput" class="field-label" style="margin:0;">Type Exact Odds:</label>
            <input
                id="singleOddsInput"
                type="text"
                inputmode="text"
                class="field-input odds-type-input"
                value="${formatAmerican(odds)}"
                placeholder="-115 or +1450"
                aria-describedby="singleOddsHint"
            >
            <button type="submit" class="btn-secondary">Decode</button>
            <button type="button" id="addSingleToParlayBtn" class="btn-primary" data-action="add-single-to-parlay" ${state.legs.length >= 25 ? 'disabled' : ''}>
                + Add ${formatAmerican(odds)} to Parlay
            </button>
        </form>
        <div id="singleOddsHint" class="odds-hint">
            Enter any American odds from <strong>-2000 to -100</strong> (favorites) or <strong>+100 to +2000</strong> (underdogs), or use the slider below.
        </div>

        <div class="slider-row">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:0.35rem;">
                <label for="singleOddsRange" style="font-size:0.82rem;font-weight:700;">American Odds Slider (-2000 to +2000)</label>
                <strong id="singleOddsDisplay" style="font-size:1.05rem;color:var(--accent);">${formatAmerican(odds)}</strong>
            </div>
            <input type="range" id="singleOddsRange" min="-1900" max="1900" step="5" value="${sliderVal}">
            <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-muted);margin-top:0.2rem;">
                <span>-2000 (Extreme Favorite)</span>
                <span>-105 / +100 (Even)</span>
                <span>+2000 (Massive Longshot)</span>
            </div>
        </div>

        <div class="quick-odds" role="group" aria-label="Quick odds presets">
            ${PRESETS.map(val => `
                <button type="button" class="chip-btn" data-quick-odds="${val}" aria-pressed="${odds === val ? 'true' : 'false'}">${formatAmerican(val)}</button>
            `).join('')}
        </div>

        <div class="odds-hero">
            <div>
                <div class="oh-lbl">Implied Win %</div>
                <div id="ohImpliedPct" class="oh-val"></div>
                <div id="ohImpliedOneIn" class="oh-sub"></div>
            </div>
            <div>
                <div class="oh-lbl">Est. True % (No Vig)</div>
                <div id="ohFairPct" class="oh-val"></div>
                <div id="ohEdgeSub" class="oh-sub"></div>
            </div>
            <div>
                <div id="ohStakeLbl" class="oh-lbl"></div>
                <div id="ohPayoutVal" class="oh-val"></div>
                <div id="ohProfitSub" class="oh-sub"></div>
            </div>
        </div>

        <div id="breakEvenStrip" class="breakeven-strip"></div>

        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
            <label for="stakeInput" style="font-size:0.8rem;font-weight:700;">Sample Stake ($):</label>
            <input id="stakeInput" type="number" min="1" max="10000" value="${state.stake}" class="field-input" style="width:95px;">
        </div>

        <p class="section-disclaimer">
            <strong>Educational Math Only (Not Betting Advice):</strong> Implied probabilities and break-even rates are hypothetical illustrations showing why winning is harder than payout numbers suggest. Gambling problem? Call or text <a href="tel:18004262537">1-800-GAMBLER</a> or see <a href="#gamblingHelpSection">free 24/7 support</a>.
        </p>
    `;

    updateSingleOddsCard(container, state, { syncInput: true, syncSlider: true });
}

export function updateSingleOddsCard(container, state, { syncInput = true, syncSlider = true, errorMsg = '' } = {}) {
    if (!container) return;

    const odds = state.singleOdds;
    const implied = americanToImpliedProb(odds);
    const fairProb = getLegTrueProb(odds);
    const spectrum = getLegSpectrumMeta(odds);
    const payout = state.stake * americanToDecimal(odds);
    const profit = payout - state.stake;

    const badge = container.querySelector('#singleOddsBadge');
    if (badge) {
        badge.className = `badge ${odds < 0 ? 'badge-blue' : 'badge-amber'}`;
        badge.textContent = `${odds < 0 ? 'Favorite' : 'Underdog'} • ${spectrum.tier}`;
    }

    const display = container.querySelector('#singleOddsDisplay');
    if (display) display.textContent = formatAmerican(odds);

    const addBtn = container.querySelector('#addSingleToParlayBtn');
    if (addBtn) {
        addBtn.textContent = `+ Add ${formatAmerican(odds)} to Parlay`;
        addBtn.disabled = state.legs.length >= 25;
    }

    if (syncSlider) {
        const range = container.querySelector('#singleOddsRange');
        if (range) range.value = String(oddsToSliderVal(odds));
    }

    if (syncInput) {
        const input = container.querySelector('#singleOddsInput');
        if (input && document.activeElement !== input) {
            input.value = formatAmerican(odds);
        }
    }

    const hint = container.querySelector('#singleOddsHint');
    if (hint) {
        if (errorMsg) {
            hint.className = 'odds-hint is-error';
            hint.textContent = errorMsg;
        } else {
            hint.className = 'odds-hint';
            hint.innerHTML = 'Enter any American odds from <strong>-2000 to -100</strong> (favorites) or <strong>+100 to +2000</strong> (underdogs), or use the slider below.';
        }
    }

    container.querySelectorAll('[data-quick-odds]').forEach(btn => {
        btn.setAttribute('aria-pressed', Number(btn.dataset.quickOdds) === odds ? 'true' : 'false');
    });

    const elImpliedPct = container.querySelector('#ohImpliedPct');
    const elImpliedOneIn = container.querySelector('#ohImpliedOneIn');
    const elFairPct = container.querySelector('#ohFairPct');
    const elEdgeSub = container.querySelector('#ohEdgeSub');
    const elStakeLbl = container.querySelector('#ohStakeLbl');
    const elPayoutVal = container.querySelector('#ohPayoutVal');
    const elProfitSub = container.querySelector('#ohProfitSub');
    const elBreakEven = container.querySelector('#breakEvenStrip');

    if (elImpliedPct) elImpliedPct.textContent = formatProbabilityPct(implied);
    if (elImpliedOneIn) elImpliedOneIn.textContent = formatOneIn(implied);
    if (elFairPct) elFairPct.textContent = formatProbabilityPct(fairProb);
    if (elEdgeSub) elEdgeSub.textContent = `Est. ~${spectrum.standaloneEdgePct.toFixed(1)}% house edge`;
    if (elStakeLbl) elStakeLbl.textContent = `$${state.stake} Bet Returns`;
    if (elPayoutVal) elPayoutVal.textContent = `$${payout.toFixed(2)}`;
    if (elProfitSub) elProfitSub.textContent = `+$${profit.toFixed(2)} profit`;

    if (elBreakEven) {
        const bePct = (implied * 100).toFixed(1);
        const contextNote = odds <= -100 && odds >= -125
            ? 'Winning half (50%) of your picks at this price still loses money over time.'
            : odds < -125
                ? `You have to win more than ${Math.ceil(implied * 10)} out of every 10 picks just to stay even.`
                : `You only need to hit ${bePct}% of picks like this to break even — because the underdog payout covers losses.`;
        elBreakEven.innerHTML = `<strong>Break-Even Win Rate: ${bePct}%</strong> &mdash; At <strong>${formatAmerican(odds)}</strong>, ${contextNote}`;
    }
}
