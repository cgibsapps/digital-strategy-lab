/**
 * 6-ANGLE OUTLOOK SLIDE-OVER DRAWER
 * Opens from any ticker card to show all 6 distinct analytical lenses
 * (Geopolitical, Sovereign Money, Supply Chain, Financial/Tactical,
 * Bull 3-Leg Catalyst Stack, Bear Red-Team Pre-Mortem & Kill Switch)
 * plus a 1-click button to jump into the full Any-Ticker Hedge Fund X-Ray.
 */

import { CURATED_TICKERS, SECTORS } from '../../data/sectorsAndTickers.js';
import { evaluateCuratedTicker } from '../utils/scoringEngine.js';
import { escapeHtml, formatMoney, formatSignedPct } from '../utils/domHelpers.js';
import { autoJargon } from '../utils/jargonTooltips.js';

const ANGLE_TABS = [
    { id: 'geopolitical', label: '1. Geopolitics' },
    { id: 'sovereign', label: '2. Sovereign Money' },
    { id: 'supplyChain', label: '3. Supply Chain' },
    { id: 'financial', label: '4. Hedge-Fund Lens' },
    { id: 'bullCase', label: '5. Bull Catalysts' },
    { id: 'bearCase', label: '6. Bear Red-Team' },
    { id: 'environment', label: '7. Planet & Human Env' }
];

