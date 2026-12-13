import { EMAIL_TEMPLATES } from '../data/emailTemplates.js';
import { escapeHtml } from '../utils/qaAuditor.js';

export function renderQaToolbar(container, state) {
    if (!container) return;
    container.innerHTML = `
        <div class="panel-title-row" style="margin-bottom:0.75rem;">
            <h2 id="qaCtrlHead" class="panel-title">1. Upload Your Own .HTML Email or Pick a Template</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;">
                <input type="file" id="emailHtmlUpload" accept=".html,.htm,.txt" class="sr-only">
                <label for="emailHtmlUpload" class="btn-primary" style="display:inline-block;cursor:pointer;">Upload .HTML File</label>
                <button type="button" class="btn-secondary" data-action="download-html">Download Clean .HTML</button>
                <button type="button" class="btn-secondary" data-action="apply-clean">Apply Clean Fix (100% QA)</button>
                <button type="button" class="btn-ghost" data-action="reset-buggy">Reset Buggy Draft</button>
            </div>
        </div>

        <div class="template-pills" role="group" aria-label="Email campaign templates">
            ${EMAIL_TEMPLATES.map(t => `
                <button type="button" class="chip-btn" data-tpl="${escapeHtml(t.id)}" aria-pressed="${state.templateId === t.id ? 'true' : 'false'}">${escapeHtml(t.label)}</button>
            `).join('')}
            ${state.uploadedName ? `<span class="badge badge-green">Loaded File: ${escapeHtml(state.uploadedName)}</span>` : ''}
        </div>

        <form id="utmTaggerForm" class="utm-tagger-bar" novalidate>
            <div>
                <label class="field-label" for="utmSrcIn">utm_source</label>
                <input id="utmSrcIn" class="field-input" value="${escapeHtml(state.utm.source)}" placeholder="braze">
            </div>
            <div>
                <label class="field-label" for="utmMedIn">utm_medium</label>
                <input id="utmMedIn" class="field-input" value="${escapeHtml(state.utm.medium)}" placeholder="email">
            </div>
            <div>
                <label class="field-label" for="utmCampIn">utm_campaign</label>
                <input id="utmCampIn" class="field-input" value="${escapeHtml(state.utm.campaign)}" placeholder="spring_newsletter_2026">
            </div>
            <button type="submit" class="btn-primary">Auto-Tag All Links</button>
        </form>
        ${state.statusMsg ? `<div class="upload-status-line" role="status">${escapeHtml(state.statusMsg)}</div>` : ''}
    `;
}

export function renderQaEditor(container, state) {
    if (!container) return;
    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="qaEditHead" class="panel-title">2. Live Metadata &amp; Minor HTML Editor</h2>
            <span class="badge badge-slate">Edits Update Preview Live</span>
        </div>

        <div style="margin-bottom:0.75rem;">
            <label class="field-label" for="subjectInput">Subject Line</label>
            <input id="subjectInput" class="field-input" value="${escapeHtml(state.subject)}">
        </div>
        <div style="margin-bottom:0.75rem;">
            <label class="field-label" for="preheaderInput">Preheader Text (Inbox Preview Snippet)</label>
            <input id="preheaderInput" class="field-input" value="${escapeHtml(state.preheader)}" placeholder="Add 35–90 chars of engaging inbox preview text...">
        </div>
        <div>
            <label class="field-label" for="htmlEditor">Email HTML Snippet (Edit Tags, Alt Text, CTAs &amp; UTMs)</label>
            <textarea id="htmlEditor" class="code-editor" spellcheck="false">${escapeHtml(state.html)}</textarea>
        </div>
    `;
}

export function renderQaPreview(container, state) {
    if (!container) return;
    const isMobile = state.viewport === 'mobile';
    const isDark = state.darkMode;
    const safePreviewHtml = (state.html || '').replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="qaPrevHead" class="panel-title">3. Live Device &amp; Dark-Mode Preview</h2>
            <div style="display:flex;gap:0.4rem;flex-wrap:wrap;" role="group" aria-label="Preview modes">
                <button type="button" class="chip-btn" data-vp="desktop" aria-pressed="${!isMobile ? 'true' : 'false'}">Desktop (600px)</button>
                <button type="button" class="chip-btn" data-vp="mobile" aria-pressed="${isMobile ? 'true' : 'false'}">Mobile (375px)</button>
                <button type="button" class="chip-btn" data-action="toggle-dark" aria-pressed="${isDark ? 'true' : 'false'}">Dark Mode</button>
            </div>
        </div>

        <div class="preview-stage ${isDark ? 'is-dark' : ''}">
            <div class="email-canvas ${isMobile ? 'is-mobile' : ''} ${isDark ? 'is-dark' : ''}">
                <div class="inbox-header-mock">
                    <div><strong>From:</strong> Digital Strategy Lab &lt;dispatch@example.org&gt;</div>
                    <div><strong>Subject:</strong> ${escapeHtml(state.subject)}</div>
                    <div style="color:${state.preheader.trim() ? 'inherit' : '#dc2626'};opacity:0.85;">
                        <strong>Preview:</strong> ${escapeHtml(state.preheader.trim() || '[Blank Preheader — Inbox pulls raw body text!]')}
                    </div>
                </div>
                <div class="email-body-render">${safePreviewHtml}</div>
            </div>
        </div>
    `;
}

