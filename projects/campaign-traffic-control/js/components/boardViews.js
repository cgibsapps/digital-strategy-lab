import { STAGES } from '../data/campaignsData.js';
import { escapeHtml, detectCollisions } from '../utils/boardHelpers.js';

export function renderBoardSummary(container, { campaigns, showAddForm, savedLocally }) {
    if (!container) return;
    const readyCnt = campaigns.filter(c => c.stage === 'ready').length;
    const blockedCnt = campaigns.filter(c => c.blocked).length;
    const qaCnt = campaigns.filter(c => c.stage === 'qa').length;
    const collisions = detectCollisions(campaigns);

    container.innerHTML = `
        <div class="panel-title-row">
            <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">
                <h2 id="bSumHead" class="panel-title">1. Live Campaign Traffic Health</h2>
                ${savedLocally ? '<span class="badge badge-green">Auto-Saved Locally ✓</span>' : ''}
            </div>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn-secondary" data-action="toggle-add-form">${showAddForm ? 'Close Form' : '+ Add Campaign'}</button>
                <button type="button" class="btn-secondary" id="exportBoardCsvBtn">Export CSV</button>
                <button type="button" class="btn-ghost" data-action="reset-board">Reset Sample Queue</button>
                <button type="button" class="btn-primary" id="copyStandupBtn">Copy Teams / Jira Daily Standup</button>
            </div>
        </div>

        ${showAddForm ? `
            <form id="addCampaignForm" class="add-campaign-form" novalidate>
                <div>
                    <label class="field-label" for="ncTitle">Campaign Title</label>
                    <input id="ncTitle" class="field-input" placeholder="e.g. Spring Member Survey" required>
                </div>
                <div>
                    <label class="field-label" for="ncSlot">Send Window</label>
                    <input id="ncSlot" class="field-input" value="Fri 9:00 AM ET" placeholder="e.g. Thu 8:00 AM ET">
                </div>
                <div>
                    <label class="field-label" for="ncSeg">Target Segment</label>
                    <input id="ncSeg" class="field-input" value="All Engaged (480k)" placeholder="e.g. Paid Members">
                </div>
                <div>
                    <label class="field-label" for="ncType">Campaign Type</label>
                    <select id="ncType" class="field-select">
                        <option value="Batch Newsletter">Batch Newsletter</option>
                        <option value="Promo Campaign">Promo Campaign</option>
                        <option value="Triggered Sequence">Triggered Sequence</option>
                        <option value="Multivariate Test">Multivariate Test</option>
                    </select>
                </div>
                <div>
                    <label class="field-label" for="ncStage">Starting Stage</label>
                    <select id="ncStage" class="field-select">
                        ${STAGES.map(s => `<option value="${s.id}">${escapeHtml(s.label)}</option>`).join('')}
                    </select>
                </div>
                <div>
                    <button type="submit" class="btn-primary" style="width:100%;">Save Campaign to Board</button>
                </div>
            </form>
        ` : ''}

        <div class="kpi-4-grid">
            <div class="kpi-box"><div class="kpi-lbl">Active Campaigns</div><div class="kpi-val">${campaigns.length}</div></div>
            <div class="kpi-box ${readyCnt >= 4 ? 'good' : ''}"><div class="kpi-lbl">Ready to Send</div><div class="kpi-val">${readyCnt}</div></div>
            <div class="kpi-box ${blockedCnt > 0 ? 'danger' : 'good'}"><div class="kpi-lbl">Blocked Tickets</div><div class="kpi-val">${blockedCnt}</div></div>
            <div class="kpi-box ${collisions.length > 0 ? 'warn' : 'good'}"><div class="kpi-lbl">Audience Collisions</div><div class="kpi-val">${collisions.length}</div></div>
        </div>

        ${collisions.length ? `
            <div class="collision-alert" role="alert">
                <strong>Audience Overlap Collision Detected:</strong> ${collisions.map(col => `${escapeHtml(col.ids.join(' & '))} both target <strong>${escapeHtml(col.segment)}</strong> at <strong>${escapeHtml(col.slot)}</strong>.`).join(' ')} Select a colliding ticket below to stagger its send window.
            </div>
        ` : `
            <div style="background:var(--success-bg);border:1px solid var(--success-border);border-radius:8px;padding:0.65rem 0.9rem;font-size:0.81rem;color:var(--success);font-weight:600;">
                Send calendar clear &mdash; zero audience-overlap collisions across all ${campaigns.length} active campaigns (QA Queue: ${qaCnt}).
            </div>
        `}
    `;
}

