import { SPORTS_PROFILES, CONTEXT_OPTIONS, SACRIFICE_DECISIONS } from '../data/athleteData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function clamp(v, lo = 0, hi = 100) {
    return Math.max(lo, Math.min(hi, Math.round(v)));
}

export function evaluateAthletePath(state) {
    const sport = SPORTS_PROFILES[state.sportId] || SPORTS_PROFILES.basketball;
    const inc = CONTEXT_OPTIONS.income.find(x => x.id === state.income) || CONTEXT_OPTIONS.income[1];
    const geo = CONTEXT_OPTIONS.geography.find(x => x.id === state.geography) || CONTEXT_OPTIONS.geography[0];
    const sup = CONTEXT_OPTIONS.support.find(x => x.id === state.support) || CONTEXT_OPTIONS.support[0];
    const gen = CONTEXT_OPTIONS.genetics.find(x => x.id === state.genetics) || CONTEXT_OPTIONS.genetics[1];
    const acc = CONTEXT_OPTIONS.access.find(x => x.id === state.access) || CONTEXT_OPTIONS.access[1];

    // Weight income multiplier by each sport's true pay-to-play cost sensitivity
    const effectiveIncomeMult = 1 + (inc.mult - 1) * (0.45 + sport.costSensitivity * 0.85);

    let probPct = sport.baseHsToProPct * effectiveIncomeMult * geo.mult * sup.mult * gen.mult * acc.mult;
    let injuryRisk = 28 + (sup.burnout || 0) + (acc.burnout || 0);
    let financialStrain = 25 + Math.round(inc.finance * (0.5 + sport.costSensitivity * 0.8));
    let lifeReadiness = 62;

    SACRIFICE_DECISIONS.forEach(dec => {
        const chosen = state.choices[dec.id] === 'A' ? dec.optA : dec.optB;
        probPct *= chosen.mult;
        injuryRisk += chosen.injury;
        financialStrain += chosen.finance;
        lifeReadiness += chosen.life;
    });

    // If injury/burnout risk gets extreme (>75), it actively drags down pro odds
    if (injuryRisk > 70) {
        probPct *= Math.max(0.45, 1 - (injuryRisk - 70) / 80);
    }

    probPct = Math.max(0.005, Math.min(48, probPct));
    injuryRisk = clamp(injuryRisk, 5, 98);
    financialStrain = clamp(financialStrain, 5, 98);
    lifeReadiness = clamp(lifeReadiness, 10, 98);

    let tier = 'High School / Club Standout';
    let summary = 'Even with immense dedication, the structural funnel in pro sports is tiny—making college opportunity and life-after-sports prep the biggest real win.';

    if (probPct >= 8) {
        tier = 'Legitimate Pro Prospect / Draft Radar';
        summary = 'Rare combination of elite physical traits, smart durability decisions, and high-visibility access puts this athlete in the tiny fraction who genuinely get scouted for pro rosters.';
    } else if (probPct >= 2.2) {
        tier = 'D1 / Minor-League / Overseas Pro Path';
        summary = 'Strong trajectory for college athletics, developmental leagues, or international pro contracts—where staying healthy and finishing a degree keeps every door open.';
    } else if (probPct >= 0.5) {
        tier = 'College Scholarship / Varsity Contender';
        summary = 'Realistic shot at college competition (D1/D2/D3/NAIA) where sports can pay for education and build lifelong leadership habits.';
    }

    const oneIn = Math.max(2, Math.round(100 / probPct));

    return {
        sport,
        probPct,
        oneIn,
        injuryRisk,
        financialStrain,
        lifeReadiness,
        tier,
        summary
    };
}

export function buildAthleteReport(state, res) {
    const pickLabel = (group, id) => (CONTEXT_OPTIONS[group].find(x => x.id === id) || {}).label || id;
    return [
        `PRO ATHLETE ODDS & SACRIFICE SIMULATION — ${res.sport.label.toUpperCase()}`,
        `Estimated Pro Odds: ${res.probPct >= 1 ? res.probPct.toFixed(2) : res.probPct.toFixed(3)}% (~1 in ${res.oneIn.toLocaleString('en-US')})`,
        `Projected Outcome Tier: ${res.tier}`,
        `Meters: Injury/Burnout Risk ${res.injuryRisk}/100 | Financial Strain ${res.financialStrain}/100 | Life-After-Sports ${res.lifeReadiness}/100`,
        '==================================================',
        '',
        'STARTING PLAYING FIELD:',
        `  - Family Income: ${pickLabel('income', state.income)}`,
        `  - Geography: ${pickLabel('geography', state.geography)}`,
        `  - Support System: ${pickLabel('support', state.support)}`,
        `  - Physical Profile: ${pickLabel('genetics', state.genetics)}`,
        `  - Training Access: ${pickLabel('access', state.access)}`,
        '',
        'SACRIFICE DECISIONS MADE:',
        ...SACRIFICE_DECISIONS.map(d => {
            const c = state.choices[d.id] === 'A' ? d.optA : d.optB;
            return `  • ${d.title}: ${c.label}`;
        }),
        '',
        `TAKEAWAY: ${res.summary}`,
        '(Explore at cgibsonlab.com/projects/pro-athlete-simulator/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Journey Report ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
