import { NUDGE_SCRIPTS } from '../data/smeTemplates.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderNudgeScripts(container, state) {
    if (!container) return;

    const activeNudge = NUDGE_SCRIPTS[state.nudgeId] || NUDGE_SCRIPTS.day3;
    const safeTopic = state.topic.trim() || 'your B2B topic';
    const safeName = state.smeName.trim() || 'there';
    const safeDeadline = state.deadline.trim() || 'Thursday';

    const scriptText = activeNudge.build({
        smeName: safeName,
        topic: safeTopic,
        deadline: safeDeadline
    });

    const tabBtns = Object.values(NUDGE_SCRIPTS).map(n => `
        <button
            type="button"
            class="chip-btn"
            data-nudge="${escapeHtml(n.id)}"
            aria-pressed="${state.nudgeId === n.id ? 'true' : 'false'}"
        >${escapeHtml(n.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="nudgeHeading" class="panel-title">3. Stalled Draft Nudge Scripts</h2>
            <button type="button" class="btn-primary" id="copyNudgeBtn">Copy Nudge Script</button>
        </div>

        <div class="nudge-tabs" role="group" aria-label="Choose follow-up escalation timing">
            ${tabBtns}
        </div>

        <div class="nudge-meta">
            <div><strong>Tone:</strong> ${escapeHtml(activeNudge.tone)}</div>
            <div style="margin-top:0.25rem;"><strong>When to use:</strong> ${escapeHtml(activeNudge.whenToUse)}</div>
        </div>

        <pre class="output-pre">${escapeHtml(scriptText)}</pre>

        <div class="tip-strip">
            <strong>Pro Habit:</strong> Always highlight the exact 2&ndash;3 sentences you need verified in yellow before sharing a Google Doc. Experts finish a 4-minute targeted review 5&times; faster than an open-ended &ldquo;let me know your thoughts.&rdquo;
        </div>
    `;
}
