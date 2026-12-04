import { INTAKE_TIERS } from '../data/scenarios.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderIntakeQueue(container, summaryEl, { requests, routes, legalBuffer, qaBuffer }) {
    const activeCount = requests.filter(r => routes[r.id] !== 'defer').length;
    summaryEl.textContent = `${activeCount} of ${requests.length} requests active in sprint • Route overflow to Freelancers or Defer Tier-3 items.`;

    container.innerHTML = requests.map(req => {
        const currentRoute = routes[req.id] || 'inhouse';
        const tierMeta = INTAKE_TIERS[req.tier];
        const bufferHrs = (legalBuffer ? req.legalHours : 0) + (qaBuffer ? req.qaHours : 0);

        return `
            <article class="request-card ${currentRoute === 'defer' ? 'is-deferred' : ''}">
                <div class="request-meta-top">
                    <div class="badge-group">
                        <span class="tier-badge ${escapeHtml(tierMeta.badgeClass)}">${escapeHtml(tierMeta.label)}</span>
                        <span class="division-tag">${escapeHtml(req.division)}</span>
                    </div>
                    <span class="deadline-tag">Due: ${escapeHtml(req.deadline)}</span>
                </div>

                <h3 class="request-title">${escapeHtml(req.title)}</h3>
                <p class="request-desc">${escapeHtml(req.description)}</p>

                <div class="request-footer">
                    <span class="hours-breakdown">
                        Prod: <strong>${req.baseHours}h</strong>
                        &bull; Review Buffer: <strong>${bufferHrs}h</strong>
                        ${!req.canOutsource ? ' &bull; <em>Internal/Legal Only</em>' : ''}
                    </span>

                    <div class="routing-group" role="group" aria-label="Routing decision for ${escapeHtml(req.title)}">
                        <button
                            type="button"
                            class="route-btn"
                            data-req-id="${escapeHtml(req.id)}"
                            data-route="inhouse"
                            aria-pressed="${currentRoute === 'inhouse' ? 'true' : 'false'}"
                        >In-House</button>
                        <button
                            type="button"
                            class="route-btn"
                            data-req-id="${escapeHtml(req.id)}"
                            data-route="freelance"
                            aria-pressed="${currentRoute === 'freelance' ? 'true' : 'false'}"
                            ${!req.canOutsource ? 'disabled title="Requires internal institutional or legal access"' : ''}
                        >Freelancer</button>
                        <button
                            type="button"
                            class="route-btn"
                            data-req-id="${escapeHtml(req.id)}"
                            data-route="defer"
                            aria-pressed="${currentRoute === 'defer' ? 'true' : 'false'}"
                        >Defer</button>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}