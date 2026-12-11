export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const CHARGED_WORDS = [
    { word: 'corrupt', suggestion: 'documented ethics concern / potential conflict' },
    { word: 'rigged', suggestion: 'lacking transparent bidding / undisclosed process' },
    { word: 'crooked', suggestion: 'flagged in public filings' },
    { word: 'illegal', suggestion: 'appears to violate federal ethics rules (until a court rules)' },
    { word: 'radical', suggestion: 'describe the specific policy or action factually' },
    { word: 'disgusting', suggestion: 'let the documented facts speak for themselves' },
    { word: 'sham', suggestion: 'shell entity with no public business operations' }
];

export function auditNonpartisanTone(state) {
    const combined = `${state.headline} ${state.finding} ${state.whyItMatters}`.toLowerCase();
    const hits = CHARGED_WORDS.filter(item => new RegExp(`\\b${item.word}\\b`, 'i').test(combined));
    const missingReceipt = !(state.receipt || '').trim();
    return {
        isClean: hits.length === 0 && !missingReceipt,
        hits,
        missingReceipt
    };
}

export function generateAllChannels(state) {
    const web = [
        `HEADLINE: ${state.headline}`,
        `STATUS TAG: ${state.status}`,
        '',
        'PLAIN-ENGLISH LEAD (FOR WEB ARTICLE):',
        `${state.finding}`,
        '',
        'WHY IT MATTERS TO EVERYDAY PEOPLE:',
        `${state.whyItMatters}`,
        '',
        'PRIMARY SOURCE RECEIPT (LINK IN PARAGRAPH 2):',
        `Source: ${state.receipt || '[ADD EXACT DOCUMENT / FILING CITATION BEFORE PUBLISHING]'}`,
        '',
        'DESIGNER BRIEF (DIGITAL CONTENT & DESIGN SPECIALIST):',
        '• Build 1 clean 1200x675 receipt callout graphic highlighting the key date/number from the primary document.',
        '• Keep alt text descriptive and WCAG AA contrast >= 4.5:1.'
    ].join('\n');

    const video = [
        '60-SECOND VERTICAL VIDEO SCRIPT (REELS / TIKTOK / SHORTS)',
        'Owner: Video Producer | Tone: Calm, factual, receipt-on-screen',
        '',
        '[0:00–0:06 HOOK — SHOW DOCUMENT ON SCREEN]',
        `"${state.headline}."`,
        '',
        '[0:06–0:28 THE RECEIPT — ZOOM IN ON HIGHLIGHTED LINE]',
        `"Here is what the public record actually shows: ${state.finding}"`,
        '',
        '[0:28–0:46 WHY THIS MATTERS]',
        `"Why does this matter? ${state.whyItMatters}"`,
        '',
        '[0:46–0:60 STATUS & CALL TO ACTION]',
        `"Current status: ${state.status}. You can read the primary documents yourself at the link in our bio — because sunlight works best when everyone can see the receipts."`
    ].join('\n');

    const social = [
        'MULTI-PLATFORM SOCIAL THREAD (BLUESKY / X / THREADS / LINKEDIN)',
        'Owner: Social Media Manager',
        '',
        `POST 1 (THE HEADLINE):`,
        `NEW (${state.status}): ${state.headline}. Here is what the public records show — and why it matters. 🧵`,
        '',
        `POST 2 (THE RECEIPT):`,
        `${state.finding}`,
        `Primary record: ${state.receipt || '[Attach document screenshot + alt text]'}`,
        '',
        `POST 3 (THE TAKEAWAY + LINK):`,
        `${state.whyItMatters} Read the full breakdown and view the original documents here: [URL with ?utm_source=social&utm_medium=organic&utm_campaign=rapid_response]`
    ].join('\n');

    const email = [
        'RAPID-RESPONSE DONOR EMAIL DRAFT (FACT-FIRST, ZERO CLICKBAIT)',
        'Owner: Digital Fundraising Coordinator + Digital Director QA',
        '',
        `SUBJECT LINE A: ${state.status}: ${state.headline.slice(0, 56)}`,
        `SUBJECT LINE B: What we just uncovered in public records`,
        `PREHEADER: Read the primary documents — and help power our next investigation.`,
        '',
        'BODY:',
        'Friend,',
        '',
        `Today we are sharing an important update: ${state.finding}`,
        '',
        `${state.whyItMatters}`,
        '',
        `Getting public records like this (${state.receipt || 'primary filings'}) takes months of legal follow-through and careful research. We never take corporate PAC money—our investigations run on grassroots supporters who care about accountable government.`,
        '',
        '[BUTTON: Read the Documents & Chip In $15]',
        '',
        'Thank you for standing up for transparency.',
        '— The Research & Digital Team'
    ].join('\n');

    return { web, video, social, email };
}

export function buildFullPackExport(state, channels, tone) {
    return [
        `RAPID-RESPONSE 4-CHANNEL LAUNCH PACK — ${state.status.toUpperCase()}`,
        `Tone Check: ${tone.isClean ? 'PASSED (Factual & Nonpartisan)' : 'REVIEW FLAGGED TERMS BEFORE PUBLISHING'}`,
        '==================================================',
        '',
        '--- 1. WEB EXPLAINER & DESIGN BRIEF ---',
        channels.web,
        '',
        '--- 2. 60-SECOND VIDEO SCRIPT ---',
        channels.video,
        '',
        '--- 3. SOCIAL THREAD ---',
        channels.social,
        '',
        '--- 4. RAPID-RESPONSE DONOR EMAIL ---',
        channels.email,
        '',
        '(Built via cgibsonlab.com/projects/rapid-response-kit/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied 4-Channel Pack ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
