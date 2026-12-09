import { escapeHtml } from '../utils/helpers.js';

export function renderDiagnosisCard(container, diag) {
    if (!container || !diag) return;

    const badgeClass = diag.severity === 'red' ? 'badge-red' : diag.severity === 'warn' ? 'badge-amber' : 'badge-green';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="diagCardHeading" class="panel-title">2. Root-Cause Diagnosis &amp; Strategic Options</h2>
            <span class="badge ${badgeClass}">${escapeHtml(diag.badge)}</span>
        </div>

        <div class="root-cause-box sev-${escapeHtml(diag.severity)}">
            <h3>${escapeHtml(diag.title)}</h3>
            <p>${escapeHtml(diag.rootCause)}</p>
        </div>

        <div class="options-stack">
            <div class="option-card ${diag.optionA.recommended ? 'rec' : ''}">
                <div class="option-head">
                    <span>${escapeHtml(diag.optionA.title)}</span>
                    ${diag.optionA.recommended ? '<span class="badge badge-green">Recommended</span>' : ''}
                </div>
                <p>${escapeHtml(diag.optionA.detail)}</p>
            </div>

            <div class="option-card ${diag.optionB.recommended ? 'rec' : ''}">
                <div class="option-head">
                    <span>${escapeHtml(diag.optionB.title)}</span>
                    ${diag.optionB.recommended ? '<span class="badge badge-green">Recommended</span>' : ''}
                </div>
                <p>${escapeHtml(diag.optionB.detail)}</p>
            </div>
        </div>

        <span class="field-label">Immediate Asana Corrective Tasks</span>
        <ol class="asana-fixes">
            ${diag.asanaFixes.map(f => `<li>${escapeHtml(f)}</li>`).join('')}
        </ol>
    `;
}
