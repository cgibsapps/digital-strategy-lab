export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(num);
}

export function calculateKeywordMatchup(inputs) {
    const bofuClicksYr = inputs.bofuVol * (inputs.bofuCtr / 100) * 12;
    const bofuLeadsYr = bofuClicksYr * (inputs.bofuConv / 100);
    const bofuDealsYr = bofuLeadsYr * (inputs.bofuWin / 100);
    const bofuArrYr = bofuDealsYr * inputs.acv;

    const tofuClicksYr = inputs.tofuVol * (inputs.tofuCtr / 100) * 12;
    const tofuLeadsYr = tofuClicksYr * (inputs.tofuConv / 100);
    const tofuDealsYr = tofuLeadsYr * (inputs.tofuWin / 100);
    const tofuArrYr = tofuDealsYr * inputs.acv;

    const multiplier = tofuArrYr > 0 ? Number((bofuArrYr / tofuArrYr).toFixed(1)) : 0;
    const volumeRatio = inputs.bofuVol > 0 ? Math.round(inputs.tofuVol / inputs.bofuVol) : 0;

    return {
        bofu: {
            clicksYr: Math.round(bofuClicksYr),
            leadsYr: Number(bofuLeadsYr.toFixed(1)),
            dealsYr: Number(bofuDealsYr.toFixed(1)),
            arrYr: Math.round(bofuArrYr)
        },
        tofu: {
            clicksYr: Math.round(tofuClicksYr),
            leadsYr: Number(tofuLeadsYr.toFixed(1)),
            dealsYr: Number(tofuDealsYr.toFixed(1)),
            arrYr: Math.round(tofuArrYr)
        },
        multiplier,
        volumeRatio
    };
}

export function buildClientPitch(inputs, math) {
    return `Even though "${inputs.bofuKeyword}" only shows ${inputs.bofuVol} monthly searches in SEO tools (${math.volumeRatio}x smaller than "${inputs.tofuKeyword}"), everyone searching it is actively ready to evaluate vendors. At a ${formatCurrency(inputs.acv)} average contract value, capturing Page 1 for this single buyer keyword projects ${formatCurrency(math.bofu.arrYr)}/year in closed ARR (~${math.bofu.dealsYr} deals) versus ${formatCurrency(math.tofu.arrYr)}/year from the high-volume glossary post, making the low-volume term ${math.multiplier}x more valuable to pipeline.`;
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Pitch ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
