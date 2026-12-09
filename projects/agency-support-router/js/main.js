import { SUPPORT_CASES } from './data/supportCases.js';
import { buildMondayTicket, buildAeReply, copyToClipboard } from './utils/helpers.js';
import { renderTicketPicker } from './components/ticketPicker.js';
import { renderOutputCards } from './components/outputCards.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialCase = SUPPORT_CASES[params.get('case')] ? params.get('case') : 'formDown';

const state = {
    caseId: initialCase,
    customEmail: SUPPORT_CASES[initialCase].rawEmail
};

const dom = {
    pickerRoot: document.getElementById('ticketPickerRoot'),
    devRoot: document.getElementById('devTicketRoot'),
    aeRoot: document.getElementById('aeReplyRoot')
};

function renderAll() {
    renderTicketPicker(dom.pickerRoot, state);
    renderOutputCards(dom.devRoot, dom.aeRoot, state);
}

dom.pickerRoot.addEventListener('click', (e) => {
    const cBtn = e.target.closest('[data-case]');
    if (cBtn && SUPPORT_CASES[cBtn.dataset.case]) {
        state.caseId = cBtn.dataset.case;
        state.customEmail = SUPPORT_CASES[state.caseId].rawEmail;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-case"]')) {
        state.customEmail = SUPPORT_CASES[state.caseId].rawEmail;
        renderAll();
    }
});

dom.pickerRoot.addEventListener('input', (e) => {
    if (e.target.id !== 'rawEmailInput') return;
    state.customEmail = e.target.value;
    renderOutputCards(dom.devRoot, dom.aeRoot, state);
});

dom.devRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyMondayBtn');
    if (!btn) return;
    const c = SUPPORT_CASES[state.caseId] || SUPPORT_CASES.formDown;
    copyToClipboard(buildMondayTicket(c, state.customEmail), btn, 'Copy Monday.com Dev Ticket', 'Copied Ticket ✓');
});

dom.aeRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyAeReplyBtn');
    if (!btn) return;
    const c = SUPPORT_CASES[state.caseId] || SUPPORT_CASES.formDown;
    copyToClipboard(buildAeReply(c), btn, 'Copy 3-Question AE Reply', 'Copied Reply ✓');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
