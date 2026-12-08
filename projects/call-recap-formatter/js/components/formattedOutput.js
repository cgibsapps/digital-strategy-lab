import { escapeHtml, buildSlackRecap, buildEmailRecap, buildAsanaExport } from '../utils/helpers.js';

export function renderFormattedOutput(container, state) {
    if (!container) return;

    const tabs = [
        { id: 'slack', label: 'Slack Recap' },
        { id: 'email', label: 'Client Email' },
        { id: 'asana', label: 'Asana Tasks + CSV' }
    ];

    const tabButtons = tabs.map(t => `
        <button
            type="button"
            class="chip-btn"
            data-tab="${escapeHtml(t.id)}"
            aria-pressed="${state.activeTab === t.id ? 'true' : 'false'}"
        >${escapeHtml(t.label)}</button>
    `).join('');

    const validActions = state.data.actions.filter(a => a.task.trim());
    const clientCount = validActions.filter(a => a.owner.toLowerCase().includes('client')).length;
    const agencyCount = validActions.length - clientCount;

    let bodyHtml = '';
    if (state.activeTab === 'slack') {
        bodyHtml = `<pre class="output-pre">${escapeHtml(buildSlackRecap(state.data))}</pre>`;
    } else if (state.activeTab === 'email') {
        bodyHtml = `<pre class="output-pre">${escapeHtml(buildEmailRecap(state.data))}</pre>`;
    } else {
        const cardsHtml = validActions.map(a => {
            const isClient = a.owner.toLowerCase().includes('client');
            return `
                <div class="asana-card ${isClient ? 'client-owned' : ''}">
                    <div>
                        <div class="asana-task-title">[${escapeHtml(state.data.clientName)}] ${escapeHtml(a.task)}</div>
                        <div class="asana-task-meta">Assignee: <strong>${escapeHtml(a.owner)}</strong> &bull; Due: <strong>${escapeHtml(a.due || 'TBD')}</strong></div>
                    </div>
                    <span class="badge ${isClient ? 'badge-amber' : 'badge-blue'}">${isClient ? 'Client Review' : 'Agency Pod'}</span>
                </div>
            `;
        }).join('');

        bodyHtml = `
            <div class="asana-card-list">${cardsHtml || '<p style="font-size:0.85rem;color:var(--text-muted);">Add an action item on the left to generate Asana cards.</p>'}</div>
            <p class="field-label">Direct Asana CSV Import Preview</p>
            <pre class="output-pre">${escapeHtml(buildAsanaExport(state.data))}</pre>
        `;
    }

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="outputHeading" class="panel-title">2. Ready-to-Send Outputs</h2>
            <span class="badge badge-green">Live Sync</span>
        </div>

        <div class="summary-pills">
            <span class="badge badge-slate">${validActions.length} Total Tasks</span>
            <span class="badge badge-blue">${agencyCount} Agency Owned</span>
            <span class="badge badge-amber">${clientCount} Client Owned</span>
        </div>

        <div class="tab-row" role="group" aria-label="Choose output format">
            ${tabButtons}
        </div>

        ${bodyHtml}

        <div class="output-actions">
            <button type="button" class="btn-primary" id="copyActiveBtn">Copy Active Output</button>
            <button type="button" class="btn-secondary" id="copyAllBtn">Copy All 3 Formats</button>
        </div>
    `;
}
