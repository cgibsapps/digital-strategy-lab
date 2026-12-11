import { LOTTERY_BENCHMARKS } from '../data/oddsData.js';
import { escapeHtml, formatProbabilityPct, formatOneIn } from '../utils/oddsMath.js';

export function renderLotteryScale(container, { activeProb, activeLabel, closestId }) {
    if (!container) return;

    const cardsHtml = LOTTERY_BENCHMARKS.map(b => {
        const isClosest = b.id === closestId;
        return `
            <article class="lotto-card ${isClosest ? 'closest' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.4rem;">
                    <h3 class="lotto-name">${escapeHtml(b.name)}</h3>
                    ${isClosest ? '<span class="badge badge-blue">Closest Match</span>' : ''}
                </div>
                <div class="lotto-odds">${formatProbabilityPct(b.prob)} (${formatOneIn(b.prob)})</div>
                <p class="lotto-note">${escapeHtml(b.note)}</p>
            </article>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="lotteryHead" class="panel-title">5. Everyday &amp; U.S. Lottery Reality Scale</h2>
                <p style="font-size:0.8rem;color:var(--text-muted);margin:0.15rem 0 0;">
                    Comparing <strong>${escapeHtml(activeLabel)}</strong> (${formatProbabilityPct(activeProb)} &bull; ${formatOneIn(activeProb)}) against real lottery odds.
                </p>
            </div>
        </div>
        <div class="lottery-grid">
            ${cardsHtml}
        </div>

        <p class="section-disclaimer">
            <strong>Probability Perspective Only (Not Financial or Gambling Advice):</strong> U.S. lottery odds are shown strictly to put longshot sports payouts in plain-English perspective&mdash;neither lotteries nor sports bets are reliable ways to make money. Confidential 24/7 gambling support: call or text <a href="tel:18004262537">1-800-GAMBLER</a> or visit <a href="#gamblingHelpSection">help resources below</a>.
        </p>
    `;
}
