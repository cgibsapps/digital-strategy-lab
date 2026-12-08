export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatCurrency(num) {
    if (Math.abs(num) >= 1000000) {
        return `$${(num / 1000000).toFixed(2)}M`;
    }
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(num);
}

export function formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
}

export function buildForecastBrief({ presetLabel, inputs, forecast }) {
    const breakEvenText = forecast.programBreakEvenMonth
        ? `Month ${forecast.programBreakEvenMonth}`
        : 'Beyond Month 12 (requires conversion lift)';

    return [
        'B2B CONTENT-TO-PIPELINE & LTV:CAC FORECAST BRIEF',
        `Company Profile: ${presetLabel}`,
        `Content Strategy Mix: ${forecast.mix.label}`,
        `Strategic Health Verdict: ${forecast.statusLabel}`,
        '==================================================',
        '',
        'KEY BUSINESS INPUTS:',
        `- Average Contract Value (ACV): ${formatCurrency(inputs.acv)}`,
        `- Gross Margin / Annual Churn: ${inputs.grossMarginPct}% margin | ${inputs.annualChurnPct}% annual churn`,
        `- Monthly Content & SEO Retainer: ${formatCurrency(inputs.monthlyRetainer)} (${formatCurrency(forecast.annualProgramCost)}/year)`,
        `- Steady-State Organic Baseline: ${formatNumber(inputs.baseMonthlyVisits)} visits/month`,
        '',
        '12-MONTH UNIT ECONOMICS & PIPELINE PROJECTION:',
        `- Customer Lifetime Value (LTV): ${formatCurrency(forecast.ltv)}`,
        `- Blended Customer Acquisition Cost (CAC): ${formatCurrency(forecast.cac)}`,
        `- LTV:CAC Ratio: ${forecast.ltvCacRatio}x (B2B SaaS target: 3.0x+)`,
        `- CAC Payback Period: ${forecast.cacPaybackMonths} months`,
        `- Program Revenue Break-Even: ${breakEvenText}`,
        '',
        '12-MONTH FUNNEL OUTPUT:',
        `- Organic Visits: ${formatNumber(forecast.totalVisits)}`,
        `- Marketing Leads (MQLs): ${formatNumber(forecast.totalMqls)}`,
        `- Sales-Qualified Opportunities (SQLs): ${formatNumber(forecast.totalSqls)} (${formatCurrency(forecast.totalPipeline)} qualified pipeline)`,
        `- Projected Closed-Won Customers: ${forecast.totalWon} (${formatCurrency(forecast.totalRevenue)} new ARR)`,
        '',
        'STRATEGIC RECOMMENDATION:',
        forecast.statusSummary
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Brief ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
