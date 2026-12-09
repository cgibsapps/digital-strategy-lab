import { ROUTER_QUESTIONS } from '../data/sandboxData.js';
import { escapeHtml, resolveApprovalRoute } from '../utils/helpers.js';

export function renderOucRouter(container, routerState) {
    if (!container) return;

    const route = resolveApprovalRoute(routerState);

    const makeChips = (groupKey, items) => items.map(i => `
        <button
            type="button"
            class="chip-btn"
            data-rgroup="${escapeHtml(groupKey)}"
            data-rval="${escapeHtml(i.id)}"
            aria-pressed="${routerState[groupKey] === i.id ? 'true' : 'false'}"
        >${escapeHtml(i.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="routerHeading" class="panel-title">2. Central Comms (OUC) Approval Router</h2>
            <button type="button" class="btn-primary" id="copyGuideBtn">Copy Editor Training &amp; Routing Guide</button>
        </div>

        <div class="router-grid">
            <div>
                <div class="q-block">
                    <span class="field-label">Question 1: What are you changing?</span>
                    <div class="q-chips" role="group" aria-label="Change type">
                        ${makeChips('changeType', ROUTER_QUESTIONS.changeType)}
                    </div>
                </div>

                <div class="q-block">
                    <span class="field-label">Question 2: Does it alter brand visuals or Drupal templates?</span>
                    <div class="q-chips" role="group" aria-label="Brand template impact">
                        ${makeChips('brandTouch', ROUTER_QUESTIONS.brandTouch)}
                    </div>
                </div>

                <div class="q-block" style="margin-bottom:0;">
                    <span class="field-label">Question 3: How visible is the page?</span>
                    <div class="q-chips" role="group" aria-label="Visibility level">
                        ${makeChips('visibility', ROUTER_QUESTIONS.visibility)}
                    </div>
                </div>
            </div>

            <div class="route-verdict ${escapeHtml(route.laneClass)}">
                <span class="badge ${route.laneClass === 'lane-green' ? 'badge-green' : route.laneClass === 'lane-blue' ? 'badge-blue' : 'badge-amber'}">
                    ${escapeHtml(route.badge)}
                </span>
                <h3>${escapeHtml(route.title)}</h3>
                <p>${escapeHtml(route.summary)}</p>
                <ol class="route-steps">
                    ${route.steps.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
                </ol>
            </div>
        </div>
    `;
}