export function renderTickerDrawer(drawerRoot, state, callbacks) {
    if (!drawerRoot) return;

    const sym = state.dossierSymbol;
    if (!sym) {
        drawerRoot.hidden = true;
        drawerRoot.innerHTML = '';
        return;
    }

    const raw = CURATED_TICKERS.find(t => t.symbol === sym);
    if (!raw) {
        drawerRoot.hidden = true;
        return;
    }

    const t = evaluateCuratedTicker(raw, state.strategyId, state.liveQuotes);
    const sec = SECTORS.find(s => s.id === t.sectorId);
    const activeAngle = state.dossierAngle || 'geopolitical';

    drawerRoot.hidden = false;
    drawerRoot.innerHTML = `
        <div class="drawer-backdrop" id="drawerBackdrop"></div>
        <aside class="dossier-drawer" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.symbol)} 7-Angle Outlook">
            <div class="drawer-head">
                <div>
                    <span class="terminal-kicker">7-ANGLE OUTLOOK DOSSIER // ${escapeHtml(sec?.shortName?.toUpperCase() || '')}</span>
                    <h3>${escapeHtml(t.symbol)} &mdash; ${escapeHtml(t.name)}</h3>
                    <div class="drawer-sub-row">
                        <strong>${formatMoney(t.price)}</strong>
                        <span class="${t.changePct >= 0 ? 'is-good' : 'is-danger'}">${formatSignedPct(t.changePct, 2)}</span>
                        <span class="status-chip ${t.entryBadge.tone}">${escapeHtml(t.entryBadge.label)}</span>
                    </div>
                </div>
                <button type="button" class="matrix-btn is-sm is-danger" id="closeDrawerBtn">[CLOSE &times;]</button>
            </div>

            <div class="drawer-body">
                <p class="drawer-plain">${autoJargon(t.plainSummary)}</p>

                <div class="drawer-horizon-box">
                    <div><strong>Expected Return Clock:</strong> ${escapeHtml(t.horizonLabel)}</div>
                    <div><strong>Next Catalyst (~${t.nextCatalystDays} days):</strong> ${autoJargon(t.nextCatalystLabel)}</div>
                    ${t.causalProxy ? `<div><strong>Mode_06 Physical Proxy:</strong> ${autoJargon(t.causalProxy.signal)}</div>` : ''}
                </div>

                ${t.conflict ? `
                    <div class="conflict-box" style="margin-bottom:0.9rem;">
                        <div class="conflict-head">
                            <span class="conflict-kicker">ACTIVE PRINCIPLE OVERRIDE:</span>
                            <span class="conflict-vs">
                                <strong class="is-good">${escapeHtml(t.conflict.winner)}</strong>
                                <em>overrides</em>
                                <span class="is-muted-strike">${escapeHtml(t.conflict.overridden)}</span>
                            </span>
                        </div>
                        <p>${autoJargon(t.conflict.explanation)}</p>
                    </div>
                ` : ''}

                <!-- 6 ANGLE TABS -->
                <div class="angle-tabs" role="tablist">
                    ${ANGLE_TABS.map(tab => `
                        <button type="button" class="angle-tab ${activeAngle === tab.id ? 'is-active' : ''}" data-angle-id="${tab.id}" role="tab" aria-selected="${activeAngle === tab.id}">
                            ${escapeHtml(tab.label)}
                        </button>
                    `).join('')}
                </div>

                <div class="angle-content-card">
                    ${activeAngle === 'environment' && t.envScore ? `
                        <div class="card-top-bar">
                            <h4>7. Planet &amp; Human Environment Audit (16 Factors)</h4>
                            <span class="status-chip ${t.envScore.grade.tone}">${t.envScore.overall}/100 &mdash; ${escapeHtml(t.envScore.grade.label)}</span>
                        </div>
                        <p style="margin-bottom:0.65rem;">${autoJargon(t.envScore.summary)}</p>
                        ${t.envScore.harmCapTriggered ? `<div class="warn-banner is-danger" style="margin-bottom:0.65rem;">&gt; SEVERE HARM CAP ACTIVE: Heavy physical, mental, or civic harm caps the overall score so a company cannot hide damage behind high marks in another pillar.</div>` : ''}
                        <div class="score-duo-row" style="margin-bottom:0.75rem;">
                            <div class="score-pill-box"><span>PHYSICAL &amp; PLANET (45%)</span><strong>${t.envScore.pillars.physical.score}/100</strong></div>
                            <div class="score-pill-box"><span>MENTAL &amp; EMOTIONAL (30%)</span><strong>${t.envScore.pillars.mental.score}/100</strong></div>
                            <div class="score-pill-box"><span>INFO, CIVIC &amp; ETHICS (25%)</span><strong>${t.envScore.pillars.civic.score}/100</strong></div>
                        </div>
                        <div class="drawer-env-list">
                            ${t.envScore.allFactors.map(f => `
                                <div class="drawer-env-row">
                                    <span>${escapeHtml(f.name)}</span>
                                    <div class="mini-bar"><div style="width:${f.score}%" class="${f.score < 45 ? 'is-bar-bad' : (f.score >= 70 ? 'is-bar-good' : 'is-bar-mid')}"></div></div>
                                    <strong class="${f.score < 45 ? 'is-danger' : (f.score >= 70 ? 'is-good' : '')}">${f.score}</strong>
                                </div>
                            `).join('')}
                        </div>
                    ` : `
                        <h4>${escapeHtml(ANGLE_TABS.find(x => x.id === activeAngle)?.label || '')}</h4>
                        <p>${autoJargon(t.angles?.[activeAngle] || '')}</p>
                    `}
                </div>

                <!-- QUICK PRICE-INFLUENCE PREVIEW -->
                <div class="drawer-influence-mini">
                    <div>
                        <span class="control-label">MOVED BY (UPSTREAM):</span>
                        <div class="mini-sym-row">
                            ${(t.influencedBy || []).map(x => `<button type="button" class="mini-ticker-btn" data-jump-xray="${escapeHtml(x.symbol)}"><strong>${escapeHtml(x.symbol)}</strong></button>`).join('')}
                        </div>
                    </div>
                    <div>
                        <span class="control-label">MOVES (DOWNSTREAM / PEERS):</span>
                        <div class="mini-sym-row">
                            ${(t.influences || []).map(x => `<button type="button" class="mini-ticker-btn" data-jump-xray="${escapeHtml(x.symbol)}"><strong>${escapeHtml(x.symbol)}</strong></button>`).join('')}
                        </div>
                    </div>
                </div>

                <div class="drawer-footer-actions" style="display:flex; flex-direction:column; gap:0.45rem;">
                    <button type="button" class="matrix-btn is-primary is-block" id="drawerRunChainBtn">
                        [⚡ RUN AUTOMATIC 5-STEP PLAIN-ENGLISH REPORT FOR ${escapeHtml(t.symbol)} &rarr;]
                    </button>
                    <button type="button" class="matrix-btn is-ghost is-block" id="drawerOpenFullXrayBtn">
                        [OPEN FULL HEDGE-FUND X-RAY &amp; INFLUENCE MAP FOR ${escapeHtml(t.symbol)} &rarr;]
                    </button>
                </div>
            </div>
        </aside>
    `;

    drawerRoot.querySelector('#closeDrawerBtn')?.addEventListener('click', () => callbacks.onClose());
    drawerRoot.querySelector('#drawerBackdrop')?.addEventListener('click', () => callbacks.onClose());
    drawerRoot.querySelectorAll('[data-angle-id]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeAngle(btn.dataset.angleId));
    });
    drawerRoot.querySelector('#drawerRunChainBtn')?.addEventListener('click', () => {
        callbacks.onClose();
        callbacks.onRunChain('ticker', t.symbol);
    });
    drawerRoot.querySelector('#drawerOpenFullXrayBtn')?.addEventListener('click', () => {
        callbacks.onClose();
        callbacks.onJumpXray(t.symbol);
    });
    drawerRoot.querySelectorAll('[data-jump-xray]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onClose();
            callbacks.onJumpXray(btn.dataset.jumpXray);
        });
    });
}
