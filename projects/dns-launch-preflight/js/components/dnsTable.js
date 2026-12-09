import { HOSTS, EMAIL_SUITES } from '../data/dnsData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderDnsTable(container, state) {
    if (!container) return;
    const host = HOSTS[state.hostId] || HOSTS.flywheel;
    const mail = EMAIL_SUITES[state.emailId] || EMAIL_SUITES.m365;

    const protectedRows = mail.protectedRecords.map(r => `
        <tr class="dns-row-lock">
            <td class="mono">${escapeHtml(r.type)}</td>
            <td class="mono">${escapeHtml(r.host)}</td>
            <td class="mono">${escapeHtml(r.value)}</td>
            <td><span class="badge badge-red">DO NOT TOUCH (Email)</span></td>
            <td>${escapeHtml(r.reason)}</td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="dnsTableHeading" class="panel-title">2. Visual Email-Safe DNS Guardrail (${escapeHtml(state.domain)})</h2>
            <span class="badge badge-green">Zero Email Disruption Rule</span>
        </div>

        <div class="dns-warning-strip">
            <strong>Golden Agency Rule:</strong> Edit ONLY the green <code>A</code> and <code>CNAME</code> web rows below inside your registrar. Never overwrite the entire Nameserver set unless you have migrated every red <strong>${escapeHtml(mail.label)}</strong> record first.
        </div>

        <div class="dns-table-wrap">
            <table class="dns-table">
                <thead>
                    <tr>
                        <th scope="col">Type</th>
                        <th scope="col">Host / Name</th>
                        <th scope="col">Target Value</th>
                        <th scope="col">Launch Action</th>
                        <th scope="col">Why It Matters</th>
                    </tr>
                </thead>
                <tbody>
                    <tr class="dns-row-update">
                        <td class="mono">A</td>
                        <td class="mono">@</td>
                        <td class="mono">${escapeHtml(host.targetIp)}</td>
                        <td><span class="badge badge-green">Update at Launch</span></td>
                        <td>Points root domain directly to new ${escapeHtml(host.label)} server (TTL 300s).</td>
                    </tr>
                    <tr class="dns-row-update">
                        <td class="mono">CNAME</td>
                        <td class="mono">www</td>
                        <td class="mono">${escapeHtml(state.domain)}</td>
                        <td><span class="badge badge-green">Update at Launch</span></td>
                        <td>Keeps www visitors resolving cleanly to the primary SSL domain.</td>
                    </tr>
                    ${protectedRows}
                </tbody>
            </table>
        </div>
    `;
}
