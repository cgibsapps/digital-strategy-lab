/**
 * PERSISTENT 5-MODE INVESTMENT STRATEGY SWITCHER
 * Lets the user flip strategies in 1 click (0 extra API calls) and explains
 * in plain conversational English exactly what that strategy changes across
 * every ticker score, warning badge, principle override, and time horizon.
 */

import { INVESTMENT_STRATEGIES } from '../../data/strategiesAndPrinciples.js';
import { escapeHtml } from '../utils/domHelpers.js';
import { autoJargon } from '../utils/jargonTooltips.js';

const STRATEGY_ORDER = ['upset', 'compounder', 'value', 'visionary', 'barbell', 'proxy'];

export function renderStrategyBar(rootEl, activeStrategyId, onSelectStrategy) {
    if (!rootEl) return;
    const active = INVESTMENT_STRATEGIES[activeStrategyId] || INVESTMENT_STRATEGIES.upset;

    rootEl.innerHTML = `
        <div class="strategy-bar-head">
            <div>
                <span class="terminal-kicker">&gt; INVESTMENT_STRATEGY_LENS // SWITCH ANYTIME (INSTANT RE-RANKING)</span>
                <p class="strategy-bar-sub">Flip between the six proven investing mindsets below—every ticker ranking, warning badge, and principle conflict below updates live.</p>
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
    `;

    rootEl.querySelectorAll('[data-strategy-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const nextId = btn.dataset.strategyId;
            if (nextId && nextId !== activeStrategyId) {
                onSelectStrategy(nextId);
            }
        });
    });
}
