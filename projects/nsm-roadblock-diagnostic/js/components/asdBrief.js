import { escapeHtml, buildAsdHuddleBrief } from '../utils/helpers.js';

export function renderAsdBrief(container, { state, diag }) {
    if (!container || !diag) return;

    const text = buildAsdHuddleBrief({
        clientName: state.clientName,
        gauges: state.gauges,
        diag
    });

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="asdBriefHeading" class="panel-title">3. 1-Page AsD Decision Brief</h2>
            <button type="button" class="btn-primary" id="copyAsdBriefBtn">Copy AsD Strategy Huddle Brief</button>
        </div>
        <p style="font-size:0.81rem;color:var(--text-muted);margin:0 0 0.75rem;">
            Send to your Associate Director before your internal huddle so you spend 15 minutes deciding instead of digging through spreadsheets.
        </p>
        <pre class="output-pre">${escapeHtml(text)}</pre>
    `;
}
