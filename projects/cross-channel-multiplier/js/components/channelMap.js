import { ANCHOR_CAMPAIGNS, CHANNELS } from '../data/multiplierData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderChannelMap(container, state) {
    if (!container) return;
    const anchor = ANCHOR_CAMPAIGNS[state.anchorId] || ANCHOR_CAMPAIGNS.benchmarkStudy;
    const activeCount = CHANNELS.filter(c => state.activeChannels[c.id]).length;

    const cardsHtml = CHANNELS.map(ch => {
        const sp = anchor.spokes[ch.id];
        const isActive = Boolean(state.activeChannels[ch.id]);
        return `
            <article class="spoke-card ${escapeHtml(ch.divClass)} ${isActive ? '' : 'cross-sell'}">
                <div class="spoke-head">
                    <span class="spoke-channel">${escapeHtml(ch.label)}</span>
                    <span class="badge ${isActive ? 'badge-green' : 'badge-amber'}">${isActive ? 'Active Spoke' : 'Cross-Sell Pitch'}</span>
                </div>
                <div class="spoke-asset">${escapeHtml(sp.asset)}</div>
                <p class="spoke-detail">${escapeHtml(sp.detail)}</p>
                <div class="spoke-kpi"><strong>${escapeHtml(ch.division)} KPI:</strong> ${escapeHtml(sp.kpi)}</div>
            </article>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="channelMapHeading" class="panel-title">2. Hub-and-Spoke Discoverability Map (1 Hub &rarr; ${activeCount} Active Spokes)</h2>
            <button type="button" class="btn-primary" id="copyHolisticBtn">Copy Holistic Campaign Brief</button>
        </div>

        <div class="hub-banner">
            <div>
                <p class="hub-eyebrow">Core Anchor Asset (Content &amp; SEO Division)</p>
                <h3 class="hub-title">${escapeHtml(anchor.hubTitle)}</h3>
                <p class="hub-desc">${escapeHtml(anchor.hubDesc)} <strong>SEO Goal:</strong> ${escapeHtml(anchor.seoGoal)}</p>
            </div>
            <span class="badge badge-blue">DiscoverabilityOS&trade; Wired</span>
        </div>

        <div class="spokes-grid">
            ${cardsHtml}
        </div>
    `;
}
