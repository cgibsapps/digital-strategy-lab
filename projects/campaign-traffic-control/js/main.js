import { INITIAL_CAMPAIGNS } from './data/campaignsData.js';
import { detectCollisions, nextStageId, buildStandupRecap, copyToClipboard } from './utils/boardHelpers.js';
import { renderBoardSummary, renderKanbanBoard, renderTicketInspector } from './components/boardViews.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

let campaigns = INITIAL_CAMPAIGNS.map(c => ({ ...c }));
let selectedId = 'NG-402';

const dom = {
    sumRoot: document.getElementById('boardSummaryRoot'),
    boardRoot: document.getElementById('kanbanBoardRoot'),
    inspRoot: document.getElementById('ticketInspectorRoot')
};

function renderAll() {
    const collisions = detectCollisions(campaigns);
    const ticket = campaigns.find(c => c.id === selectedId) || campaigns[0];
    renderBoardSummary(dom.sumRoot, campaigns);
    renderKanbanBoard(dom.boardRoot, { campaigns, selectedId: ticket.id });
    renderTicketInspector(dom.inspRoot, { ticket, collisions });
}

dom.sumRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reset-board"]')) {
        campaigns = INITIAL_CAMPAIGNS.map(c => ({ ...c }));
        selectedId = 'NG-402';
        renderAll();
        return;
    }

    const copyBtn = e.target.closest('#copyStandupBtn');
    if (copyBtn) {
        copyToClipboard(
            buildStandupRecap(campaigns, detectCollisions(campaigns)),
            copyBtn,
            'Copy Teams / Jira Daily Standup'
        );
    }
});

dom.boardRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ticket]');
    if (!btn) return;
    selectedId = btn.dataset.ticket;
    renderAll();
});

dom.inspRoot.addEventListener('click', (e) => {
    const ticket = campaigns.find(c => c.id === selectedId);
    if (!ticket) return;

    if (e.target.closest('[data-action="advance-ticket"]')) {
        ticket.blocked = false;
        ticket.stage = nextStageId(ticket.stage);
        ticket.blockerText = ticket.stage === 'ready'
            ? 'Blocker resolved, Peer QA & stakeholder sign-off complete. Ready for scheduled send.'
            : `Blocker resolved and advanced to ${ticket.stage.toUpperCase()} stage.`;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="stagger-slot"]')) {
        ticket.sendSlot = 'Thu 2:00 PM ET (Staggered)';
        ticket.blockerText = 'Send window staggered 6 hours away from Science Dispatch to eliminate inbox collision.';
        renderAll();
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
