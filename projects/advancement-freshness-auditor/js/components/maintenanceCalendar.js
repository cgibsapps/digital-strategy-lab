import { MAINTENANCE_CALENDAR } from '../data/freshnessData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderMaintenanceCalendar(container) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="calHeading" class="panel-title">4. 12-Month Higher-Ed Maintenance Calendar (Proactive Downtime Cadence)</h2>
            <span class="badge badge-blue">Year-Round Governance</span>
        </div>

        <div class="calendar-grid">
            ${MAINTENANCE_CALENDAR.map(q => `
                <article class="season-card">
                    <div class="season-eyebrow">${escapeHtml(q.quarter)}</div>
                    <h3 class="season-title">${escapeHtml(q.title)}</h3>
                    <ul class="season-list">
                        ${q.tasks.map(t => `<li>${escapeHtml(t)}</li>`).join('')}
                    </ul>
                </article>
            `).join('')}
        </div>
    `;
}
