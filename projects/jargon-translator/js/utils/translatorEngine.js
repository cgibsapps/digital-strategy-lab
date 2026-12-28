import { JARGON_RULES } from '../data/jargonDictionary.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function translateJargon(rawText, dialLevel = 'real') {
    const source = String(rawText || '').trim();
    if (!source) {
        return {
            translated: 'Paste a corporate sentence on the left, or click "Generate Peak Corporate Speak", to see the translation.',
            hits: [],
            densityScore: 0,
            verdict: 'Waiting for Text'
        };
    }

    let output = source;
    const hits = [];

    for (const rule of JARGON_RULES) {
        const matches = source.match(rule.pattern);
        if (matches && matches.length > 0) {
            const replacement = rule[dialLevel] || rule.real;
            hits.push({
                phrase: rule.phrase,
                count: matches.length,
                meaning: replacement
            });
            output = output.replace(rule.pattern, (matched) => {
                const startsUpper = matched[0] === matched[0].toUpperCase() && matched[0] !== matched[0].toLowerCase();
                return startsUpper
                    ? replacement.charAt(0).toUpperCase() + replacement.slice(1)
                    : replacement;
            });
        }
    }

    const words = source.split(/\s+/).filter(Boolean).length;
    const totalHits = hits.reduce((sum, h) => sum + h.count, 0);
    const densityScore = Math.min(100, Math.round((totalHits / Math.max(8, words / 3.5)) * 100));

    let verdict = 'Reads Like a Real Person ✓';
    let tone = 'green';
    if (densityScore >= 65) {
        verdict = 'Peak Buzzword Theater';
        tone = 'red';
    } else if (densityScore >= 25) {
        verdict = 'Mild Corporate Fog';
        tone = 'amber';
    }

    if (hits.length === 0) {
        const note = dialLevel === 'blunt'
            ? 'Honestly? This already reads like a real human wrote it. No translation needed, ship it.'
            : 'No corporate buzzwords detected. This already reads like a real person wrote it.';
        return {
            translated: source,
            noJargonNote: note,
            hits: [],
            densityScore: 0,
            verdict,
            tone
        };
    }

    return {
        translated: output,
        noJargonNote: '',
        hits,
        densityScore,
        verdict,
        tone
    };
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Translation ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
