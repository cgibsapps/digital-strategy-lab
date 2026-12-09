export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function slugifyFilename(str = '') {
    const clean = String(str)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return clean || 'campus-event-photo';
}

export function buildDrupalMediaBlock(state, heroContrast) {
    const baseName = slugifyFilename(state.filename);
    return [
        'DRUPAL MEDIA LIBRARY UPLOAD & ACCESSIBILITY BLOCK',
        '==================================================',
        `SEO-Safe Filenames:`,
        `  - Hero (16:9):   ${baseName}-hero-16x9.jpg`,
        `  - Story (4:3):   ${baseName}-story-4x3.jpg`,
        `  - Email (600px): ${baseName}-email-600w.jpg`,
        `  - Social (1:1):  ${baseName}-social-1x1.jpg`,
        '',
        `WCAG Alt Text (${state.altText.trim().length} chars):`,
        `  "${state.altText.trim()}"`,
        '',
        'Public Photo Caption:',
        `  ${state.caption.trim()}`,
        '',
        `Photo Credit / Source: ${state.credit.trim()}`,
        `Hero Text Overlay Contrast: ${heroContrast ? `${heroContrast}:1 (${heroContrast >= 4.5 ? 'PASS WCAG AA' : 'FAIL — Increase Scrim'})` : 'N/A'}`,
        `Event Photo Release / Consent Verified: ${state.consentVerified ? 'YES — Cleared for public web, email & social' : 'PENDING — Confirm release before publishing featured portraits'}`
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Media Block ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
