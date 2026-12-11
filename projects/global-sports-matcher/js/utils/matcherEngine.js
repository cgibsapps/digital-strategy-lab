import { TOP_20_SPORTS, NON_SPORT_TRAITS } from '../data/top20Sports.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function matchSportsForTraits(selectedTraits) {
    const picked = selectedTraits.length ? selectedTraits : ['drama', 'noAds'];

    const scored = TOP_20_SPORTS.map(sp => {
        const overlap = sp.traits.filter(t => picked.includes(t));
        const coverage = overlap.length / picked.length;
        const specificity = overlap.length / sp.traits.length;
        const pct = Math.min(99, Math.round(50 + coverage * 35 + specificity * 15));
        return {
            ...sp,
            matchedTraits: overlap,
            matchPct: pct
        };
    }).sort((a, b) => (b.matchedTraits.length - a.matchedTraits.length) || (b.matchPct - a.matchPct) || (a.rank - b.rank));

    return scored.slice(0, 3);
}

export function buildMatchExport(selectedTraits, top3) {
    const traitLabels = selectedTraits.map(id => (NON_SPORT_TRAITS.find(t => t.id === id) || {}).label || id);
    return [
        'MY GLOBAL SPORTS MATCH GUIDE (FOR NON-SPORTS PEOPLE)',
        `What I Actually Enjoy: ${traitLabels.join(' • ') || 'Drama & Continuous Action'}`,
        '==================================================',
        '',
        ...top3.map((s, idx) => [
            `${idx + 1}. ${s.name} — ${s.matchPct}% Match (#${s.rank} Worldwide • ${s.fans})`,
            `   Origin: ${s.origin}`,
            `   How to Watch Your First Match: ${s.firstWatch}`,
            ''
        ].join('\n')),
        '(Matched across the Top 20 global sports at cgibsonlab.com/projects/global-sports-matcher/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Match Guide ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
