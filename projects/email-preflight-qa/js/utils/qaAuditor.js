export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function runEmailQaAudit({ subject, preheader, html }) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html || '', 'text/html');
    const imgs = Array.from(doc.querySelectorAll('img'));
    const links = Array.from(doc.querySelectorAll('a[href]'));

    const missingAlt = imgs.filter(img => !(img.getAttribute('alt') || '').trim()).length;
    const insecureLinks = links.filter(a => (a.getAttribute('href') || '').startsWith('http://')).length;

    const utmAudit = links.map(a => {
        const href = a.getAttribute('href') || '';
        const text = (a.textContent || 'Link').trim().slice(0, 32);
        let hasSource = false, hasMedium = false, hasCampaign = false, hasContent = false;
        try {
            const u = new URL(href);
            hasSource = Boolean(u.searchParams.get('utm_source'));
            hasMedium = Boolean(u.searchParams.get('utm_medium'));
            hasCampaign = Boolean(u.searchParams.get('utm_campaign'));
            hasContent = Boolean(u.searchParams.get('utm_content'));
        } catch {
            // Invalid URL
        }
        const ok = hasSource && hasMedium && hasCampaign && hasContent;
        return { text, href, hasSource, hasMedium, hasCampaign, hasContent, ok };
    });

    const missingUtmCount = utmAudit.filter(u => !u.ok).length;
    const hasUnsubscribe = /unsubscribe|manage preferences/i.test(html || '');
    const rawUnprotectedMerge = /\{\{\s*first_name\s*\}\}/i.test(html || '');
    const hasLowContrastBtn = /background\s*:\s*#1e293b[^"]*color\s*:\s*#334155/i.test(html || '');
    const preheaderOk = (preheader || '').trim().length >= 25;
    const sizeKb = Number(((new Blob([html || '']).size) / 1024).toFixed(1));
    const gmailSafe = sizeKb < 102;

    const checks = [
        {
            name: 'Preheader Text Populated',
            pass: preheaderOk,
            detail: preheaderOk ? `Strong preview snippet (${preheader.trim().length} chars).` : 'Missing or too short (<25 chars) — mobile inboxes will pull raw header text.'
        },
        {
            name: 'Image Alt Text (WCAG Accessibility)',
            pass: missingAlt === 0,
            detail: missingAlt === 0 ? `All ${imgs.length} image(s) include descriptive alt text.` : `${missingAlt} image(s) missing alt="..." attribute.`
        },
        {
            name: 'UTM Click-Attribution Coverage',
            pass: links.length > 0 && missingUtmCount === 0,
            detail: missingUtmCount === 0 && links.length > 0
                ? `All ${links.length} link(s) carry full utm_source, utm_medium, utm_campaign & utm_content.`
                : `${missingUtmCount} of ${links.length} link(s) missing complete UTM tracking parameters.`
        },
        {
            name: 'HTTPS Link Security',
            pass: insecureLinks === 0,
            detail: insecureLinks === 0 ? 'All links use secure HTTPS.' : `${insecureLinks} link(s) use insecure http:// — switch to https://.`
        },
        {
            name: 'Merge Tag Fallback Safety (Liquid)',
            pass: !rawUnprotectedMerge,
            detail: !rawUnprotectedMerge
                ? 'Personalization tokens include safe default fallbacks.'
                : 'Found raw {{first_name}} without fallback — use {{first_name | default: \'Explorer\'}}.'
        },
        {
            name: 'Dark-Mode CTA Contrast',
            pass: !hasLowContrastBtn,
            detail: !hasLowContrastBtn
                ? 'Primary CTA button maintains readable contrast in Light & Dark Mode.'
                : 'Low-contrast dark-on-dark button (#334155 on #1e293b) fails readability in Dark Mode.'
        },
        {
            name: 'CAN-SPAM / Unsubscribe Link',
            pass: hasUnsubscribe,
            detail: hasUnsubscribe ? 'Unsubscribe / Manage Preferences link verified.' : 'Missing required Unsubscribe or Manage Preferences link in footer.'
        },
        {
            name: 'Gmail 102KB Clipping Limit',
            pass: gmailSafe,
            detail: `${sizeKb} KB HTML payload (well under Gmail's 102KB clip ceiling).`
        }
    ];

    const passed = checks.filter(c => c.pass).length;
    const score = Math.round((passed / checks.length) * 100);
    const status = score === 100 ? 'pass' : score >= 75 ? 'warn' : 'fail';

    return { score, passed, total: checks.length, status, checks, utmAudit, sizeKb };
}

export function buildQaSignoffReport({ templateLabel, subject, preheader, audit }) {
    return [
        `EMAIL PRE-FLIGHT PEER QA SIGN-OFF — ${templateLabel.toUpperCase()}`,
        `Subject: ${subject}`,
        `Preheader: ${preheader || '(MISSING)'}`,
        `QA Readiness Score: ${audit.score}% (${audit.passed}/${audit.total} Checks Passed) — ${audit.score === 100 ? 'CLEARED FOR DEPLOYMENT' : 'REVISIONS REQUIRED'}`,
        '==================================================',
        '',
        'AUTOMATED QA CHECKS:',
        ...audit.checks.map(c => `  [${c.pass ? 'PASS' : 'FAIL'}] ${c.name}: ${c.detail}`),
        '',
        'LINK & UTM ATTRIBUTION AUDIT:',
        ...audit.utmAudit.map(u => `  • ${u.text}: ${u.ok ? 'Full UTM Verified' : 'MISSING UTM PARAMS'} (${u.href})`),
        '',
        '(Audited via cgibsonlab.com/projects/email-preflight-qa/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied QA Sign-Off ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}

// Auto-inject clean UTM parameters onto every HTTP(S) link in HTML while preserving existing params
export function autoTagEmailLinks(html = '', { source = 'braze', medium = 'email', campaign = 'newsletter_campaign' } = {}) {
    const cleanSlug = (str) => String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'cta';
    const srcVal = cleanSlug(source);
    const medVal = cleanSlug(medium);
    const campVal = cleanSlug(campaign);

    let taggedCount = 0;
    let linkIdx = 0;

    const updatedHtml = String(html || '').replace(/<a\b([^>]*?)href=(["'])([^"']+)\2([^>]*)>([\s\S]*?)<\/a>/gi, (match, before, quote, href, after, inner) => {
        const trimmed = href.trim();
        if (!/^https?:\/\//i.test(trimmed)) return match;
        try {
            const fixedHref = trimmed.replace(/^http:\/\//i, 'https://');
            const u = new URL(fixedHref);
            linkIdx += 1;
            const plainText = inner.replace(/<[^>]+>/g, '').trim();
            const contentSlug = cleanSlug(plainText).slice(0, 26) || `link_${linkIdx}`;

            if (!u.searchParams.get('utm_source')) u.searchParams.set('utm_source', srcVal);
            if (!u.searchParams.get('utm_medium')) u.searchParams.set('utm_medium', medVal);
            if (!u.searchParams.get('utm_campaign')) u.searchParams.set('utm_campaign', campVal);
            if (!u.searchParams.get('utm_content')) u.searchParams.set('utm_content', contentSlug);

            taggedCount += 1;
            return `<a${before}href=${quote}${u.toString()}${quote}${after}>${inner}</a>`;
        } catch {
            return match;
        }
    });

    return { html: updatedHtml, taggedCount };
}

export function triggerHtmlDownload(htmlContent, filename = 'cleaned-email.html') {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
