import { escapeHtml } from '../utils/helpers.js';

function formatDelta(label, num) {
    if (!num) return '';
    const cls = num > 0 ? 'up' : 'down';
    const sign = num > 0 ? '+' : '';
    return `<span class="delta-pill ${cls}">${label} ${sign}${num}</span>`;
}

export function renderLogPanel(container, log) {
    if (!container) return;

    if (!log.length) {
        container.innerHTML = `
            <div class="panel-title-row">
                <h2 id="logHeading" class="panel-title">Live Incident Feed</h2>
                <span class="badge badge-slate">Waiting for Call #1</span>
            </div>
            <p style="font-size:0.84rem;color:var(--text-muted);line-height:1.55;margin:0;">
                Your choices and their immediate Slack/server ripple effects will appear here as the clock ticks toward 5:00 PM.
            </p>
        `;
        return;
    }

    const itemsHtml = [...log].reverse().map(entry => `
        <div class="log-entry">
            <div class="log-time">${escapeHtml(entry.time)} &bull; ${escapeHtml(entry.sceneTitle)}</div>
            <div>${escapeHtml(entry.outcome)}</div>
            <div class="log-deltas">
                ${formatDelta('Sanity', entry.delta.sanity)}
                ${formatDelta('Uptime', entry.delta.uptime)}
                ${formatDelta('Calm', entry.delta.calm)}
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="logHeading" class="panel-title">Live Incident Feed</h2>
            <span class="badge badge-blue">${log.length} logged</span>
        </div>
        <div class="log-list">${itemsHtml}</div>
    `;
}
