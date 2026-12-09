import { buildClientLaunchNotice, buildDevRunbook, copyToClipboard } from './utils/helpers.js';
import { renderDnsConfig } from './components/dnsConfig.js';
import { renderDnsTable } from './components/dnsTable.js';
import { renderCutoverPanels } from './components/cutoverPanels.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const DEFAULTS = {
    registrarId: 'godaddy',
    hostId: 'flywheel',
    emailId: 'm365',
    domain: 'trianglehopefoundation.org',
    clientContact: 'Hannah',
    launchWindow: 'Thursday at 10:00 AM ET',
    checks: { ttl: true, backup: true, redirects: true }
};

const state = { ...DEFAULTS, checks: { ...DEFAULTS.checks } };

const dom = {
    configRoot: document.getElementById('dnsConfigRoot'),
    tableRoot: document.getElementById('dnsTableRoot'),
    checkRoot: document.getElementById('cutoverChecklistRoot'),
    noticeRoot: document.getElementById('launchNoticeRoot')
};

function renderAll() {
    renderDnsConfig(dom.configRoot, state);
    renderDnsTable(dom.tableRoot, state);
    renderCutoverPanels(dom.checkRoot, dom.noticeRoot, state);
}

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
        renderAll();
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
        copyToClipboard(buildDevRunbook(state), btn, 'Copy Dev Cutover Runbook', 'Copied Runbook ✓');
    }
});

dom.noticeRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyLaunchNoticeBtn');
    if (btn) {
        copyToClipboard(buildClientLaunchNotice(state), btn, 'Copy Client Launch Notice', 'Copied Notice ✓');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
