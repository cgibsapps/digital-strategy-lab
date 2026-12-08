import { SME_ROLES } from '../data/smeTemplates.js';
import { escapeHtml, buildInviteMessage } from '../utils/helpers.js';

export function renderInterviewGuide(container, state) {
    if (!container) return;
    const roleObj = SME_ROLES[state.roleId] || SME_ROLES.architect;
    const safeTopic = state.topic.trim() || 'your B2B topic';
    const safeName = state.smeName.trim() || 'there';
    const questions = roleObj.questions(safeTopic, state.stage);

    const qCards = questions.map(item => `
        <div class="question-card">
            <div class="question-tag">${escapeHtml(item.tag)}</div>
            <p class="question-text">&ldquo;${escapeHtml(item.q)}&rdquo;</p>
            <p class="question-why">Why it works: ${escapeHtml(item.why)}</p>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="guideListHeading" class="panel-title">2. 15-Minute Interview Questions</h2>
            <button type="button" class="btn-primary" id="copyKitBtn">Copy 15-Min Interview Kit</button>
        </div>

        <div class="invite-box">
            <strong>Low-Friction Slack / Calendar Ask:</strong><br>
            ${escapeHtml(buildInviteMessage({ smeName: safeName, topic: safeTopic, roleObj }))}
        </div>

        <div class="question-list">
            ${qCards}
        </div>
    `;
}
