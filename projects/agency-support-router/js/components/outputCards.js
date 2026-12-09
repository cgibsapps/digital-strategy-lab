import { SUPPORT_CASES } from '../data/supportCases.js';
import { escapeHtml, buildMondayTicket, buildAeReply } from '../utils/helpers.js';

export function renderOutputCards(devContainer, aeContainer, state) {
    const c = SUPPORT_CASES[state.caseId] || SUPPORT_CASES.formDown;

    if (devContainer) {
        devContainer.innerHTML = `
            <div class="panel-title-row">
                <h2 id="devTickHead" class="panel-title">2A. Structured Monday.com Dev Ticket</h2>
                <button type="button" class="btn-primary" id="copyMondayBtn">Copy Monday.com Dev Ticket</button>
            </div>
            <p class="sub-note">Gives WordPress developers instant technical context and checklist items.</p>
            <pre class="output-pre">${escapeHtml(buildMondayTicket(c, state.customEmail))}</pre>
        `;
    }

    if (aeContainer) {
        aeContainer.innerHTML = `
            <div class="panel-title-row">
                <h2 id="aeReplyHead" class="panel-title">2B. 3-Question Plain-English AE Reply</h2>
                <button type="button" class="btn-primary" id="copyAeReplyBtn">Copy 3-Question AE Reply</button>
            </div>
            <p class="sub-note">Lets Account Executives respond calmly in 10 seconds without waiting on Slack.</p>
            <pre class="output-pre">${escapeHtml(buildAeReply(c))}</pre>
        `;
    }
}
