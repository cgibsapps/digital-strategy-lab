import { CLIENT_ARCHETYPES, STARTING_CONSTRAINTS } from '../data/blueprintData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderRoadmapOutput(container, state) {
    if (!container) return;
    const arch = CLIENT_ARCHETYPES[state.presetId] || CLIENT_ARCHETYPES.highTrafficLowLeads;
    const activeConstraints = STARTING_CONSTRAINTS.filter(c => state.constraints[c.id]);

    const monthCards = arch.months.map((m, idx) => {
        const injected = activeConstraints.filter(c => c.monthIndex === idx);
        const itemsHtml = [
            ...m.deliverables.map(d => `<li>${escapeHtml(d)}</li>`),
            ...injected.map(c => `<li><span class="injected-tag">Added Fix</span>${escapeHtml(c.task)}</li>`)
        ].join('');

        return `
            <article class="month-card m${idx + 1}">
                <div class="month-eyebrow">${escapeHtml(m.phase)}</div>
                <h3 class="month-title">${escapeHtml(m.title)}</h3>
                <p class="month-goal">${escapeHtml(m.goal)}</p>
                <ul class="milestone-list">${itemsHtml}</ul>
                <div class="month-exit"><strong>Exit Gate:</strong> ${escapeHtml(m.exitGate)}</div>
            </article>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="roadmapHeading" class="panel-title">2. Custom 90-Day Project Phase Roadmap</h2>
            <button type="button" class="btn-primary" id="copyBlueprintBtn">Copy Initial Strategy Blueprint</button>
        </div>

        <div class="nsm-hero">
            <div>
                <p class="nsm-hero-eyebrow">${escapeHtml(state.clientName)} &bull; ${escapeHtml(state.acv)} &bull; ${escapeHtml(arch.label)}</p>
                <h3 class="nsm-hero-title">North Star Target: ${escapeHtml(state.nsmTarget)}</h3>
                <p class="nsm-hero-sub">${escapeHtml(arch.summary)}</p>
            </div>
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
                ${arch.bestPractices.map(bp => `<span class="badge badge-blue">${escapeHtml(bp)}</span>`).join('')}
            </div>
        </div>

        <div class="months-grid">
            ${monthCards}
        </div>
    `;
}
