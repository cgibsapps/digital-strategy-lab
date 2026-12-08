import { ONPAGE_CHECKLIST } from '../data/preflightData.js';
import { escapeHtml, truncateForSerp, evaluateSnippet } from '../utils/helpers.js';

export function renderSnippetChecker(container, state) {
    if (!container) return;
    const s = state.snippet;
    const ev = evaluateSnippet(s);

    const previewTitle = truncateForSerp(s.title, state.device === 'mobile' ? 54 : 60);
    const previewDesc = truncateForSerp(s.description, state.device === 'mobile' ? 120 : 155);
    const titlePct = Math.min(100, Math.round((ev.titleLen / 60) * 100));
    const descPct = Math.min(100, Math.round((ev.descLen / 155) * 100));

    const autoHtml = ev.autoChecks.map(c => `
        <div class="auto-check-pill ${c.pass ? 'pass' : 'fail'}">
            <span>${c.pass ? '✓' : '✕'} ${escapeHtml(c.label)}</span>
            <strong>${escapeHtml(c.note)}</strong>
        </div>
    `).join('');

    const manualDone = ONPAGE_CHECKLIST.filter(c => state.checks[c.id]).length;
    const autoDone = ev.autoChecks.filter(c => c.pass).length;
    const totalScore = Math.round(((manualDone + autoDone) / (ONPAGE_CHECKLIST.length + ev.autoChecks.length)) * 100);
    const scoreBadge = totalScore >= 85 ? 'badge-green' : totalScore >= 60 ? 'badge-amber' : 'badge-red';

    const checklistHtml = ONPAGE_CHECKLIST.map(item => `
        <label class="qa-check-label">
            <input type="checkbox" data-qa-check="${escapeHtml(item.id)}" ${state.checks[item.id] ? 'checked' : ''}>
            <span>${escapeHtml(item.label)}</span>
        </label>
    `).join('');

    container.innerHTML = `
        <div class="preflight-grid">
            <section class="panel" aria-labelledby="metaEditHeading">
                <div class="panel-title-row">
                    <h2 id="metaEditHeading" class="panel-title">1. Page Metadata &amp; Slug</h2>
                    <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                        <button type="button" class="btn-ghost" data-sample="needsTrim">Load Too-Long Draft</button>
                        <button type="button" class="btn-secondary" data-sample="clean">Load Clean Optimized Sample</button>
                    </div>
                </div>

                <div class="field-block">
                    <label class="field-label" for="snKeyword">Target Primary Keyword</label>
                    <input id="snKeyword" class="field-input" data-sn="keyword" value="${escapeHtml(s.keyword)}">
                </div>

                <div class="field-block">
                    <label class="field-label" for="snTitle">SEO Title Tag (Ideal: 50&ndash;60 chars)</label>
                    <input id="snTitle" class="field-input" data-sn="title" value="${escapeHtml(s.title)}">
                    <div class="meter-row">
                        <span>${ev.titleLen <= 60 ? 'Fits cleanly without Google truncation' : 'Too long — Google will cut off the end'}</span>
                        <strong>${ev.titleLen} / 60 chars</strong>
                    </div>
                    <div class="meter-bar"><div class="meter-fill ${ev.titleStatus}" style="width:${titlePct}%;"></div></div>
                </div>

                <div class="field-block">
                    <label class="field-label" for="snDesc">Meta Description (Ideal: 110&ndash;155 chars)</label>
                    <textarea id="snDesc" class="field-textarea" rows="3" data-sn="description">${escapeHtml(s.description)}</textarea>
                    <div class="meter-row">
                        <span>${ev.descLen <= 155 && ev.descLen >= 110 ? 'Optimal snippet length' : ev.descLen > 155 ? 'Will truncate in search results' : 'A bit short — add clear value prop & CTA'}</span>
                        <strong>${ev.descLen} / 155 chars</strong>
                    </div>
                    <div class="meter-bar"><div class="meter-fill ${ev.descStatus}" style="width:${descPct}%;"></div></div>
                </div>

                <div class="field-block">
                    <label class="field-label" for="snSlug">URL Slug</label>
                    <input id="snSlug" class="field-input" data-sn="slug" value="${escapeHtml(s.slug)}">
                </div>

                <div class="field-block" style="margin-bottom:0;">
                    <label class="field-label" for="snH1">On-Page H1 Heading</label>
                    <input id="snH1" class="field-input" data-sn="h1" value="${escapeHtml(s.h1)}">
                </div>
            </section>

            <section class="panel" aria-labelledby="serpPrevHeading">
                <div class="panel-title-row">
                    <h2 id="serpPrevHeading" class="panel-title">2. Live Google Preview &amp; QA Gate</h2>
                    <span class="badge ${scoreBadge}">${totalScore}% Ready to Publish</span>
                </div>

                <div style="display:flex;gap:0.45rem;margin-bottom:0.85rem;" role="group" aria-label="Preview device">
                    <button type="button" class="chip-btn" data-device="desktop" aria-pressed="${state.device === 'desktop' ? 'true' : 'false'}">Desktop Preview</button>
                    <button type="button" class="chip-btn" data-device="mobile" aria-pressed="${state.device === 'mobile' ? 'true' : 'false'}">Mobile Preview</button>
                </div>

                <div class="serp-preview-card ${state.device === 'mobile' ? 'mobile-sim' : ''}">
                    <div class="serp-site-line">VaultGrid</div>
                    <div class="serp-url-line">${escapeHtml(s.domain)}${escapeHtml(s.slug)}</div>
                    <h3 class="serp-title-line">${escapeHtml(previewTitle)}</h3>
                    <p class="serp-desc-line">${escapeHtml(previewDesc)}</p>
                </div>

                <div class="auto-checks-list">
                    ${autoHtml}
                </div>

                <div class="panel-title-row" style="margin-bottom:0.3rem;">
                    <span class="field-label" style="margin:0;">Pre-Publish On-Page Checklist (${manualDone}/${ONPAGE_CHECKLIST.length})</span>
                    <button type="button" class="btn-primary" id="copyQaBtn">Copy QA Sign-Off</button>
                </div>

                <div class="qa-checklist-grid">
                    ${checklistHtml}
                </div>
            </section>
        </div>
    `;
}
