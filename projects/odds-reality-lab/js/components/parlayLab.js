import {
    escapeHtml,
    formatAmerican,
    americanToImpliedProb,
    formatProbabilityPct,
    formatOneIn
} from '../utils/oddsMath.js';

export function renderParlayLab(container, { state, parlay, customLegError = '' }) {
    if (!container) return;

    const probTone = parlay.trueFairProb < 0.05 ? 'danger' : parlay.trueFairProb < 0.2 ? 'warn' : 'highlight';
    const payoutStr = parlay.payout >= 1e6
        ? `$${(parlay.payout / 1e6).toFixed(2)}M`
        : `$${parlay.payout.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const legsHtml = parlay.legBreakdowns.map((leg, idx) => {
        const sp = leg.spectrum;
        return `
            <div class="leg-chip" style="border-left-color:${sp.border};background:${sp.bg};">
                <div>
                    <div style="font-weight:700;color:var(--text-primary);">${idx + 1}. ${escapeHtml(leg.label)}</div>
                    <div style="font-size:0.73rem;color:var(--text-muted);">
                        ${formatAmerican(leg.odds)} &bull; ${formatProbabilityPct(americanToImpliedProb(leg.odds))} implied
                    </div>
                    <div class="leg-meta-row">
                        <span class="leg-edge-pill" style="background:${sp.pillBg};color:${sp.pillText};">
                            ${escapeHtml(sp.tier)} (~${sp.standaloneEdgePct.toFixed(1)}%)
                        </span>
                        <span style="font-size:0.69rem;color:var(--text-muted);font-weight:600;">
                            +${leg.marginalEdgeAddedPct.toFixed(1)} pts compounded
                        </span>
                    </div>
                </div>
                <button type="button" class="leg-remove" data-remove-leg="${idx}" aria-label="Remove leg ${idx + 1}">&times;</button>
            </div>
        `;
    }).join('');

    const atCap = state.legs.length >= 25;

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="parlayHead" class="panel-title">3. Parlay Trap Lab (${state.legs.length} / 25 Legs)</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">Type custom odds (-2000 to +2000), click live matchups above, or use Quick Combos. Each leg is color-coded by how heavily it feeds the house edge.</p>
            </div>
            <button type="button" class="btn-primary" id="copyOddsReportBtn">Copy Odds &amp; Parlay Reality Report</button>
        </div>

        <form id="customLegForm" class="custom-leg-form" novalidate>
            <span style="font-size:0.76rem;font-weight:800;text-transform:uppercase;color:#1e40af;">Add Typed Leg:</span>
            <label for="customLegLabel" class="sr-only">Pick label (optional)</label>
            <input
                id="customLegLabel"
                type="text"
                maxlength="40"
                class="field-input custom-leg-label"
                placeholder="Pick name (optional, e.g. Ravens ML)"
                ${atCap ? 'disabled' : ''}
            >
            <label for="customLegOdds" class="sr-only">American odds (-2000 to +2000)</label>
            <input
                id="customLegOdds"
                type="text"
                inputmode="text"
                class="field-input custom-leg-odds"
                placeholder="Odds (-2000..+2000)"
                ${atCap ? 'disabled' : ''}
            >
            <button type="submit" class="btn-primary" ${atCap ? 'disabled' : ''}>+ Add Custom Leg</button>
            ${customLegError ? `<div class="custom-leg-error" role="alert">${escapeHtml(customLegError)}</div>` : ''}
        </form>

        <div class="add-leg-bar">
            <span style="font-size:0.76rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);">Quick Combos:</span>
            <button type="button" class="chip-btn" data-parlay-preset="fav5">5-Leg Favorites (-250)</button>
            <button type="button" class="chip-btn" data-parlay-preset="mixed10">10-Leg Mixed</button>
            <button type="button" class="chip-btn" data-parlay-preset="lotto25">25-Leg Lottery Ticket</button>
            <button type="button" class="btn-secondary" data-add-quick="-1200" ${atCap ? 'disabled' : ''}>+ Heavy Fav (-1200)</button>
            <button type="button" class="btn-secondary" data-add-quick="-110" ${atCap ? 'disabled' : ''}>+ Coin Flip (-110)</button>
            <button type="button" class="btn-secondary" data-add-quick="650" ${atCap ? 'disabled' : ''}>+ Longshot (+650)</button>
            <button type="button" class="btn-ghost" data-parlay-preset="clear">Clear All</button>
        </div>

        <div class="parlay-summary-grid">
            <div class="p-stat highlight">
                <div class="p-lbl">Flashy Payout ($${state.stake})</div>
                <div class="p-val">${state.legs.length ? payoutStr : '$0.00'}</div>
                <div class="p-sub">${state.legs.length ? `Odds: ${formatAmerican(parlay.combinedAmerican)} (${parlay.combinedDecimal.toFixed(1)}x)` : 'Add 2–25 legs'}</div>
            </div>
            <div class="p-stat ${probTone}">
                <div class="p-lbl">True Est. Win Chance</div>
                <div class="p-val">${state.legs.length ? formatProbabilityPct(parlay.trueFairProb) : '--'}</div>
                <div class="p-sub">${state.legs.length ? formatOneIn(parlay.trueFairProb) : 'All legs must hit'}</div>
            </div>
            <div class="p-stat ${parlay.vigLossPct > 25 ? 'danger' : 'warn'}">
                <div class="p-lbl">Compounded House Edge</div>
                <div class="p-val">${state.legs.length ? `${parlay.vigLossPct.toFixed(1)}%` : '--'}</div>
                <div class="p-sub">Hidden vig lost to sportsbook</div>
            </div>
            <div class="p-stat">
                <div class="p-lbl">Closest Lottery Match</div>
                <div class="p-val" style="font-size:0.96rem;line-height:1.25;">${state.legs.length ? escapeHtml(parlay.closestBenchmark.name) : '--'}</div>
                <div class="p-sub">${state.legs.length ? formatOneIn(parlay.closestBenchmark.prob) : 'Compare below'}</div>
            </div>
        </div>

        <div class="spectrum-legend" aria-label="House-edge color spectrum legend">
            <strong style="color:var(--text-primary);">Leg House-Edge Spectrum:</strong>
            <div class="spectrum-bar-wrap">
                <span style="color:#166534;font-weight:700;">Low (~4.3% • Even Lines)</span>
                <div class="spectrum-gradient" aria-hidden="true"></div>
                <span style="color:#991b1b;font-weight:700;">Extreme (~12.7%+ • Longshots / Heavy Juice)</span>
            </div>
        </div>

        <div class="legs-grid">
            ${legsHtml || '<p style="font-size:0.84rem;color:var(--text-muted);margin:0;">Type custom odds above, click any live game, or use a Quick Combo button to build a parlay up to 25 legs.</p>'}
        </div>
    `;
}
