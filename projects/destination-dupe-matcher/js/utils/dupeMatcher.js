import { DESTINATION_DUPES, VIBES } from '../data/dupesData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function getVibeLabel(id) {
    return (VIBES.find(v => v.id === id) || {}).label || id;
}

export function rankAllDupes(state) {
    const pickedVibes = state.vibes.length ? state.vibes : ['food', 'arts'];
    let pool = DESTINATION_DUPES.filter(d =>
        (state.continent === 'All 6 Continents' || d.continent === state.continent) &&
        (state.budget === 'all' || d.budget === state.budget)
    );
    let relaxedBudget = false;
    if (pool.length < 3) {
        pool = DESTINATION_DUPES.filter(d => state.continent === 'All 6 Continents' || d.continent === state.continent);
        relaxedBudget = state.budget !== 'all';
    }

    const ranked = pool.map(d => {
        const overlap = d.vibes.filter(v => pickedVibes.includes(v)).length;
        const pct = Math.min(99, Math.round(58 + (overlap / pickedVibes.length) * 35 + (d.savingsPct / 100) * 8));
        return { ...d, overlap, matchPct: pct };
    }).sort((a, b) => (b.overlap - a.overlap) || (b.savingsPct - a.savingsPct));

    return {
        ranked,
        relaxedBudget,
        totalPool: ranked.length
    };
}

export function buildDupeExport(state, visibleList) {
    const vibeLabels = state.vibes.map(getVibeLabel).join(' • ') || 'Walkable Food & Markets';
    return [
        `DESTINATION DUPE SHORTLIST (SKIP THE OVERCROWDED CLASSIC — TOP ${visibleList.length})`,
        `Region: ${state.continent} | Vibes: ${vibeLabels}`,
        '==================================================',
        '',
        ...visibleList.map((d, i) => [
            `${i + 1}. ${d.dupe} (${d.continent}) — ${d.matchPct}% Match`,
            `   Skip: ${d.skip} | Est. Savings: ~${d.savingsPct}% | Best Season: ${d.season}`,
            `   Why It Hits: ${d.why}`,
            ''
        ].join('\n')),
        '(Matched across 60 global niche spots at cgibsonlab.com/projects/destination-dupe-matcher/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Dupe Shortlist ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
