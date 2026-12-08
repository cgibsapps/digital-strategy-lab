import { escapeHtml, formatCurrency, calculateKeywordMatchup, buildClientPitch } from '../utils/helpers.js';

export function renderKwComparison(container, state) {
    if (!container) return;
    const d = state.inputs;
    const math = calculateKeywordMatchup(d);
    const maxArr = Math.max(math.bofu.arrYr, math.tofu.arrYr, 1);
    const bofuBarPct = Math.round((math.bofu.arrYr / maxArr) * 100);
    const tofuBarPct = Math.round((math.tofu.arrYr / maxArr) * 100);
    const pitch = buildClientPitch(d, math);

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="kwCompHeading" class="panel-title">2. Annual Revenue Comparison</h2>
            <button type="button" class="btn-primary" id="copyPitchBtn">Copy 3-Sentence Client Pitch</button>
        </div>

        <div class="verdict-hero">
            <div>
                <p class="verdict-hero-eyebrow">Revenue Impact Verdict</p>
                <h3 class="verdict-hero-title">Low-Volume Buyer Intent Out-Earns Vanity Traffic</h3>
            </div>
            <div class="verdict-mult">${math.multiplier}x ARR</div>
        </div>

        <div class="matchup-grid">
            <div class="kw-card winner">
                <span class="badge badge-green">Low-Volume Gold (BOFU)</span>
                <div class="kw-card-query">&ldquo;${escapeHtml(d.bofuKeyword)}&rdquo;</div>
                <div class="kw-stat-row"><span>Monthly Search Vol</span><strong>${d.bofuVol.toLocaleString('en-US')}/mo</strong></div>
                <div class="kw-stat-row"><span>Annual Organic Clicks</span><strong>${math.bofu.clicksYr.toLocaleString('en-US')}</strong></div>
                <div class="kw-stat-row"><span>Annual Qualified Demos</span><strong>${math.bofu.leadsYr}</strong></div>
                <div class="kw-stat-row"><span>Est. Closed Deals / Yr</span><strong>${math.bofu.dealsYr}</strong></div>
                <div class="kw-stat-row"><span>Projected Annual ARR</span><strong style="color:var(--success);">${formatCurrency(math.bofu.arrYr)}</strong></div>
            </div>

            <div class="kw-card vanity">
                <span class="badge badge-slate">High-Volume Vanity (TOFU)</span>
                <div class="kw-card-query">&ldquo;${escapeHtml(d.tofuKeyword)}&rdquo;</div>
                <div class="kw-stat-row"><span>Monthly Search Vol</span><strong>${d.tofuVol.toLocaleString('en-US')}/mo</strong></div>
                <div class="kw-stat-row"><span>Annual Organic Clicks</span><strong>${math.tofu.clicksYr.toLocaleString('en-US')}</strong></div>
                <div class="kw-stat-row"><span>Annual Qualified Demos</span><strong>${math.tofu.leadsYr}</strong></div>
                <div class="kw-stat-row"><span>Est. Closed Deals / Yr</span><strong>${math.tofu.dealsYr}</strong></div>
                <div class="kw-stat-row"><span>Projected Annual ARR</span><strong>${formatCurrency(math.tofu.arrYr)}</strong></div>
            </div>
        </div>

        <div class="bar-compare" aria-label="Visual annual revenue bar comparison">
            <div class="bar-line-row">
                <div class="bar-line-head">
                    <span>Buyer Keyword Revenue</span>
                    <span>${formatCurrency(math.bofu.arrYr)}/yr</span>
                </div>
                <div class="bar-track"><div class="bar-fill-win" style="width:${bofuBarPct}%;"></div></div>
            </div>
            <div class="bar-line-row" style="margin-bottom:0;">
                <div class="bar-line-head">
                    <span>Glossary Keyword Revenue</span>
                    <span>${formatCurrency(math.tofu.arrYr)}/yr</span>
                </div>
                <div class="bar-track"><div class="bar-fill-vanity" style="width:${tofuBarPct}%;"></div></div>
            </div>
        </div>

        <p class="field-label">Copyable Client Call / Slack Explanation</p>
        <div class="pitch-box">${escapeHtml(pitch)}</div>
    `;
}