export function renderKanbanBoard(container, { campaigns, selectedId }) {
    if (!container) return;

    const colsHtml = STAGES.map(stage => {
        const items = campaigns.filter(c => c.stage === stage.id);
        return `
            <div class="kanban-col">
                <div class="kanban-col-head">
                    <span>${escapeHtml(stage.label)}</span>
                    <span>${items.length}</span>
                </div>
                ${items.map(c => `
                    <button type="button" class="ticket-card ${c.blocked ? 'is-blocked' : ''} ${c.id === selectedId ? 'is-selected' : ''}" data-ticket="${escapeHtml(c.id)}">
                        <div class="t-key">${escapeHtml(c.id)} ${c.blocked ? '&bull; BLOCKED' : ''}</div>
                        <div class="t-title">${escapeHtml(c.title)}</div>
                        <div class="t-meta">${escapeHtml(c.sendSlot)} &bull; ${escapeHtml(c.type)}</div>
                    </button>
                `).join('') || '<div style="font-size:0.74rem;color:var(--text-muted);text-align:center;padding:1rem 0;">No tickets</div>'}
            </div>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="bKanHead" class="panel-title">2. Email Production Kanban (Click Any Ticket to Inspect)</h2>
            <span class="badge badge-slate">Red Border = Active Blocker</span>
        </div>
        <div class="kanban-grid">${colsHtml}</div>
    `;
}

export function renderTicketInspector(container, { ticket, collisions }) {
    if (!container || !ticket) return;
    const isCollisionTicket = collisions.some(col => col.ids.includes(ticket.id));
    const isReady = ticket.stage === 'ready' && !ticket.blocked;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="bInspHead" class="panel-title">3. Active Ticket Inspector &mdash; ${escapeHtml(ticket.id)}</h2>
            <span class="badge ${ticket.blocked ? 'badge-red' : isReady ? 'badge-green' : 'badge-blue'}">
                ${ticket.blocked ? 'Blocked' : isReady ? 'Cleared for Send' : 'In Progress'}
            </span>
        </div>

        <div class="inspector-box">
            <div>
                <h3 style="font-size:1.05rem;margin:0 0 0.35rem;color:var(--text-primary);">${escapeHtml(ticket.title)}</h3>
                <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:0.65rem;">
                    <strong>Type:</strong> ${escapeHtml(ticket.type)} &bull;
                    <strong>Send Window:</strong> ${escapeHtml(ticket.sendSlot)} &bull;
                    <strong>Audience:</strong> ${escapeHtml(ticket.segment)} &bull;
                    <strong>Owner:</strong> ${escapeHtml(ticket.owner)}
                </div>
                <div style="background:#ffffff;border:1px solid var(--border);border-radius:7px;padding:0.7rem 0.85rem;font-size:0.83rem;line-height:1.5;">
                    <strong>Latest Jira / Stakeholder Note:</strong> ${escapeHtml(ticket.blockerText)}
                </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:0.55rem;">
                ${!isReady ? `
                    <button type="button" class="btn-primary" data-action="advance-ticket">
                        ${ticket.blocked ? 'Resolve Blocker & Advance Stage →' : 'Approve & Advance Stage →'}
                    </button>
                ` : '<span class="badge badge-green" style="justify-content:center;padding:0.5rem;">Cleared &amp; Ready for Deployment ✓</span>'}
                ${isCollisionTicket ? `
                    <button type="button" class="btn-secondary" data-action="stagger-slot">
                        Reschedule Collision (Move to Thu 2:00 PM ET)
                    </button>
                ` : ''}
                <button type="button" class="btn-ghost" data-action="toggle-block">
                    ${ticket.blocked ? 'Mark Unblocked' : 'Flag Blocker'}
                </button>
                <button type="button" class="btn-ghost" data-action="delete-ticket" style="color:var(--danger);">
                    Remove Ticket From Board
                </button>
            </div>
        </div>
    `;
}
