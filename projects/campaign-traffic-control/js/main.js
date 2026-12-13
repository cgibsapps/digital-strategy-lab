import { INITIAL_CAMPAIGNS } from './data/campaignsData.js';
import {
    detectCollisions,
    nextStageId,
    buildStandupRecap,
    buildCampaignsCsv,
    triggerCsvDownload,
    copyToClipboard
} from './utils/boardHelpers.js';
import { renderBoardSummary, renderKanbanBoard, renderTicketInspector } from './components/boardViews.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const STORAGE_KEY = 'cgibsonlab_campaign_traffic_v2';

function loadSavedCampaigns() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length) {
                return { list: parsed, savedLocally: true };
            }
        }
    } catch {}
    return { list: INITIAL_CAMPAIGNS.map(c => ({ ...c })), savedLocally: false };
}

const initLoaded = loadSavedCampaigns();
let campaigns = initLoaded.list;
let savedLocally = initLoaded.savedLocally;
let selectedId = campaigns[1]?.id || campaigns[0]?.id || 'NG-402';
let showAddForm = false;

const dom = {
    sumRoot: document.getElementById('boardSummaryRoot'),
    boardRoot: document.getElementById('kanbanBoardRoot'),
    inspRoot: document.getElementById('ticketInspectorRoot')
};

function persistBoard() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));
        savedLocally = true;
    } catch {}
}

function renderAll() {
    const collisions = detectCollisions(campaigns);
    const ticket = campaigns.find(c => c.id === selectedId) || campaigns[0] || null;
    if (ticket) selectedId = ticket.id;
    renderBoardSummary(dom.sumRoot, { campaigns, showAddForm, savedLocally });
    renderKanbanBoard(dom.boardRoot, { campaigns, selectedId: ticket?.id || '' });
    if (ticket) {
        renderTicketInspector(dom.inspRoot, { ticket, collisions });
    } else {
        dom.inspRoot.innerHTML = '<p style="font-size:0.85rem;color:var(--text-muted);margin:0;">Click <strong>+ Add Campaign</strong> above to add a ticket to your board.</p>';
    }
}

dom.sumRoot.addEventListener('submit', (e) => {
    if (e.target.id !== 'addCampaignForm') return;
    e.preventDefault();
    const title = (dom.sumRoot.querySelector('#ncTitle')?.value || '').trim();
    if (!title) return;
    const sendSlot = (dom.sumRoot.querySelector('#ncSlot')?.value || '').trim() || 'TBD';
    const segment = (dom.sumRoot.querySelector('#ncSeg')?.value || '').trim() || 'All Subscribers';
    const type = dom.sumRoot.querySelector('#ncType')?.value || 'Batch Newsletter';
    const stage = dom.sumRoot.querySelector('#ncStage')?.value || 'intake';
    const nextNum = 411 + campaigns.length;
    const newTicket = {
        id: `CMP-${nextNum}`,
        title,
        type,
        stage,
        sendSlot,
        segment,
        owner: 'You',
        blocked: false,
        blockerText: 'Added to your live campaign queue (auto-saved in browser).'
    };
    campaigns.unshift(newTicket);
    selectedId = newTicket.id;
    showAddForm = false;
    persistBoard();
    renderAll();
});

dom.sumRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="toggle-add-form"]')) {
        showAddForm = !showAddForm;
        renderBoardSummary(dom.sumRoot, { campaigns, showAddForm, savedLocally });
        return;
    }

    if (e.target.closest('#exportBoardCsvBtn')) {
        triggerCsvDownload(buildCampaignsCsv(campaigns), 'email-campaign-traffic-board.csv');
        return;
    }

    if (e.target.closest('[data-action="reset-board"]')) {
        try { localStorage.removeItem(STORAGE_KEY); } catch {}
        campaigns = INITIAL_CAMPAIGNS.map(c => ({ ...c }));
        savedLocally = false;
        selectedId = 'NG-402';
        showAddForm = false;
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
        persistBoard();
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="stagger-slot"]')) {
        ticket.sendSlot = 'Thu 2:00 PM ET (Staggered)';
        ticket.blockerText = 'Send window staggered 6 hours away to eliminate audience collision.';
        persistBoard();
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="toggle-block"]')) {
        ticket.blocked = !ticket.blocked;
        ticket.blockerText = ticket.blocked ? 'Flagged for stakeholder review / QA fix.' : 'Blocker cleared — back on track.';
        persistBoard();
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="delete-ticket"]')) {
        campaigns = campaigns.filter(c => c.id !== ticket.id);
        selectedId = campaigns[0]?.id || '';
        persistBoard();
        renderAll();
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