export function renderQaChecklist(container, { audit }) {
    if (!container || !audit) return;

    const statusBadge = audit.score === 100
        ? '<span class="badge badge-green">100% Cleared for Send ✓</span>'
        : audit.score >= 75
            ? `<span class="badge badge-amber">${audit.score}% — Minor Fixes Needed</span>`
            : `<span class="badge badge-red">${audit.score}% — Blocked From Send</span>`;

    const checksHtml = audit.checks.map(c => `
        <div class="check-item ${c.pass ? '' : 'is-fail'}">
            <strong>${c.pass ? '✓ PASS' : '✕ FAIL'} &mdash; ${escapeHtml(c.name)}</strong>
            <span>${escapeHtml(c.detail)}</span>
        </div>
    `).join('');

    const utmRows = audit.utmAudit.map(u => `
        <tr>
            <td><strong>${escapeHtml(u.text)}</strong></td>
            <td>${u.hasSource ? '✓' : '✕'}</td>
            <td>${u.hasMedium ? '✓' : '✕'}</td>
            <td>${u.hasCampaign ? '✓' : '✕'}</td>
            <td>${u.hasContent ? '✓' : '✕'}</td>
            <td><span class="badge ${u.ok ? 'badge-green' : 'badge-red'}">${u.ok ? 'Tracked' : 'Incomplete'}</span></td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="qaCheckHead" class="panel-title">4. Automated Pre-Flight QA Checklist &amp; UTM Attribution</h2>
            <button type="button" class="btn-primary" id="copyQaBtn">Copy Peer QA Sign-Off</button>
        </div>

        <div class="qa-score-banner ${audit.status}">
            <div>
                <strong style="font-size:1rem;">Pre-Flight Readiness: ${audit.passed} of ${audit.total} Checks Passed (${audit.score}%)</strong>
                <div style="font-size:0.8rem;color:var(--text-muted);">Fix any red checks in the HTML editor, run Auto-Tag All Links, or click Download Clean .HTML when ready.</div>
            </div>
            ${statusBadge}
        </div>

        <div class="checks-grid">${checksHtml}</div>

        <span class="field-label">UTM Click-Attribution Inspector</span>
        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Link Text</th>
                        <th scope="col">utm_source</th>
                        <th scope="col">utm_medium</th>
                        <th scope="col">utm_campaign</th>
                        <th scope="col">utm_content</th>
                        <th scope="col">Status</th>
                    </tr>
                </thead>
                <tbody>${utmRows || '<tr><td colspan="6">No links detected in HTML.</td></tr>'}</tbody>
            </table>
        </div>
    `;
}
