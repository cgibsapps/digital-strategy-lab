/**
 * Beyond Weather: The 6-Domain Systems Cascade Board
 * Shows how the active climate timeline ripples through Earth/Tipping Points,
 * Finance & Insurance, Food/Water/Trade, Health & Society, Geopolitics, and Market Sectors,
 * with live horizon switching (2035 / 2050 / 2100) and Status-Quo delta callouts.
 */

import { CASCADE_DOMAINS, HORIZON_YEARS, computeCascadeReport } from '../../data/cascadeImpacts.js';

function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function deltaPill(label, currentVal, baseVal, unit = '', lowerIsBetter = true) {
    const diff = Number((currentVal - baseVal).toFixed(1));
    if (Math.abs(diff) < 0.05) {
        return `<span class="delta-chip neutral">${esc(label)}: same as Status Quo</span>`;
    }
    const improved = lowerIsBetter ? diff < 0 : diff > 0;
    const sign = diff > 0 ? '+' : '';
    return `<span class="delta-chip ${improved ? 'good' : 'bad'}">${esc(label)}: ${sign}${diff}${esc(unit)} vs. Status Quo</span>`;
}

export function renderCascadeBoard(container, state, sim, baselineSim, pinnedSim, callbacks) {
    if (!container) return;

    const horizon = state.horizonYear || 2050;
    const activeTab = state.activeDomain || 'overview';
    const rep = computeCascadeReport(sim, horizon);
    const baseRep = computeCascadeReport(baselineSim, horizon);
    const pinRep = pinnedSim ? computeCascadeReport(pinnedSim, horizon) : null;

    const horizonPills = HORIZON_YEARS.map(yr => `
        <button type="button" class="horizon-btn ${yr === horizon ? 'is-active' : ''}" data-action="set-horizon" data-year="${yr}">
            ${yr}
        </button>
    `).join('');

    const domainTabs = CASCADE_DOMAINS.map(dom => `
        <button type="button" class="domain-tab ${dom.id === activeTab ? 'is-active' : ''}" data-action="set-domain" data-domain="${dom.id}">
            ${esc(dom.shortLabel)}
        </button>
    `).join('');

    // Delta Summary Bar vs 2026 Status Quo
    const deltaBarHtml = `
        <div class="cascade-delta-strip">
            <span class="delta-strip-label">By ${horizon} vs. 2026 Status Quo:</span>
            ${deltaPill('Warming', rep.tempC, baseRep.tempC, '°C', true)}
            ${deltaPill('GDP Drag', rep.summaryStats.gdpDragPct, baseRep.summaryStats.gdpDragPct, '%', true)}
            ${deltaPill('Uninsurable Stress', rep.summaryStats.uninsurableIndex, baseRep.summaryStats.uninsurableIndex, ' pts', true)}
            ${deltaPill('Crop Volatility', rep.summaryStats.cropVolatilityPct, baseRep.summaryStats.cropVolatilityPct, '%', true)}
            ${deltaPill('Tipping Breaches', rep.summaryStats.crossedCount, baseRep.summaryStats.crossedCount, '', true)}
        </div>
    `;

    // Optional Head-to-Head Compare Bar if Timeline A is pinned
    let compareBarHtml = '';
    if (pinRep) {
        const diffT = Number((rep.tempC - pinRep.tempC).toFixed(2));
        const diffGdp = Number((rep.summaryStats.gdpDragPct - pinRep.summaryStats.gdpDragPct).toFixed(1));
        const diffDisp = rep.summaryStats.displacedMillions - pinRep.summaryStats.displacedMillions;
        compareBarHtml = `
            <div class="pinned-compare-bar">
                <div>
                    <strong>Timeline Comparison (${horizon}):</strong>
                    Your Active Timeline (<strong>+${rep.tempC.toFixed(2)}°C</strong>) vs. Pinned Timeline A (<strong>+${pinRep.tempC.toFixed(2)}°C</strong>)
                </div>
                <div class="pinned-deltas">
                    <span class="delta-chip ${diffT <= 0 ? 'good' : 'bad'}">Temp: ${diffT > 0 ? '+' : ''}${diffT.toFixed(2)}°C</span>
                    <span class="delta-chip ${diffGdp <= 0 ? 'good' : 'bad'}">GDP Drag: ${diffGdp > 0 ? '+' : ''}${diffGdp}%</span>
                    <span class="delta-chip ${diffDisp <= 0 ? 'good' : 'bad'}">Displacement: ${diffDisp > 0 ? '+' : ''}${diffDisp}M</span>
                </div>
            </div>
        `;
    }

    let bodyHtml = '';

    if (activeTab === 'overview') {
        const overviewKeys = [
            { id: 'earth', title: '1. Earth & Tipping Points', stat: `${rep.summaryStats.crossedCount}/5 tipping breaches` },
            { id: 'finance', title: '2. Finance & Insurance', stat: `-${rep.summaryStats.gdpDragPct}% GDP drag` },
            { id: 'food', title: '3. Food, Water & Trade', stat: `±${rep.summaryStats.cropVolatilityPct}% crop swings` },
            { id: 'social', title: '4. Social & Human Health', stat: `-${rep.summaryStats.laborLossPct}% outdoor labor` },
            { id: 'geopolitics', title: '5. Geopolitics & Stability', stat: rep.domains.geopolitics.metrics[0].value },
            { id: 'markets', title: '6. Market Sectors', stat: '8 sectors mapped' }
        ];
        bodyHtml = `
            <div class="overview-six-grid">
                ${overviewKeys.map(k => {
                    const d = rep.domains[k.id];
                    return `
                        <article class="overview-domain-card tone-${d.band.tone}">
                            <div class="ov-top">
                                <h3>${esc(k.title)}</h3>
                                <span class="tone-badge tone-${d.band.tone}">${esc(d.band.text)}</span>
                            </div>
                            <div class="ov-stat">${esc(k.stat)}</div>
                            <p class="ov-headline">${esc(d.headline)}</p>
                            <button type="button" class="ov-drill-btn" data-action="set-domain" data-domain="${k.id}">
                                Inspect Details &rarr;
                            </button>
                        </article>
                    `;
                }).join('')}
            </div>
        `;
    } else if (activeTab === 'markets') {
        const m = rep.domains.markets;
        bodyHtml = `
            <div class="domain-detail-head">
                <div>
                    <h3>Market Sectors: Winners, Adapters &amp; Fragile Losers (${horizon})</h3>
                    <p>${esc(m.headline)}</p>
                </div>
                <span class="tone-badge tone-${m.band.tone}">Climate Stress: ${esc(m.band.text)}</span>
            </div>
            <div class="sector-grid">
                ${m.sectors.map(s => `
                    <article class="sector-card tone-${s.tone}">
                        <div class="sector-top">
                            <h4>${esc(s.name)}</h4>
                            <span class="tone-badge tone-${s.tone}">${esc(s.outlook)}</span>
                        </div>
                        <p>${esc(s.driver)}</p>
                    </article>
                `).join('')}
            </div>
        `;
    } else {
        const d = rep.domains[activeTab];
        const meta = CASCADE_DOMAINS.find(x => x.id === activeTab);
        const tippingHtml = activeTab === 'earth' ? `
            <div class="tipping-section">
                <h4 class="tipping-title">Major Earth <span class="jargon-term" data-jargon="Tipping Point">Tipping Point</span> Gauges (Peak Warming: +${rep.peakC.toFixed(2)}°C)</h4>
                <div class="tipping-list">
                    ${d.tippingPoints.map(tp => `
                        <div class="tipping-row">
                            <div class="tipping-info">
                                <div class="tipping-name-line">
                                    <strong>${esc(tp.name)}</strong>
                                    <span class="tipping-thresh">Threshold ~+${tp.thresholdC.toFixed(1)}°C</span>
                                </div>
                                <p class="tipping-note">${esc(tp.note)}</p>
                            </div>
                            <div class="tipping-meter">
                                <span class="tone-badge tone-${tp.tone}">${esc(tp.status)}</span>
                                <div class="tp-bar-track"><div class="tp-bar-fill tone-${tp.tone}" style="width:${tp.riskPct}%"></div></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : '';

        bodyHtml = `
            <div class="domain-detail-head">
                <div>
                    <h3>${esc(meta.label)} — Projected ${horizon} Outlook</h3>
                    <p>${esc(d.headline)}</p>
                </div>
                <span class="tone-badge tone-${d.band.tone}">${esc(d.band.text)}</span>
            </div>
            <div class="metrics-four-grid">
                ${d.metrics.map(m => `
                    <div class="metric-tile">
                        <span class="metric-label">${esc(m.label)}</span>
                        <strong class="metric-value">${esc(m.value)}</strong>
                        <span class="metric-sub">${esc(m.sub)}</span>
                    </div>
                `).join('')}
            </div>
            ${tippingHtml}
        `;
    }

    container.innerHTML = `
        <div class="cascade-header">
            <div>
                <span class="section-eyebrow">Step 2 &bull; Beyond Weather — Systems Ripple Board</span>
                <h2 class="cascade-title">How +${rep.tempC.toFixed(2)}°C in ${horizon} Reshapes Society &amp; Markets</h2>
            </div>
            <div class="horizon-switch" role="group" aria-label="Select projection horizon year">
                <span class="horizon-label">Horizon:</span>
                ${horizonPills}
            </div>
        </div>

        ${deltaBarHtml}
        ${compareBarHtml}

        <div class="domain-tabs" role="tablist" aria-label="Consequence domains">${domainTabs}</div>

        <div class="cascade-panel">${bodyHtml}</div>
    `;

    container.onclick = (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        if (btn.dataset.action === 'set-horizon') {
            callbacks.onSetHorizon(Number(btn.dataset.year));
        } else if (btn.dataset.action === 'set-domain') {
            callbacks.onSetDomain(btn.dataset.domain);
        }
    };
}
