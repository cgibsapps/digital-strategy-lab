import { INITIAL_ACCOUNTS } from './data/accounts.js';
import { evaluateAccount, evaluatePod } from './utils/healthEngine.js';
import { buildActionMemo, copyToClipboard } from './utils/helpers.js';
import { renderPodSummary } from './components/podSummary.js';
import { renderAccountRoster } from './components/accountRoster.js';
import { renderAccountInspector } from './components/accountInspector.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function cloneInitialAccounts() {
    return INITIAL_ACCOUNTS.map(a => ({ ...a, services: [...a.services] }));
}

const initialSelectedId = INITIAL_ACCOUNTS.some(a => a.id === params.get('account'))
    ? params.get('account')
    : INITIAL_ACCOUNTS[0].id;

const state = {
    accounts: cloneInitialAccounts(),
    filterStatus: 'all',
    selectedId: initialSelectedId
};

const dom = {
    podRoot: document.getElementById('podSummaryRoot'),
    rosterRoot: document.getElementById('accountRosterRoot'),
    inspectorRoot: document.getElementById('accountInspectorRoot')
};

let latestMemoText = '';

function renderApp() {
    const evaluated = state.accounts.map(evaluateAccount);
    const pod = evaluatePod(evaluated);
    const activeAcc = evaluated.find(a => a.id === state.selectedId) || evaluated[0];
    state.selectedId = activeAcc.id;

    renderPodSummary(dom.podRoot, pod);
    renderAccountRoster(dom.rosterRoot, {
        evaluatedAccounts: evaluated,
        filterStatus: state.filterStatus,
        selectedId: state.selectedId
    });
    renderAccountInspector(dom.inspectorRoot, activeAcc);

    latestMemoText = buildActionMemo(activeAcc);
}

dom.podRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reset-pod"]')) {
        state.accounts = cloneInitialAccounts();
        state.filterStatus = 'all';
        state.selectedId = INITIAL_ACCOUNTS[0].id;
        renderApp();
    }
});

dom.rosterRoot.addEventListener('click', (e) => {
    const filterBtn = e.target.closest('[data-filter-status]');
    if (filterBtn) {
        state.filterStatus = filterBtn.dataset.filterStatus;
        renderApp();
        return;
    }

    const cardBtn = e.target.closest('[data-account-id]');
    if (cardBtn) {
        state.selectedId = cardBtn.dataset.accountId;
        renderApp();
    }
});

dom.inspectorRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.sim;
    if (!field) return;
    const acc = state.accounts.find(a => a.id === state.selectedId);
    if (!acc) return;

    if (field === 'nsmAttainment' || field === 'csat') {
        acc[field] = Number(e.target.value);
    } else {
        acc[field] = e.target.value;
    }
    renderApp();
});

dom.inspectorRoot.addEventListener('change', (e) => {
    const field = e.target.dataset?.sim;
    if (!field || (field !== 'pocStatus' && field !== 'slackHealth')) return;
    const acc = state.accounts.find(a => a.id === state.selectedId);
    if (!acc) return;
    acc[field] = e.target.value;
    renderApp();
});

dom.inspectorRoot.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('#copyActionBriefBtn');
    if (copyBtn) {
        copyToClipboard(latestMemoText, copyBtn, 'Copy Action Brief');
    }
});

renderApp();
