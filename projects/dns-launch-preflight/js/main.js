import { buildClientLaunchNotice, buildDevRunbook, copyToClipboard } from './utils/helpers.js';
import { inspectLiveDomainDns, cleanDomainInput } from './services/dnsLookupService.js';
import { renderLiveDnsInspector } from './components/liveDnsInspector.js';
import { renderDnsConfig } from './components/dnsConfig.js';
import { renderDnsTable } from './components/dnsTable.js';
import { renderCutoverPanels } from './components/cutoverPanels.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const DEFAULTS = {
    registrarId: 'cloudflare',
    hostId: 'flywheel',
    emailId: 'm365',
    domain: params.get('domain') ? cleanDomainInput(params.get('domain')) : 'cgibsonlab.com',
    clientContact: 'Hannah',
    launchWindow: 'Thursday at 10:00 AM ET',
    checks: { ttl: true, backup: true, redirects: true }
};

const state = { ...DEFAULTS, checks: { ...DEFAULTS.checks } };
let liveDns = { mode: 'idle', result: null, errorMsg: '' };

const dom = {
    liveRoot: document.getElementById('dnsLiveRoot'),
    configRoot: document.getElementById('dnsConfigRoot'),
    tableRoot: document.getElementById('dnsTableRoot'),
    checkRoot: document.getElementById('cutoverChecklistRoot'),
    noticeRoot: document.getElementById('launchNoticeRoot')
};

function renderAll() {
    renderLiveDnsInspector(dom.liveRoot, { domain: state.domain, liveDns });
    renderDnsConfig(dom.configRoot, state);
    renderDnsTable(dom.tableRoot, state);
    renderCutoverPanels(dom.checkRoot, dom.noticeRoot, state);
}

async function runLiveInspect(targetDomain) {
    const cleaned = cleanDomainInput(targetDomain);
    if (!cleaned || !cleaned.includes('.')) {
        liveDns = { mode: 'error', result: null, errorMsg: 'Enter a valid domain like cgibsonlab.com or example.org.' };
        renderLiveDnsInspector(dom.liveRoot, { domain: targetDomain, liveDns });
        return;
    }

    state.domain = cleaned;
    liveDns = { mode: 'loading', result: null, errorMsg: '' };
    renderAll();

    try {
        const res = await inspectLiveDomainDns(cleaned);
        liveDns = { mode: 'live', result: res, errorMsg: '' };
        // Auto-match detected Google Workspace or Microsoft 365 email suite
        if (res.diagnostics.mailProvider.id) {
            state.emailId = res.diagnostics.mailProvider.id;
        }
        renderAll();
    } catch (err) {
        liveDns = {
            mode: 'error',
            result: null,
            errorMsg: err?.message || 'Live Cloudflare DoH lookup failed (network offline). You can still use the cutover planner below.'
        };
        renderAll();
    }
}

dom.liveRoot.addEventListener('submit', (e) => {
    if (e.target.id !== 'liveDnsForm') return;
    e.preventDefault();
    const inp = dom.liveRoot.querySelector('#liveDomainInput');
    runLiveInspect(inp?.value || state.domain);
});

dom.liveRoot.addEventListener('click', (e) => {
    const qBtn = e.target.closest('[data-quick-domain]');
    if (qBtn) {
        runLiveInspect(qBtn.dataset.quickDomain);
    }
});

dom.configRoot.addEventListener('click', (e) => {
    const regBtn = e.target.closest('[data-reg]');
    if (regBtn) {
        state.registrarId = regBtn.dataset.reg;
        renderAll();
        return;
    }

    const hostBtn = e.target.closest('[data-host]');
    if (hostBtn) {
        state.hostId = hostBtn.dataset.host;
        renderAll();
        return;
    }

    const mailBtn = e.target.closest('[data-mail]');
    if (mailBtn) {
        state.emailId = mailBtn.dataset.mail;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-dns"]')) {
        Object.assign(state, DEFAULTS, { checks: { ...DEFAULTS.checks } });
        runLiveInspect(state.domain);
    }
});

dom.configRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (!field) return;
    state[field] = e.target.value;
    renderDnsTable(dom.tableRoot, state);
    renderCutoverPanels(dom.checkRoot, dom.noticeRoot, state);
});

dom.checkRoot.addEventListener('change', (e) => {
    const sid = e.target.dataset?.step;
    if (!sid) return;
    state.checks[sid] = e.target.checked;
    renderCutoverPanels(dom.checkRoot, dom.noticeRoot, state);
});

dom.checkRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyRunbookBtn');
    if (btn) {
        copyToClipboard(buildDevRunbook(state, liveDns.result), btn, 'Copy Dev Cutover Runbook', 'Copied Runbook ✓');
    }
});

dom.noticeRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyLaunchNoticeBtn');
    if (btn) {
        copyToClipboard(buildClientLaunchNotice(state), btn, 'Copy Client Launch Notice', 'Copied Notice ✓');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => runLiveInspect(state.domain), { once: true });
} else {
    runLiveInspect(state.domain);
}
