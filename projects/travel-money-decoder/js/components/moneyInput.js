import { COUNTRIES_MONEY } from '../data/currenciesData.js';
import { escapeHtml } from '../utils/moneyMath.js';

export function renderMoneyInput(container, { state, fxState }) {
    if (!container) return;

    const isLoading = fxState.sourceMode === 'loading';
    const isLive = fxState.sourceMode === 'live';
    const bannerCls = isLive ? 'is-live' : isLoading ? 'is-loading' : 'is-fallback';
    const pillCls = isLive ? 'badge-green' : isLoading ? 'badge-blue' : 'badge-amber';
    const pillText = isLive ? 'LIVE FX API' : isLoading ? 'LOADING FX RATES' : 'HARDCODED FALLBACK';

    const countryObj = COUNTRIES_MONEY.find(c => c.id === state.countryId) || COUNTRIES_MONEY[0];

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="moneyInHead" class="panel-title">1. Enter a Local Bill or ATM Withdrawal</h2>
            <button type="button" class="btn-ghost" data-action="refresh-fx" ${isLoading ? 'disabled' : ''}>Refresh Live Rates</button>
        </div>

        <div class="data-status-banner ${bannerCls}" role="status">
            <div class="data-status-main">
                <span class="badge ${pillCls}">${pillText}</span>
                <span>${escapeHtml(fxState.sourceLabel)}</span>
            </div>
        </div>

        <div class="money-form-grid">
            <div>
                <label class="field-label" for="countrySelect">Destination &amp; Currency (20 Major Travel Currencies)</label>
                <select id="countrySelect" class="field-select">
                    ${COUNTRIES_MONEY.map(c => `
                        <option value="${escapeHtml(c.id)}" ${c.id === state.countryId ? 'selected' : ''}>
                            ${escapeHtml(c.country)} (${escapeHtml(c.code)})
                        </option>
                    `).join('')}
                </select>
            </div>

            <div>
                <label class="field-label" for="localAmtInput">Bill Amount in ${escapeHtml(countryObj.code)} (${escapeHtml(countryObj.symbol)})</label>
                <input id="localAmtInput" type="number" min="1" step="any" class="field-input" value="${state.localAmount}">
            </div>

            <div>
                <label class="field-label" for="dccSelect">Typical &ldquo;Pay in USD?&rdquo; Markup</label>
                <select id="dccSelect" class="field-select">
                    <option value="6" ${state.dccMarkupPct === 6 ? 'selected' : ''}>6% (Mild Restaurant Terminal)</option>
                    <option value="7.5" ${state.dccMarkupPct === 7.5 ? 'selected' : ''}>7.5% (Typical Foreign Card Reader)</option>
                    <option value="9.5" ${state.dccMarkupPct === 9.5 ? 'selected' : ''}>9.5% (Airport ATM / Tourist Trap)</option>
                </select>
            </div>
        </div>
    `;
}
