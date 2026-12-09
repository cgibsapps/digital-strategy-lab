import { REGISTRARS, HOSTS, EMAIL_SUITES } from '../data/dnsData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderDnsConfig(container, state) {
    if (!container) return;

    const regBtns = REGISTRARS.map(r => `
        <button type="button" class="chip-btn" data-reg="${escapeHtml(r.id)}" aria-pressed="${state.registrarId === r.id ? 'true' : 'false'}">${escapeHtml(r.label)}</button>
    `).join('');

    const hostBtns = Object.values(HOSTS).map(h => `
        <button type="button" class="chip-btn" data-host="${escapeHtml(h.id)}" aria-pressed="${state.hostId === h.id ? 'true' : 'false'}">${escapeHtml(h.label)}</button>
    `).join('');

    const mailBtns = Object.values(EMAIL_SUITES).map(m => `
        <button type="button" class="chip-btn" data-mail="${escapeHtml(m.id)}" aria-pressed="${state.emailId === m.id ? 'true' : 'false'}">${escapeHtml(m.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="dnsCfgHeading" class="panel-title">1. Launch Infrastructure Stack</h2>
            <button type="button" class="btn-ghost" data-action="reset-dns">Reset Defaults</button>
        </div>

        <div class="config-rows">
            <div class="cfg-line" role="group" aria-label="Domain Registrar">
                <span class="cfg-lbl">Domain Registrar</span>
                ${regBtns}
            </div>
            <div class="cfg-line" role="group" aria-label="WordPress Host">
                <span class="cfg-lbl">Hosting Server</span>
                ${hostBtns}
            </div>
            <div class="cfg-line" role="group" aria-label="Client Email Suite">
                <span class="cfg-lbl">Client Email Suite</span>
                ${mailBtns}
            </div>
        </div>

        <div class="meta-inputs">
            <div>
                <label class="field-label" for="dnsDomain">Client Domain</label>
                <input id="dnsDomain" class="field-input" data-field="domain" value="${escapeHtml(state.domain)}">
            </div>
            <div>
                <label class="field-label" for="dnsContact">Client Contact Name</label>
                <input id="dnsContact" class="field-input" data-field="clientContact" value="${escapeHtml(state.clientContact)}">
            </div>
            <div>
                <label class="field-label" for="dnsWindow">Launch Window</label>
                <input id="dnsWindow" class="field-input" data-field="launchWindow" value="${escapeHtml(state.launchWindow)}">
            </div>
        </div>
    `;
}
