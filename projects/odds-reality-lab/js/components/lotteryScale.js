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
    `;
}
