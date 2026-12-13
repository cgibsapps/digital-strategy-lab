export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function splitCsvRow(line) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            inQuotes = !inQuotes;
        } else if (ch === ',' && !inQuotes) {
            out.push(cur.trim());
            cur = '';
        } else {
            cur += ch;
        }
    }
    out.push(cur.trim());
    return out;
}

export function parseAuditCsv(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) {
        throw new Error('Upload a .CSV file or paste CSV rows before running the triage audit.');
    }
    const lines = trimmed.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) {
        throw new Error('CSV needs a header row plus at least one URL row.');
    }
    const headers = splitCsvRow(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

    const pick = (obj, keys, fallback) => {
        for (const k of keys) {
            if (obj[k] !== undefined && obj[k] !== '') return obj[k];
        }
        return fallback;
    };

    return lines.slice(1).map((line, idx) => {
        const cols = splitCsvRow(line);
        const obj = {};
        headers.forEach((h, i) => { obj[h] = (cols[i] || '').replace(/^"|"$/g, ''); });

        const url = pick(obj, ['url', 'toppages', 'page', 'landingpage', 'path'], `/custom-page-${idx + 1}`);
        const title = pick(obj, ['title', 'pagetitle', 'headline'], url);
        const rank = Math.round(Number(pick(obj, ['rank', 'position', 'avgposition'], 12))) || 12;
        const monthlyClicks = Math.round(Number(String(pick(obj, ['monthlyclicks', 'clicks', 'sessions', 'views'], 0)).replace(/,/g, ''))) || 0;
        const trafficDeltaPct = Math.round(Number(String(pick(obj, ['trafficdeltapct', 'trend', 'delta', 'change'], -15)).replace(/%/g, ''))) || 0;
        const demos6Mo = Math.round(Number(pick(obj, ['demos6mo', 'demos', 'conversions', 'leads'], 0))) || 0;
        const monthsOld = Math.round(Number(pick(obj, ['monthsold', 'age', 'months'], 18))) || 18;
        const rawIntent = String(pick(obj, ['intent', 'stage'], 'MOFU')).toUpperCase();
        const intent = ['BOFU', 'MOFU', 'TOFU'].includes(rawIntent) ? rawIntent : 'MOFU';

        return { url, title, rank, monthlyClicks, trafficDeltaPct, demos6Mo, monthsOld, intent };
    });
}

export function buildTriagedCsv(items) {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['URL', 'Title', 'Rank', 'Monthly Clicks', '6-Mo Trend %', 'Demos', 'Months Old', 'Intent', 'Triage Bucket', 'Recommended Action'];
    const rows = items.map(r => [
        r.url, r.title, r.rank, r.monthlyClicks, r.trafficDeltaPct, r.demos6Mo, r.monthsOld, r.intent, r.bucketMeta.label, r.recommendation
    ].map(q).join(','));
    return [header.map(q).join(','), ...rows].join('\n');
}

export function triggerCsvDownload(csvText, filename = 'content-decay-triage-sprint.csv') {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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
