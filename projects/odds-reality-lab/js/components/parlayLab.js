import {
    escapeHtml,
    formatAmerican,
    americanToImpliedProb,
    formatProbabilityPct,
    formatOneIn,
    formatMoney,
    evaluateParlayStoppingPoint,
    buildSaferSlateParlay
} from '../utils/oddsMath.js';

export function renderParlayLab(container, { state, parlay, slateGames = [], customLegError = '' }) {
    if (!container) return;

    const probTone = parlay.trueFairProb < 0.05 ? 'danger' : parlay.trueFairProb < 0.2 ? 'warn' : 'highlight';
    const payoutStr = formatMoney(parlay.payout);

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

    const advisor = evaluateParlayStoppingPoint(parlay);
    const saferAlt = buildSaferSlateParlay(slateGames, state.legs.length, state.stake, parlay);
    const leagueUpper = (state.slateLeague || 'nfl').toUpperCase();

    let advisorHtml = '';
    if (advisor) {
        let saferHtml = '';
        if (saferAlt) {
            const multLabel = saferAlt.multiplierBetter >= 100
                ? `${Math.round(saferAlt.multiplierBetter).toLocaleString('en-US')}x more likely`
                : `${saferAlt.multiplierBetter.toFixed(1)}x more likely`;

            const pillsHtml = saferAlt.legs.map(l => `
                <span class="safer-pick-pill">${escapeHtml(l.label)} <span style="color:var(--accent);">${formatAmerican(l.odds)}</span></span>
            `).join('');

            if (saferAlt.isShortenedBySlate) {
                saferHtml = `
                    <div class="safer-slate-box">
                        <div class="safer-slate-head">
                            <span class="safer-slate-title">Current ${leagueUpper} Slate Comparison (${saferAlt.usableCount} Games Available)</span>
                            <button type="button" class="btn-secondary" data-action="apply-safer-slate" style="padding:0.35rem 0.75rem;font-size:0.78rem;">Try This Safer ${saferAlt.usableCount}-Leg Slate Parlay</button>
                        </div>
                        <p class="advisor-body" style="margin-bottom:0.5rem;">
                            Even combining the highest-probability favorite from all <strong>${saferAlt.usableCount}</strong> games on the current ${leagueUpper} slate only reaches <strong>${formatProbabilityPct(saferAlt.parlay.trueFairProb)}</strong> (${formatOneIn(saferAlt.parlay.trueFairProb)}) for a ${formatMoney(saferAlt.parlay.payout)} payout&mdash;showing how quickly stacking ${saferAlt.targetCount} legs turns any slip into a steep longshot.
                        </p>
                        <div class="safer-picks-row">${pillsHtml}</div>
                    </div>
                `;
            } else if (saferAlt.isSignificantlySafer) {
                saferHtml = `
                    <div class="safer-slate-box">
                        <div class="safer-slate-head">
                            <span class="safer-slate-title">Hypothetical Math Comparison: Higher-Probability ${saferAlt.usableCount}-Leg Slate Combo (${leagueUpper})</span>
                            <button type="button" class="btn-secondary" data-action="apply-safer-slate" style="padding:0.35rem 0.75rem;font-size:0.78rem;">Try This Safer Slate Parlay</button>
                        </div>
                        <div class="safer-slate-compare">
                            <span>Your ${saferAlt.targetCount}-Leg Slip: <strong>${formatProbabilityPct(parlay.trueFairProb)}</strong> (${formatMoney(parlay.payout)})</span>
                            <span>&rarr;</span>
                            <span>Safer ${saferAlt.usableCount}-Leg Slate Pick: <strong style="color:var(--success);">${formatProbabilityPct(saferAlt.parlay.trueFairProb)} (${multLabel})</strong> &bull; Payout ${formatMoney(saferAlt.parlay.payout)}</span>
                        </div>
                        <div class="safer-picks-row">${pillsHtml}</div>
                    </div>
                `;
            } else {
                saferHtml = `
                    <div class="safer-slate-box">
                        <div class="safer-slate-head" style="margin-bottom:0.2rem;">
                            <span class="safer-slate-title">Current ${leagueUpper} Slate Check</span>
                        </div>
                        <p class="advisor-next-leg">
                            Your ${saferAlt.targetCount}-leg slip is already as high-probability as the top ${saferAlt.usableCount} favorites on the current ${leagueUpper} slate (${formatProbabilityPct(saferAlt.parlay.trueFairProb)}). The clearest way to improve your real odds further is trimming a leg or splitting into straight bets below.
                        </p>
                    </div>
                `;
            }
        }

        advisorHtml = `
            <div class="parlay-advisor-card ${advisor.zoneClass}" role="status">
                <div class="advisor-top">
                    <h3 class="advisor-title">${escapeHtml(advisor.title)}</h3>
                    <span class="badge ${advisor.badgeClass}">${escapeHtml(advisor.badgeLabel)}</span>
                </div>
                <p class="advisor-body">${escapeHtml(advisor.message)}</p>
                <p class="advisor-next-leg">${escapeHtml(advisor.nextLegNote)}</p>
                ${saferHtml}
            </div>
        `;
    }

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

        ${advisorHtml}

        <div class="safer-slate-box" style="border-left:4px solid #b91c1c;background:#fef2f2;margin-top:0.85rem;">
            <div class="safer-slate-head" style="margin-bottom:0.35rem;">
                <span class="safer-slate-title" style="color:#991b1b;">Mandatory Pre Bet Truth Popup (What Betting Apps Should Have to Show)</span>
                <button type="button" class="btn-secondary" data-action="toggle-truth-popup" style="padding:0.32rem 0.72rem;font-size:0.78rem;border-color:#fca5a5;color:#991b1b;">
                    ${state.showTruthPopup ? 'Close Truth Popup' : 'Simulate Forced Pre Bet Popup'}
                </button>
            </div>
            <p class="advisor-next-leg" style="margin:0;color:#7f1d1d;">
                Betting apps claim they give you tools to restrict yourself while advertising massive parlay payouts you will almost never hit. At minimum, every app should be required to flash your real percentage win chance right next to the bet button before you tap submit.
            </p>
            ${state.showTruthPopup ? `
                <div role="alert" style="margin-top:0.75rem;padding:0.9rem 1rem;border-radius:10px;background:#181715;color:#f8fafc;border:2px solid #ef4444;">
                    <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#fca5a5;">Before You Place This ${state.legs.length} Leg Parlay</div>
                    <div style="font-size:1.15rem;font-weight:800;margin:0.3rem 0 0.45rem;">
                        Your real chance of winning this slip is <span style="color:#f87171;">${state.legs.length ? formatProbabilityPct(parlay.trueFairProb) : '0%'}</span> (${state.legs.length ? formatOneIn(parlay.trueFairProb) : 'add legs above'}).
                    </div>
                    <p style="font-size:0.83rem;line-height:1.5;margin:0;color:#e2e8f0;">
                        That means roughly <strong>${state.legs.length ? (100 - parlay.trueFairProb * 100).toFixed(1) : '100'}% of the time</strong>, this $${state.stake} ticket turns into $0 while the sportsbook pockets an estimated <strong>${state.legs.length ? parlay.vigLossPct.toFixed(1) : '0.0'}% compounded house cut</strong>. Parlays are designed to look fun while quietly functioning like a rigged lottery ticket.
                    </p>
                </div>
            ` : ''}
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

        <p class="section-disclaimer">
            <strong>Not Gambling Advice (Parlay Mirage Warning):</strong> Multi-leg parlays and any &ldquo;Safer Slate&rdquo; math comparisons above are strictly hypothetical education&mdash;not pick recommendations. Flashy parlay payouts hide rapidly shrinking win odds and a compounding house edge. Free, confidential 24/7 support: <a href="tel:18004262537">1-800-GAMBLER</a> (<a href="#gamblingHelpSection">help resources</a>).
        </p>
    `;
}
