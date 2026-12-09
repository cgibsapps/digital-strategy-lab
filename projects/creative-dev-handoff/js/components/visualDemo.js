import { HANDOFF_CHECKS } from '../data/handoffChecks.js';
import { escapeHtml } from '../utils/helpers.js';

function getVisualMock(demoKind, isReady) {
    if (demoKind === 'mobile') {
        return isReady
            ? `<div class="mock-1col-clean"><div>Impact Program A</div><div>Annual Gala Hub</div><div>Volunteer Sign-Up</div></div>`
            : `<div class="mock-3col-crushed"><div>Impac...Progr...</div><div>Annua...Gala...</div><div>Volun...Sign-...</div></div>`;
    }
    if (demoKind === 'contrast') {
        return isReady
            ? `<div class="contrast-good">Support Our Mission &rarr; (17.8:1 WCAG AAA Pass)</div>`
            : `<div class="contrast-bad">Support Our Mission &rarr; (2.1:1 WCAG Fail)</div>`;
    }
    if (demoKind === 'overflow') {
        return isReady
            ? `<div class="overflow-grid"><div class="ov-card flex-clean"><div><strong>Short Title</strong></div><span class="badge badge-green">Read More</span></div><div class="ov-card flex-clean"><div><strong>How Our 2026 Regional Nonprofit Coalition Expanded Services Across Five Counties</strong></div><span class="badge badge-green">Read More</span></div></div>`
            : `<div class="overflow-grid"><div class="ov-card broken-height"><strong>Short Title</strong><br><br><span class="badge badge-slate">Read</span></div><div class="ov-card broken-height"><strong>How Our 2026 Regional Nonprofit Coalition Expanded Services Across Five Counties And...</strong></div></div>`;
    }
    if (demoKind === 'states') {
        return isReady
            ? `<div style="display:flex;gap:0.65rem;flex-wrap:wrap;justify-content:center;"><span class="btn-primary" style="cursor:default;">Default</span><span class="btn-primary" style="background:#1e3a8a;cursor:default;">Hover</span><span class="btn-primary" style="outline:3px solid #93c5fd;outline-offset:2px;cursor:default;">Keyboard Focus</span></div>`
            : `<div style="text-align:center;"><span class="btn-secondary" style="cursor:default;">Default Only (No Hover / No Keyboard Focus Ring Defined)</span></div>`;
    }
    if (demoKind === 'fonts') {
        return isReady
            ? `<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.82rem;"><span><strong>2 Families • 3 Weights (WOFF2)</strong></span><span class="badge badge-green">118 KB • Fast LCP</span></div>`
            : `<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.82rem;"><span><strong>3 Families • 9 Weights (Unoptimized)</strong></span><span class="badge badge-red">1.42 MB • Layout Shift</span></div>`;
    }
    if (demoKind === 'focal') {
        return isReady
            ? `<div style="background:linear-gradient(135deg,#1e3a8a,#0f172a);color:#fff;padding:1rem;border-radius:7px;font-size:0.82rem;text-align:center;"><strong>Safe Headroom + object-position: center 25%</strong><div style="font-size:0.74rem;color:#cbd5e1;margin-top:0.2rem;">Subject centered cleanly across desktop, tablet &amp; mobile</div></div>`
            : `<div style="background:#fee2e2;color:#991b1b;padding:0.55rem 1rem;border-radius:7px;font-size:0.82rem;text-align:center;border:1px dashed #dc2626;"><strong>[Top of Speaker&rsquo;s Head Cropped Off on Mobile]</strong></div>`;
    }
    return isReady
        ? `<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.82rem;"><span><strong>Native Divi Global Presets + Child Theme CSS</strong></span><span class="badge badge-green">Client-Editable &amp; Safe</span></div>`
        : `<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.82rem;"><span><strong>Fragile -140px Negative Margins in Page Builder</strong></span><span class="badge badge-red">Breaks on Text Edit</span></div>`;
}

export function renderVisualDemo(container, { selectedId, readyMap }) {
    if (!container) return;
    const item = HANDOFF_CHECKS.find(c => c.id === selectedId) || HANDOFF_CHECKS[0];
    const isReady = Boolean(readyMap[item.id]);

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="visualDemoHeading" class="panel-title">2. Live Visual Preview &mdash; ${escapeHtml(item.title)}</h2>
            <button type="button" class="${isReady ? 'btn-ghost' : 'btn-primary'}" data-toggle-ready="${escapeHtml(item.id)}">
                ${isReady ? 'Revert to Broken Preview' : 'Mark Dev-Ready'}
            </button>
        </div>

        <div class="demo-stage ${isReady ? 'is-ready' : 'is-broken'}">
            <div class="demo-stage-label">
                <span>${isReady ? 'Dev-Ready Implementation ✓' : 'Breaks in WordPress Build ✕'}</span>
                <span class="badge ${isReady ? 'badge-green' : 'badge-red'}">${isReady ? 'Approved' : 'Needs Spec'}</span>
            </div>
            <div class="mock-canvas">
                ${getVisualMock(item.demoKind, isReady)}
            </div>
            <p style="font-size:0.82rem;line-height:1.5;margin:0.75rem 0 0;color:var(--text-primary);">
                ${escapeHtml(isReady ? item.readyDesc : item.breaksDesc)}
            </p>
        </div>

        <div class="demo-notes-grid">
            <div class="note-card">
                <strong>Creative Team Checklist</strong>
                ${escapeHtml(item.designerAction)}
            </div>
            <div class="note-card">
                <strong>WordPress Dev Execution</strong>
                ${escapeHtml(item.devAction)}
            </div>
        </div>
    `;
}
