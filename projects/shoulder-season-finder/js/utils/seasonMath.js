import { MONTHS } from '../data/destinationsData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function fToC(tempF) {
    return Math.round((tempF - 32) * (5 / 9));
}

export function scoreMonths(dest, prefs) {
    const peakPrice = Math.max(...dest.price);

    return MONTHS.map((month, idx) => {
        const tempF = dest.tempF[idx];
        const tempC = fToC(tempF);
        const rain = dest.rain[idx];
        const crowd = dest.crowd[idx];
        const price = dest.price[idx];

        const tempDiff = Math.abs(tempF - prefs.idealTempF);
        const tempScore = Math.max(0, 100 - tempDiff * 3.1);

        // Rain penalty scaled by user's rain tolerance (1 = hate rain, 3 = don't mind)
        const rainPenaltyMult = prefs.rainTolerance === 1 ? 1.35 : prefs.rainTolerance === 2 ? 0.9 : 0.45;
        const rainScore = Math.max(0, 100 - rain * rainPenaltyMult);

        // Crowd & price avoidance scaled by sensitivity (1 = low, 3 = high)
        const crowdAvg = (crowd + price) / 2;
        const crowdWeight = prefs.crowdSensitivity === 3 ? 0.46 : prefs.crowdSensitivity === 2 ? 0.34 : 0.18;
        const weatherWeight = 1 - crowdWeight;
        const weatherBlend = tempScore * 0.68 + rainScore * 0.32;
        const crowdScore = Math.max(0, 105 - crowdAvg);

        const totalScore = Math.round(weatherBlend * weatherWeight + crowdScore * crowdWeight);
        const savingsVsPeakPct = Math.max(0, Math.round(((peakPrice - price) / peakPrice) * 100));

        return {
            idx,
            month,
            tempF,
            tempC,
            rain,
            crowd,
            price,
            savingsVsPeakPct,
            totalScore
        };
    });
}

export function buildSeasonPlanExport(dest, top3, prefs) {
    return [
        `SHOULDER-SEASON SWEET SPOT PLAN — ${dest.name.toUpperCase()}`,
        `Continent: ${dest.continent} | Category: ${dest.tier === 'niche' ? 'Cool Niche Gem' : 'Iconic Classic'}`,
        `Preferences: Ideal High ${prefs.idealTempF}°F (${fToC(prefs.idealTempF)}°C) | Crowd Sensitivity ${prefs.crowdSensitivity}/3`,
        '==================================================',
        '',
        'TOP 3 SWEET-SPOT MONTHS:',
        ...top3.map((m, i) => `  ${i + 1}. ${m.month} — Score ${m.totalScore}/100 | Avg High ${m.tempF}°F (${m.tempC}°C) | Rain Index ${m.rain}% | ~${m.savingsVsPeakPct}% cheaper than peak`),
        '',
        `DESTINATION NOTE: ${dest.blurb}`,
        '(Planned via cgibsonlab.com/projects/shoulder-season-finder/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Season Plan ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
