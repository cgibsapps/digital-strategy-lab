/**
 * PERSISTENT 6-MODE INVESTMENT STRATEGY SWITCHER
 * + UNIVERSAL ANY-INDUSTRY CAUSAL-PROXY FINDER (WHEN MODE_06 IS ACTIVE)
 */

import { INVESTMENT_STRATEGIES } from '../../data/strategiesAndPrinciples.js';
import {
    UNIVERSAL_INDUSTRIES,
    resolveIndustryCausalBlueprint
} from '../../data/industryCausalEngine.js';
import { escapeHtml } from '../utils/domHelpers.js';
import { autoJargon } from '../utils/jargonTooltips.js';

const STRATEGY_ORDER = ['upset', 'compounder', 'value', 'visionary', 'barbell', 'proxy'];

export function renderStrategyBar(rootEl, state, callbacks) {
    if (!rootEl) return;
    const activeStrategyId = state.strategyId || 'upset';
    const active = INVESTMENT_STRATEGIES[activeStrategyId] || INVESTMENT_STRATEGIES.upset;
    const activeIndustryQuery = state.proxyIndustryQuery || 'semiconductors-ai';
    const bp = resolveIndustryCausalBlueprint(activeIndustryQuery);

    rootEl.innerHTML = `
        <div class="strategy-bar-head">
            <div>
                <span class="terminal-kicker">&gt; INVESTMENT_STRATEGY_LENS // SWITCH ANYTIME (INSTANT RE-RANKING)</span>
                <p class="strategy-bar-sub">Flip between the six proven investing mindsets below—every ticker ranking, warning badge, principle conflict, and 5-Step Report updates live.</p>
            </div>
            <span class="meta-chip is-good">ACTIVE: ${escapeHtml(active.name.toUpperCase())}</span>
        </div>

        <div class="strategy-btn-grid" role="group" aria-label="Switch investment strategy">
            ${STRATEGY_ORDER.map(id => {
                const s = INVESTMENT_STRATEGIES[id];
                const isActive = id === active.id;
                return `
                    <button type="button" class="strategy-btn ${isActive ? 'is-active' : ''}" data-strategy-id="${escapeHtml(id)}" aria-pressed="${isActive}">
                        <span class="strat-code">${escapeHtml(s.code)}</span>
                        <strong>${escapeHtml(s.name)}</strong>
                        <small>${escapeHtml(s.shortTag)}</small>
                    </button>
                `;
            }).join('')}
        </div>

        <div class="strategy-explainer-card">
            <div class="strat-exp-top">
                <span class="strat-exp-badge">WHAT &ldquo;${escapeHtml(active.name.toUpperCase())}&rdquo; MEANS FOR THE DATA BELOW</span>
                <span class="strat-exp-inspired">Inspired by: <strong>${escapeHtml(active.inspiredBy)}</strong></span>
            </div>
            <p class="strat-exp-body">${autoJargon(active.whatItMeans)}</p>
            <div class="strat-exp-meta-row">
                <div class="strat-meta-pill">
                    <span class="smp-lbl">TYPICAL PAYOFF CLOCK:</span>
                    <strong>${escapeHtml(active.horizonBias)}</strong>
                </div>
                <div class="strat-meta-pill is-warn-pill">
                    <span class="smp-lbl">BUILT-IN GUARDRAIL:</span>
                    <span>${autoJargon(active.riskGuardrail)}</span>
                </div>
            </div>
        </div>

        ${activeStrategyId === 'proxy' ? `
            <div class="universal-proxy-finder">
                <div class="upf-head">
                    <div>
                        <span class="terminal-kicker">MODE_06 UNIVERSAL DETERMINING-FACTOR ENGINE // WORKS FOR ANY INDUSTRY</span>
                        <h4 class="upf-title">Pick Any Industry to See Its Exact &ldquo;Weather &rarr; Oil&rdquo; Determining Factor</h4>
                    </div>
                    <form id="proxyCustomIndForm" class="upf-form" autocomplete="off">
                        <select id="proxyIndSelect" class="matrix-select" aria-label="Select industry">
                            ${UNIVERSAL_INDUSTRIES.map(ind => `
                                <option value="${escapeHtml(ind.id)}" ${ind.id === bp.id ? 'selected' : ''}>
                                    ${ind.emoji} ${escapeHtml(ind.name)}
                                </option>
                            `).join('')}
                        </select>
                        <input
                            type="text"
                            id="proxyCustomInput"
                            class="matrix-input"
                            placeholder="Or type any niche (e.g. Coffee, Space)..."
                            value="${bp.isCustomSynthesized ? escapeHtml(bp.name) : ''}"
                        >
                        <button type="submit" class="matrix-btn is-sm is-primary">[FIND FACTOR]</button>
                    </form>
                </div>

                <div class="upf-equation">&gt; ${bp.emoji} <strong>${escapeHtml(bp.name.toUpperCase())}:</strong> ${escapeHtml(bp.analogyShort)}</div>

                <div class="three-col-grid" style="margin-top:0.65rem;">
                    <div class="sub-card is-accent-left">
                        <span class="control-label">THE DETERMINING FACTOR</span>
                        <p>${autoJargon(bp.determiningFactor)}</p>
                    </div>
                    <div class="sub-card">
                        <span class="control-label">THE STRATEGY (WHY IT BEATS WAITING FOR EARNINGS)</span>
                        <p>${autoJargon(bp.whyItWorksPlain)}</p>
                    </div>
                    <div class="sub-card">
                        <span class="control-label">FREE DATA SOURCE + DEC 2026 PULSE</span>
                        <p><strong>Check Free:</strong> ${escapeHtml(bp.whereToCheckFree)}<br><br><strong>Right Now:</strong> ${autoJargon(bp.late2026Pulse)}</p>
                    </div>
                </div>

                <div class="upf-footer">
                    <div class="mini-sym-row">
                        <span class="control-label-inline">KEY TICKERS FOR ${escapeHtml(bp.name.toUpperCase())}:</span>
                        <button type="button" class="mini-ticker-btn" data-upf-xray="${escapeHtml(bp.keyTickers.core)}"><strong>${escapeHtml(bp.keyTickers.core)}</strong> <span>Core</span></button>
                        <button type="button" class="mini-ticker-btn" data-upf-xray="${escapeHtml(bp.keyTickers.proxy)}"><strong>${escapeHtml(bp.keyTickers.proxy)}</strong> <span>Proxy</span></button>
                        <button type="button" class="mini-ticker-btn" data-upf-xray="${escapeHtml(bp.keyTickers.challenger)}"><strong>${escapeHtml(bp.keyTickers.challenger)}</strong> <span>Peer</span></button>
                        <button type="button" class="mini-ticker-btn" data-upf-xray="${escapeHtml(bp.keyTickers.hedge)}"><strong>${escapeHtml(bp.keyTickers.hedge)}</strong> <span>Hedge</span></button>
                    </div>
                    <button type="button" class="matrix-btn is-sm is-primary" id="upfRunChainBtn">
                        [⚡ RUN FULL 5-STEP REPORT FOR ${escapeHtml(bp.name.toUpperCase())} &rarr;]
                    </button>
                </div>
            </div>
        ` : ''}
    `;

    rootEl.querySelectorAll('[data-strategy-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const nextId = btn.dataset.strategyId;
            if (nextId && nextId !== activeStrategyId) {
                callbacks.onSelectStrategy(nextId);
            }
        });
    });

    if (activeStrategyId === 'proxy') {
        rootEl.querySelector('#proxyIndSelect')?.addEventListener('change', (e) => {
            callbacks.onChangeProxyIndustry(e.target.value);
        });
        rootEl.querySelector('#proxyCustomIndForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const custom = rootEl.querySelector('#proxyCustomInput')?.value.trim();
            const sel = rootEl.querySelector('#proxyIndSelect')?.value;
            callbacks.onChangeProxyIndustry(custom || sel || 'semiconductors-ai');
        });
        rootEl.querySelectorAll('[data-upf-xray]').forEach(btn => {
            btn.addEventListener('click', () => callbacks.onOpenXray(btn.dataset.upfXray));
        });
        rootEl.querySelector('#upfRunChainBtn')?.addEventListener('click', () => {
            callbacks.onRunChain('industry', bp.isCustomSynthesized ? bp.name : bp.id);
        });
    }
}
