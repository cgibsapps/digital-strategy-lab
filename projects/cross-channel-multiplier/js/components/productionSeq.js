import { ANCHOR_CAMPAIGNS } from '../data/multiplierData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderProductionSeq(container, state) {
    if (!container) return;
    const anchor = ANCHOR_CAMPAIGNS[state.anchorId] || ANCHOR_CAMPAIGNS.benchmarkStudy;

    const weeksHtml = anchor.timeline.map(w => `
        <div class="week-card">
            <div class="week-num">${escapeHtml(w.week)}</div>
            <h3 class="week-title">${escapeHtml(w.title)}</h3>
            <ul class="week-list">
                ${w.items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="prodSeqHeading" class="panel-title">3. 4-Week Synchronized Asana Production Sequence</h2>
            <span class="badge badge-slate">Strategist + Writer + Designer + Sister Pods</span>
        </div>

        <div class="timeline-grid">
            ${weeksHtml}
        </div>
    `;
}
