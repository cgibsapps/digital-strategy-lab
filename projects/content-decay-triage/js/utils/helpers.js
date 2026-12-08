export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function parseAuditCsv(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) {
        throw new Error('Paste CSV rows before running the triage audit.');
    }
    const lines = trimmed.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) {
        throw new Error('CSV needs a header row plus at least one URL row.');
    }
    const headers = lines[0].split(',').map(h => h.trim());
    return lines.slice(1).map((line, idx) => {
        const cols = line.split(',').map(c => c.trim());
        const obj = {};
        headers.forEach((h, i) => { obj[h] = cols[i] || ''; });
        return {
            url: obj.url || `/custom-page-${idx + 1}`,
            title: obj.title || obj.url || `Page ${idx + 1}`,
            rank: Number(obj.rank) || 12,
            monthlyClicks: Number(obj.monthlyClicks) || 0,
            trafficDeltaPct: Number(obj.trafficDeltaPct) || 0,
            demos6Mo: Number(obj.demos6Mo) || 0,
            monthsOld: Number(obj.monthsOld) || 12,
            intent: ['BOFU', 'MOFU', 'TOFU'].includes((obj.intent || '').toUpperCase())
                ? obj.intent.toUpperCase()
                : 'MOFU'
        };
    });
}

export function buildSprintPlanText(items) {
    const groups = {
        refresh: items.filter(i => i.bucket === 'refresh'),
        rewrite: items.filter(i => i.bucket === 'rewrite'),
        merge: items.filter(i => i.bucket === 'merge'),
        keep: items.filter(i => i.bucket === 'keep')
    };

    const fmt = (arr) => arr.length
        ? arr.map((r, i) => `  ${i + 1}. ${r.url} (Rank #${r.rank} | ${r.trafficDeltaPct}% trend | ${r.demos6Mo} demos)\n     -> ${r.recommendation}`).join('\n')
        : '  None in this bucket';

    return [
        'PRIORITIZED CONTENT DECAY & REFRESH SPRINT PLAN',
        `Total URLs Audited: ${items.length}`,
        `Breakdown: ${groups.refresh.length} Quick-Win Refreshes | ${groups.rewrite.length} Conversion/AI Rewrites | ${groups.merge.length} Merge & 301s | ${groups.keep.length} Leave Alone`,
        '==================================================',
        '',
        '1. SPRINT PRIORITY 1 — QUICK-WIN REFRESHES (FASTEST PIPELINE LIFT):',
        fmt(groups.refresh),
        '',
        '2. SPRINT PRIORITY 2 — REWRITE FOR CONVERSIONS & AI ANSWERS:',
        fmt(groups.rewrite),
        '',
        '3. TECHNICAL HOUSEKEEPING — MERGE & 301 REDIRECT:',
        fmt(groups.merge),
        '',
        '4. PROTECT & MONITOR — LEAVE ALONE:',
        fmt(groups.keep)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Sprint Plan ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
