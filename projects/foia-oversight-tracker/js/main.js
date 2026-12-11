import { TOPICS, STAGE_LABELS, TRACKED_CASES } from './data/casesData.js';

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

const state = {
    topic: 'All Topics',
    stage: 0,
    query: ''
};

const dom = {
    ctrlRoot: document.getElementById('trackerCtrlRoot'),
    gridRoot: document.getElementById('trackerGridRoot')
};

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
    dom.ctrlRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="trCtrlHead" class="panel-title">1. Filter Active Public-Records &amp; Oversight Cases</h2>
            <span class="badge badge-blue">Embeddable (?embed=true)</span>
        </div>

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

dom.ctrlRoot.addEventListener('click', (e) => {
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
