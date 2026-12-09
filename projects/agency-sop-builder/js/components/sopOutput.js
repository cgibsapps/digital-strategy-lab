import { SOP_PLAYBOOKS } from '../data/sopPlaybooks.js';
import { escapeHtml, slugify, buildMarkdownSop } from '../utils/helpers.js';

export function renderSopOutput(container, state) {
    if (!container) return;
    const pb = SOP_PLAYBOOKS[state.playbookId] || SOP_PLAYBOOKS.gitChildTheme;
    const vars = { ...state.vars, clientSlug: slugify(state.vars.clientName) };
    const sections = pb.sections(vars);
    const mdText = buildMarkdownSop(pb, vars);

    const visualBody = `
        <div class="sections-grid">
            ${sections.map(sec => `
                <article class="sop-section-card">
                    <h3>${escapeHtml(sec.title)}</h3>
                    <ol class="sop-step-list">
                        ${sec.steps.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
                    </ol>
                </article>
            `).join('')}
        </div>
    `;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="sopOutHeading" class="panel-title">2. Generated Playbook Document</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="chip-btn" data-view="visual" aria-pressed="${state.viewMode === 'visual' ? 'true' : 'false'}">Visual Playbook</button>
                <button type="button" class="chip-btn" data-view="markdown" aria-pressed="${state.viewMode === 'markdown' ? 'true' : 'false'}">Raw Markdown (Notion / GitHub)</button>
                <button type="button" class="btn-primary" id="copySopMdBtn">Copy Markdown Playbook</button>
            </div>
        </div>

        <div class="sop-meta-banner">
            <div>
                <p class="sop-meta-eyebrow">${escapeHtml(pb.audience)} &bull; ${escapeHtml(pb.cadence)}</p>
                <h3 class="sop-meta-title">${escapeHtml(pb.label)}</h3>
                <p class="sop-meta-sub">${escapeHtml(pb.summary(vars))}</p>
            </div>
            <span class="badge badge-blue">${escapeHtml(vars.hostName)} &bull; ${escapeHtml(vars.builderName)}</span>
        </div>

        ${state.viewMode === 'visual' ? visualBody : `<pre class="output-pre">${escapeHtml(mdText)}</pre>`}
    `;
}
