import { escapeHtml, calculateMoneyBreakdown } from '../utils/moneyMath.js';

export function renderMoneyOutput(container, { countryObj, state, ratePerUsd }) {
    if (!container || !countryObj) return;

    const calc = calculateMoneyBreakdown({
        countryObj,
        localAmount: state.localAmount,
        ratePerUsd,
        dccMarkupPct: state.dccMarkupPct
    });

    const tipBadgeCls = countryObj.tipTone === 'green' ? 'badge-green' : countryObj.tipTone === 'amber' ? 'badge-amber' : 'badge-blue';

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="moneyOutHead" class="panel-title">2. True USD Cost vs. Hidden Fee Traps</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">
                    Rate used: <strong>$1.00 USD = ${calc.safeRate.toFixed(2)} ${escapeHtml(countryObj.code)}</strong>
                </p>
            </div>
            <button type="button" class="btn-primary" id="copyMoneyBtn">Copy Country Money Cheat Sheet</button>
        </div>

        <div class="compare-3-grid">
            <article class="pay-card best">
                <span class="badge badge-green">Best Move &bull; Pay Local (${escapeHtml(countryObj.code)})</span>
                <div class="pay-usd">$${calc.trueUsd.toFixed(2)}</div>
                <div class="pay-sub">
                    <strong>0% FX travel card + decline USD conversion.</strong> You pay the true interbank rate with zero hidden terminal markup.
                </div>
            </article>

            <article class="pay-card mid">
                <span class="badge badge-amber">Standard Card (3% FX Fee)</span>
                <div class="pay-usd">$${calc.fxCardUsd.toFixed(2)}</div>
                <div class="pay-sub">
                    Adds <strong>+$${calc.fxExtraLoss.toFixed(2)}</strong> in bank foreign-transaction fees on this single purchase.
                </div>
            </article>

            <article class="pay-card trap">
                <span class="badge badge-red">&ldquo;Pay in USD?&rdquo; DCC Trap (+${state.dccMarkupPct}%)</span>
                <div class="pay-usd">$${calc.dccUsd.toFixed(2)}</div>
                <div class="pay-sub">
                    Costs <strong>+$${calc.dccExtraLoss.toFixed(2)} extra right now</strong> (~$${calc.tenTripLoss.toFixed(0)} wasted across 10 similar charges on one trip!). Always choose <strong>${escapeHtml(countryObj.code)}</strong>.
                </div>
            </article>
        </div>

        <div class="etiquette-grid">
            <article class="etiq-card">
                <span class="badge ${tipBadgeCls}">${escapeHtml(countryObj.tipStatus)}</span>
                <h3>Tipping Etiquette in ${escapeHtml(countryObj.country)}</h3>
                <p>${escapeHtml(countryObj.tipNote)}</p>
            </article>

            <article class="etiq-card">
                <span class="badge badge-slate">Menu Prices &amp; VAT</span>
                <h3>Sales Tax &amp; Receipt Rules</h3>
                <p>${escapeHtml(countryObj.taxNote)}</p>
            </article>
        </div>
    `;
}
