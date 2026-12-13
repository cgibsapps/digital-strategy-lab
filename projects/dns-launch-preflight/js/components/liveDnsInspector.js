import { escapeHtml } from '../utils/helpers.js';

export function renderLiveDnsInspector(container, { domain, liveDns }) {
    if (!container) return;

    const mode = liveDns.mode; // 'idle' | 'loading' | 'live' | 'error'
    const bannerCls = mode === 'live' ? 'is-live' : mode === 'loading' ? 'is-loading' : 'is-fallback';
    const pillCls = mode === 'live' ? 'badge-green' : mode === 'loading' ? 'badge-blue' : 'badge-amber';
    const pillTxt = mode === 'live' ? 'LIVE DNS-OVER-HTTPS' : mode === 'loading' ? 'QUERYING CLOUDFLARE DOH' : mode === 'error' ? 'LOOKUP NOTICE' : 'READY FOR LIVE LOOKUP';

    const bannerMsg = mode === 'live'
        ? `Live DNS records fetched for ${liveDns.result.domain} via Cloudflare DoH at ${liveDns.result.checkedAt} (${liveDns.result.records.length} key records found).`
        : mode === 'loading'
            ? `Querying live A, AAAA, CNAME, MX, SPF, and DMARC records for ${domain}...`
            : mode === 'error'
                ? liveDns.errorMsg
                : 'Type any real domain below (e.g. cgibsonlab.com, cloudflare.com, or a client domain) to inspect live TTLs and email auth records.';

    let bodyHtml = '';
    if (mode === 'live' && liveDns.result) {
        const d = liveDns.result.diagnostics;
        const recs = liveDns.result.records;

        bodyHtml = `
            <div class="auth-health-grid">
                <div class="auth-pill-card ${d.ttlOk ? '' : 'warn'}">
                    <strong>Web TTL: ${d.maxWebTtl ? `${d.maxWebTtl}s` : 'None'}</strong>
                    <span>${d.ttlOk ? 'Fast cutover ready (<=600s).' : 'High TTL — lower to 300s 48h before launch.'}</span>
                </div>
                <div class="auth-pill-card ${d.hasMx ? '' : 'warn'}">
                    <strong>MX Email Routing</strong>
                    <span>${escapeHtml(d.mailProvider.label)}</span>
                </div>
                <div class="auth-pill-card ${d.hasSpf ? '' : 'fail'}">
                    <strong>SPF Authentication</strong>
                    <span>${d.hasSpf ? 'Verified v=spf1 record present.' : 'Missing SPF — outgoing mail risks spam.'}</span>
                </div>
                <div class="auth-pill-card ${d.hasDmarc ? '' : 'fail'}">
                    <strong>DMARC Policy (_dmarc)</strong>
                    <span>${d.hasDmarc ? 'Verified v=DMARC1 record active.' : 'Missing DMARC — add p=none or quarantine.'}</span>
                </div>
            </div>

            <div class="dns-table-wrap">
                <table class="dns-table">
                    <thead>
                        <tr>
                            <th scope="col">Type</th>
                            <th scope="col">Host</th>
                            <th scope="col">Live Value</th>
                            <th scope="col">Live TTL</th>
                            <th scope="col">Cutover Guardrail</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recs.length ? recs.map(r => `
                            <tr class="${r.category === 'web' ? 'dns-row-update' : 'dns-row-lock'}">
                                <td class="mono">${escapeHtml(r.type)}</td>
                                <td class="mono">${escapeHtml(r.hostLabel)}</td>
                                <td class="mono" style="word-break:break-all;">${escapeHtml(r.value)}</td>
                                <td class="mono">${r.ttl}s</td>
                                <td>
                                    <span class="badge ${r.category === 'web' ? 'badge-green' : 'badge-red'}">
                                        ${r.category === 'web' ? 'Web Target' : 'DO NOT TOUCH (Email)'}
                                    </span>
                                </td>
                            </tr>
                        `).join('') : '<tr><td colspan="5">No public A/MX/TXT records returned for that domain.</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;
    }

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="liveDnsHead" class="panel-title">Live Domain DNS &amp; Email Auth Inspector (Real-Time)</h2>
            <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                <button type="button" class="chip-btn" data-quick-domain="cgibsonlab.com">Inspect cgibsonlab.com</button>
                <button type="button" class="chip-btn" data-quick-domain="cloudflare.com">Inspect cloudflare.com</button>
            </div>
        </div>

        <form id="liveDnsForm" class="live-lookup-form" novalidate>
            <label for="liveDomainInput" class="sr-only">Real domain to inspect</label>
            <input
                id="liveDomainInput"
                type="text"
                class="field-input live-domain-input"
                value="${escapeHtml(domain)}"
                placeholder="Enter any real domain (e.g. cgibsonlab.com or yourclient.org)"
            >
            <button type="submit" class="btn-primary" ${mode === 'loading' ? 'disabled' : ''}>
                ${mode === 'loading' ? 'Checking DNS...' : 'Inspect Live DNS'}
            </button>
        </form>

        <div class="data-status-banner ${bannerCls}" role="status">
            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                <span class="badge ${pillCls}">${pillTxt}</span>
                <span>${escapeHtml(bannerMsg)}</span>
            </div>
        </div>

        ${bodyHtml}
    `;
}
