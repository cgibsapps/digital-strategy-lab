import { TOPICS, STAGE_LABELS, TRACKED_CASES } from './data/casesData.js';
import { computeFoiaDeadlines, generateFoiaIcs } from './utils/foiaClock.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const STORAGE_KEY = 'cgibsonlab_my_foia_requests_v1';

function loadPersonalFoias() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch {}
    const tenDaysAgo = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
    return [
        {
            id: 'MY-1',
            title: 'Sample Personal Request: Agency Grant Scoring Rubrics',
            agency: 'Department of Transportation (DOT)',
            filedDate: tenDaysAgo,
            stage: 1
        }
    ];
}

const state = {
    viewMode: params.get('mode') === 'personal' ? 'personal' : 'docket',
    topic: 'All Topics',
    stage: 0,
    query: '',
    myRequests: loadPersonalFoias()
};

const dom = {
    ctrlRoot: document.getElementById('trackerCtrlRoot'),
    gridRoot: document.getElementById('trackerGridRoot')
};

function savePersonal() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.myRequests)); } catch {}
}

function getFilteredCases() {
    const q = state.query.trim().toLowerCase();
    return TRACKED_CASES.filter(c => {
        if (state.topic !== 'All Topics' && c.topic !== state.topic) return false;
        if (state.stage !== 0 && c.stage !== state.stage) return false;
        if (q && !`${c.title} ${c.agency} ${c.topic} ${c.whyItMatters}`.toLowerCase().includes(q)) return false;
        return true;
    });
}

function renderControls() {
    const todayIso = new Date().toISOString().slice(0, 10);

    const modeHeader = `
        <div class="panel-title-row">
            <h2 id="trCtrlHead" class="panel-title">1. ${state.viewMode === 'personal' ? 'Log & Track Your Own FOIA Requests (20-Business-Day Clock)' : 'Filter Active Public-Records & Oversight Cases'}</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;" role="group" aria-label="Tracker mode">
                <button type="button" class="chip-btn" data-foia-mode="docket" aria-pressed="${state.viewMode === 'docket' ? 'true' : 'false'}">Public Watchdog Docket</button>
                <button type="button" class="chip-btn" data-foia-mode="personal" aria-pressed="${state.viewMode === 'personal' ? 'true' : 'false'}">Track My Own FOIA Requests (${state.myRequests.length})</button>
            </div>
        </div>
    `;

    if (state.viewMode === 'personal') {
        dom.ctrlRoot.innerHTML = `
            ${modeHeader}
            <form id="myFoiaForm" class="my-foia-form" novalidate>
                <div>
                    <label class="field-label" for="mfTitle">FOIA Request Title / Topic</label>
                    <input id="mfTitle" class="field-input" placeholder="e.g. EPA Local Water Testing Emails" required>
                </div>
                <div>
                    <label class="field-label" for="mfAgency">Federal Agency</label>
                    <input id="mfAgency" class="field-input" placeholder="e.g. EPA / DOJ / GSA" required>
                </div>
                <div>
                    <label class="field-label" for="mfDate">Date Filed</label>
                    <input id="mfDate" type="date" class="field-input" value="${todayIso}">
                </div>
                <button type="submit" class="btn-primary">+ Add &amp; Calculate 20-Day Clock</button>
            </form>
        `;
        return;
    }

    dom.ctrlRoot.innerHTML = `
        ${modeHeader}
        <div style="margin-bottom:0.85rem;">
            <label class="field-label" for="caseSearchInput">Search by Agency, Topic, or Keyword</label>
            <input id="caseSearchInput" class="field-input" value="${escapeHtml(state.query)}" placeholder="Try: FEC, Treasury, EPA, contractor, travel...">
        </div>

        <span class="field-label">Topic Filter</span>
        <div class="filter-row" role="group" aria-label="Watchdog topics">
            ${TOPICS.map(t => `
                <button type="button" class="chip-btn" data-topic="${escapeHtml(t)}" aria-pressed="${state.topic === t ? 'true' : 'false'}">${escapeHtml(t)}</button>
            `).join('')}
        </div>

        <span class="field-label">Legal Stage Filter</span>
        <div class="filter-row" style="margin-bottom:0;" role="group" aria-label="Legal stages">
            ${STAGE_LABELS.map(s => `
                <button type="button" class="chip-btn" data-stage="${s.num}" aria-pressed="${state.stage === s.num ? 'true' : 'false'}">${escapeHtml(s.label)}</button>
            `).join('')}
        </div>
    `;
}

