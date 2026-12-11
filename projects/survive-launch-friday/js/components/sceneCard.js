import { SCENES, evaluateEnding } from '../data/storyData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderSceneCard(container, state) {
    if (!container) return;

    const isEnded = state.stepIndex >= SCENES.length || state.stats.sanity <= 0 || state.stats.uptime <= 0 || state.stats.calm <= 0;

    if (isEnded) {
        const ending = evaluateEnding(state.stats, state.flags);
        const badgeClass = ending.tone === 'win' ? 'badge-green' : ending.tone === 'mixed' ? 'badge-amber' : 'badge-red';
        container.innerHTML = `
            <div class="panel-title-row">
                <h2 id="sceneHeading" class="panel-title">5:05 PM &mdash; Final Outcome</h2>
                <span class="badge ${badgeClass}">${escapeHtml(ending.badge)}</span>
            </div>

            <div class="ending-card ${escapeHtml(ending.tone)}">
                <h3>${escapeHtml(ending.title)}</h3>
                <p>${escapeHtml(ending.summary)}</p>
                <p style="font-size:0.82rem;color:var(--text-muted);margin:0;"><strong>${escapeHtml(ending.lesson)}</strong></p>
            </div>

            <div class="ending-actions">
                <button type="button" class="btn-primary" id="copyPostMortemBtn">Copy Launch Post-Mortem Card</button>
                <button type="button" class="btn-secondary" data-action="restart-game">Play Again (Try Another Ending)</button>
            </div>
        `;
        return;
    }

    const scene = SCENES[state.stepIndex];
    const choicesHtml = scene.choices.map((c, idx) => `
        <button type="button" class="choice-btn" data-choice-idx="${idx}">
            <span class="choice-label">${escapeHtml(c.label)}</span>
            <span class="choice-hint">${escapeHtml(c.hint)}</span>
        </button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="sceneHeading" class="panel-title">Active Incident</h2>
            <span class="badge badge-blue">Decision ${state.stepIndex + 1} of ${SCENES.length}</span>
        </div>

        <div class="clock-banner">
            <p class="clock-time">${escapeHtml(scene.time)}</p>
            <h3 class="clock-title">${escapeHtml(scene.title)}</h3>
            <p class="clock-story">${escapeHtml(scene.story)}</p>
        </div>

        <div class="choices-stack">
            ${choicesHtml}
        </div>
    `;
}
