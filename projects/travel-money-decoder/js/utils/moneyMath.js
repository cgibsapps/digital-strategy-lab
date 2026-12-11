export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function calculateMoneyBreakdown({ countryObj, localAmount, ratePerUsd, dccMarkupPct }) {
    const safeAmt = Math.max(0.01, Number(localAmount) || 0);
    const safeRate = Math.max(0.0001, Number(ratePerUsd) || countryObj.fallbackRate);
    const trueUsd = safeAmt / safeRate;
    const fxCardUsd = trueUsd * 1.03;
    const dccUsd = trueUsd * (1 + dccMarkupPct / 100);
    const dccExtraLoss = dccUsd - trueUsd;
    const fxExtraLoss = fxCardUsd - trueUsd;

    return {
        safeAmt,
        safeRate,
        trueUsd,
        fxCardUsd,
        dccUsd,
        fxExtraLoss,
        dccExtraLoss,
        tenTripLoss: dccExtraLoss * 10
    };
}

export function buildMoneyCheatSheet(countryObj, calc, sourceLabel) {
    return [
        `TRAVEL MONEY CHEAT SHEET — ${countryObj.country.toUpperCase()} (${countryObj.code})`,
        `Exchange Rate: $1 USD = ${calc.safeRate.toFixed(2)} ${countryObj.code} (${sourceLabel})`,
        '==================================================',
        `Sample Bill: ${countryObj.symbol}${calc.safeAmt.toLocaleString('en-US')}`,
        `  • Best Move (Pay Local w/ 0% FX Card): $${calc.trueUsd.toFixed(2)}`,
        `  • Basic Card (3% Foreign Fee): $${calc.fxCardUsd.toFixed(2)} (+$${calc.fxExtraLoss.toFixed(2)} fee)`,
        `  • "Pay in USD?" DCC Trap: $${calc.dccUsd.toFixed(2)} (+$${calc.dccExtraLoss.toFixed(2)} hidden markup!)`,
        '',
        `TIPPING RULE [${countryObj.tipStatus}]:`,
        `  ${countryObj.tipNote}`,
        '',
        'TAX / VAT NOTE:',
        `  ${countryObj.taxNote}`,
        '',
        '(Decoded via cgibsonlab.com/projects/travel-money-decoder/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Cheat Sheet ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
