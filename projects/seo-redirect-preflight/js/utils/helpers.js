import { ONPAGE_CHECKLIST } from '../data/preflightData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function truncateForSerp(text = '', maxLen = 60) {
    if (text.length <= maxLen) return text;
    return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

export function evaluateSnippet(snippet) {
    const titleLen = snippet.title.trim().length;
    const descLen = snippet.description.trim().length;
    const slugLen = snippet.slug.trim().length;
    const kw = snippet.keyword.trim().toLowerCase();

    const titleStatus = titleLen === 0 ? 'bad' : titleLen <= 60 ? 'ok' : titleLen <= 68 ? 'warn' : 'bad';
    const descStatus = descLen === 0 ? 'bad' : descLen >= 110 && descLen <= 155 ? 'ok' : descLen <= 165 ? 'warn' : 'bad';

    const autoChecks = [
        {
            label: 'Title Tag Length (<= 60 chars)',
            pass: titleLen > 0 && titleLen <= 60,
            note: `${titleLen} chars`
        },
        {
            label: 'Meta Description Length (110–155 chars)',
            pass: descLen >= 110 && descLen <= 155,
            note: `${descLen} chars`
        },
        {
            label: 'Primary Keyword in Title Tag',
            pass: kw ? snippet.title.toLowerCase().includes(kw) : false,
            note: kw || 'Enter keyword'
        },
        {
            label: 'Primary Keyword in H1 Heading',
            pass: kw ? snippet.h1.toLowerCase().includes(kw) : false,
            note: kw ? (snippet.h1.toLowerCase().includes(kw) ? 'Matched' : 'Missing') : 'Enter keyword'
        },
        {
            label: 'Clean Short URL Slug (<= 65 chars, no year trap)',
            pass: slugLen > 1 && slugLen <= 65 && !/20\d{2}/.test(snippet.slug),
            note: `${slugLen} chars`
        }
    ];

    return { titleLen, descLen, slugLen, titleStatus, descStatus, autoChecks };
}

export function buildQaSignoffText(snippet, checks) {
    const ev = evaluateSnippet(snippet);
    const doneManual = ONPAGE_CHECKLIST.filter(c => checks[c.id]).length;
    return [
        'PRE-PUBLISH SEO & ON-PAGE QA SIGN-OFF',
        `Target URL: ${snippet.domain}${snippet.slug}`,
        `Primary Keyword: ${snippet.keyword}`,
        `Title Tag (${ev.titleLen} chars): ${snippet.title}`,
        `Meta Description (${ev.descLen} chars): ${snippet.description}`,
        `H1 Heading: ${snippet.h1}`,
        '==================================================',
        '',
        'AUTOMATED METADATA CHECKS:',
        ...ev.autoChecks.map(c => `  [${c.pass ? 'PASS' : 'FIX '}] ${c.label} (${c.note})`),
        '',
        `EDITORIAL & TECHNICAL CHECKLIST (${doneManual}/${ONPAGE_CHECKLIST.length} Complete):`,
        ...ONPAGE_CHECKLIST.map(c => `  [${checks[c.id] ? 'x' : ' '}] ${c.label}`)
    ].join('\n');
}

export function buildRedirectReportText(validation) {
    return [
        '301 REDIRECT MAP PREFLIGHT REPORT',
        `Rules Scanned: ${validation.rules.length} | Critical Errors: ${validation.errorCount} | Warnings: ${validation.warnCount}`,
        '==================================================',
        '',
        validation.issues.length
            ? 'ISSUES DETECTED BEFORE LAUNCH:'
            : 'ALL CHECKS PASSED — READY FOR ENGINEERING DEPLOY!',
        ...validation.issues.map((i, idx) => `  ${idx + 1}. [${i.type.toUpperCase()}] ${i.detail}`)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel, successLabel = 'Copied ✓') {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = successLabel;
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}

export function triggerTextDownload(content, filename, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