function renderGrid() {
    if (state.viewMode === 'personal') {
        const cardsHtml = state.myRequests.map(req => {
            const clock = computeFoiaDeadlines(req.filedDate);
            const statusBadge = req.stage === 4
                ? '<span class="badge badge-green">4. Documents Won ✓</span>'
                : clock.isOverdue
                    ? `<span class="badge badge-red">OVERDUE by ${Math.abs(clock.daysUntilDue)} day(s) — Ready to Appeal</span>`
                    : `<span class="badge badge-blue">${clock.daysUntilDue} cal. day(s) until statutory deadline</span>`;

            return `
                <article class="case-card stage-${req.stage}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;">
                        ${statusBadge}
                        <span style="font-size:0.73rem;color:var(--text-muted);font-weight:700;">Filed ${escapeHtml(req.filedDate)}</span>
                    </div>
                    <h3 class="case-title">${escapeHtml(req.title)}</h3>
                    <div class="case-meta"><strong>Agency:</strong> ${escapeHtml(req.agency)}</div>
                    <div class="deadline-box">
                        <div><strong>10-Business-Day Check-In:</strong> ${escapeHtml(clock.checkIn10Iso)}</div>
                        <div><strong>20-Business-Day Statutory Due Date:</strong> <strong style="color:var(--accent);">${escapeHtml(clock.statutory20Iso)}</strong> (excludes weekends &amp; U.S. federal holidays)</div>
                        <div><strong>Max 30-Day &ldquo;Unusual Circumstances&rdquo; Cap:</strong> ${escapeHtml(clock.extended30Iso)}</div>
                    </div>
                    <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                        <button type="button" class="btn-primary" data-dl-foia-ics="${escapeHtml(req.id)}" style="font-size:0.77rem;padding:0.4rem 0.7rem;">Download .ics Follow-Up Reminders</button>
                        ${req.stage < 4 ? `<button type="button" class="btn-secondary" data-advance-my="${escapeHtml(req.id)}" style="font-size:0.77rem;padding:0.4rem 0.7rem;">Advance Stage</button>` : ''}
                        <button type="button" class="btn-ghost" data-del-my="${escapeHtml(req.id)}" style="font-size:0.77rem;color:var(--danger);">Delete</button>
                    </div>
                </article>
            `;
        }).join('');

        dom.gridRoot.innerHTML = `
            <div class="panel-title-row">
                <div>
                    <h2 id="trGridHead" class="panel-title">2. Your Personal FOIA Deadlines (${state.myRequests.length} Saved Locally)</h2>
                    <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">Stored privately in your browser (<code>localStorage</code>) — zero external servers.</p>
                </div>
            </div>
            <div class="cases-grid">
                ${cardsHtml || '<p style="font-size:0.86rem;color:var(--text-muted);margin:0;">Add your first FOIA request above to compute its exact 20-business-day statutory deadline.</p>'}
            </div>
        `;
        return;
    }

    const list = getFilteredCases();
    const wonCnt = TRACKED_CASES.filter(c => c.stage === 4).length;

    const cardsHtml = list.map(c => {
        const stageName = (STAGE_LABELS.find(s => s.num === c.stage) || {}).label || '';
        const badgeCls = c.stage === 4 ? 'badge-green' : c.stage === 3 ? 'badge-blue' : 'badge-amber';
        return `
            <article class="case-card stage-${c.stage}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;">
                    <span class="badge ${badgeCls}">${escapeHtml(stageName)}</span>
                    <span style="font-size:0.73rem;color:var(--text-muted);font-weight:700;">${escapeHtml(c.topic)} &bull; Day ${c.daysElapsed}</span>
                </div>
                <h3 class="case-title">${escapeHtml(c.title)}</h3>
                <div class="case-meta"><strong>Agency:</strong> ${escapeHtml(c.agency)}</div>
                <div class="stage-bar" aria-label="Progress: step ${c.stage} of 4">
                    <span class="stage-pip ${c.stage >= 1 ? 'done' : ''}">1. Filed</span>
                    <span class="stage-pip ${c.stage >= 2 ? 'done' : ''}">2. Delayed</span>
                    <span class="stage-pip ${c.stage >= 3 ? 'done' : ''}">3. Lawsuit</span>
                    <span class="stage-pip ${c.stage >= 4 ? 'done' : ''}">4. Won</span>
                </div>
                <p class="case-why"><strong>Why This Matters:</strong> ${escapeHtml(c.whyItMatters)}</p>
                <div style="font-size:0.76rem;color:var(--text-muted);margin-bottom:0.7rem;"><strong>Latest Update:</strong> ${escapeHtml(c.outcomeNote)}</div>
                <div>
                    <button type="button" class="btn-secondary" data-copy-case="${escapeHtml(c.id)}" style="font-size:0.78rem;padding:0.4rem 0.75rem;">Copy Press &amp; Social Summary</button>
                </div>
            </article>
        `;
    }).join('');

    dom.gridRoot.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="trGridHead" class="panel-title">2. Public Oversight Docket (${list.length} of ${TRACKED_CASES.length} Cases Shown)</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">${wonCnt} cases have already resulted in public document releases.</p>
            </div>
        </div>
        <div class="cases-grid">
            ${cardsHtml || '<p style="font-size:0.86rem;color:var(--text-muted);margin:0;">No cases match that filter — try resetting to All Topics / All Stages.</p>'}
        </div>
    `;
}

function renderAll() {
    renderControls();
    renderGrid();
}

dom.ctrlRoot.addEventListener('submit', (e) => {
    if (e.target.id !== 'myFoiaForm') return;
    e.preventDefault();
    const title = (dom.ctrlRoot.querySelector('#mfTitle')?.value || '').trim();
    const agency = (dom.ctrlRoot.querySelector('#mfAgency')?.value || '').trim();
    const filedDate = dom.ctrlRoot.querySelector('#mfDate')?.value || new Date().toISOString().slice(0, 10);
    if (!title || !agency) return;
    state.myRequests.unshift({
        id: `MY-${Date.now()}`,
        title,
        agency,
        filedDate,
        stage: 1
    });
    savePersonal();
    renderAll();
});

dom.ctrlRoot.addEventListener('click', (e) => {
    const modeBtn = e.target.closest('[data-foia-mode]');
    if (modeBtn) {
        state.viewMode = modeBtn.dataset.foiaMode;
        renderAll();
        return;
    }
    const tBtn = e.target.closest('[data-topic]');
    if (tBtn) {
        state.topic = tBtn.dataset.topic;
        renderAll();
        return;
    }
    const sBtn = e.target.closest('[data-stage]');
    if (sBtn) {
        state.stage = Number(sBtn.dataset.stage);
        renderAll();
    }
});

dom.ctrlRoot.addEventListener('input', (e) => {
    if (e.target.id !== 'caseSearchInput') return;
    state.query = e.target.value;
    renderGrid();
});

dom.gridRoot.addEventListener('click', async (e) => {
    const icsBtn = e.target.closest('[data-dl-foia-ics]');
    if (icsBtn) {
        const req = state.myRequests.find(r => r.id === icsBtn.dataset.dlFoiaIcs);
        if (!req) return;
        const clock = computeFoiaDeadlines(req.filedDate);
        const ics = generateFoiaIcs(req, clock);
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `foia-deadlines-${req.filedDate}.ics`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
    }

    const advBtn = e.target.closest('[data-advance-my]');
    if (advBtn) {
        const req = state.myRequests.find(r => r.id === advBtn.dataset.advanceMy);
        if (req && req.stage < 4) {
            req.stage += 1;
            savePersonal();
            renderGrid();
        }
        return;
    }

    const delBtn = e.target.closest('[data-del-my]');
    if (delBtn) {
        state.myRequests = state.myRequests.filter(r => r.id !== delBtn.dataset.delMy);
        savePersonal();
        renderAll();
        return;
    }

    const btn = e.target.closest('[data-copy-case]');
    if (!btn) return;
    const c = TRACKED_CASES.find(x => x.id === btn.dataset.copyCase);
    if (!c) return;
    const stageName = (STAGE_LABELS.find(s => s.num === c.stage) || {}).label || '';
    const text = [
        `PUBLIC OVERSIGHT UPDATE [${c.id}]: ${c.title}`,
        `Agency: ${c.agency} | Topic: ${c.topic} | Status: ${stageName} (Day ${c.daysElapsed})`,
        `Why This Matters: ${c.whyItMatters}`,
        `Latest Milestone: ${c.outcomeNote}`,
        '(Tracked via cgibsonlab.com/projects/foia-oversight-tracker/)'
    ].join('\n');
    try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied Press Summary ✓';
        setTimeout(() => { btn.textContent = 'Copy Press & Social Summary'; }, 2200);
    } catch {
        btn.textContent = 'Copy unavailable';
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
