import { POD_ROLES, BASE_TASKS, BREAKING_TASK } from './data/podData.js';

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

const STORAGE_KEY = 'cgibsonlab_pod_planner_v2';

function loadSavedState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed?.tasks) && parsed.tasks.length) {
                return { tasks: parsed.tasks, hasBreaking: Boolean(parsed.hasBreaking), savedLocally: true };
            }
        }
    } catch {}
    return { tasks: BASE_TASKS.map(t => ({ ...t })), hasBreaking: false, savedLocally: false };
}

const init = loadSavedState();
let tasks = init.tasks;
let hasBreaking = init.hasBreaking;
let savedLocally = init.savedLocally;
let showAddTask = false;

const dom = {
    metersRoot: document.getElementById('podMetersRoot'),
    tasksRoot: document.getElementById('podTasksRoot')
};

function persist() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, hasBreaking }));
        savedLocally = true;
    } catch {}
}

function computeRoleLoads() {
    const activeTasks = tasks.filter(t => !t.paused);
    return POD_ROLES.map(r => {
        const used = activeTasks.reduce((sum, t) => sum + (Number(t.hrs?.[r.id]) || 0), 0);
        const pct = Math.round((used / r.capHrs) * 100);
        const tone = pct > 100 ? 'over' : pct >= 88 ? 'warn' : 'ok';
        return { ...r, used, pct, tone };
    });
}

function renderMeters() {
    const loads = computeRoleLoads();
    const overloaded = loads.filter(l => l.pct > 100);

    dom.metersRoot.innerHTML = `
        <div class="panel-title-row">
            <div>
                <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                    <h2 id="podMetHead" class="panel-title">1. Live 4-Person Digital Pod Bandwidth (32 Focus Hrs/Wk Each)</h2>
                    ${savedLocally ? '<span class="badge badge-green">Auto-Saved Locally ✓</span>' : ''}
                </div>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">
                    ${overloaded.length ? `⚠ ${overloaded.length} team member(s) overloaded (>100%) — pause evergreen work below to protect quality.` : '✓ All 4 specialists sit in a sustainable, high-quality range.'}
                </p>
            </div>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn-primary" data-action="toggle-breaking">
                    ${hasBreaking ? 'Clear Breaking News' : 'Inject Breaking Ethics News!'}
                </button>
                <button type="button" class="btn-secondary" data-action="auto-balance">Auto-Rebalance Pod</button>
                <button type="button" class="btn-ghost" data-action="reset-pod">Reset Baseline</button>
            </div>
        </div>

        <div class="pod-4-grid">
            ${loads.map(r => `
                <article class="role-card ${r.tone}">
                    <h3 class="role-title">${escapeHtml(r.label)}</h3>
                    <div class="role-hrs">${r.used}h / ${r.capHrs}h <span style="font-size:0.82rem;">(${r.pct}%)</span></div>
                    <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, r.pct)}%;"></div></div>
                </article>
            `).join('')}
        </div>
    `;
}

function renderTasks() {
    dom.tasksRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="podTaskHead" class="panel-title">2. Weekly Messaging Queue &amp; Trade-Off Controls (${tasks.length} Tasks)</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn-secondary" data-action="toggle-add-task">${showAddTask ? 'Close Form' : '+ Add Task'}</button>
                <button type="button" class="btn-secondary" id="exportPodCsvBtn">Export CSV</button>
                <button type="button" class="btn-primary" id="copyBriefBtn">Copy Weekly Messaging &amp; Senior Staff Brief</button>
            </div>
        </div>

        ${showAddTask ? `
            <form id="addTaskForm" class="add-task-form" novalidate>
                <div>
                    <label class="field-label" for="ntTitle">Project / Initiative Name</label>
                    <input id="ntTitle" class="field-input" placeholder="e.g. Q2 Donor Video Series" required>
                </div>
                <div>
                    <label class="field-label" for="ntDes">Design (h)</label>
                    <input id="ntDes" type="number" min="0" max="32" class="field-input" value="4">
                </div>
                <div>
                    <label class="field-label" for="ntVid">Video (h)</label>
                    <input id="ntVid" type="number" min="0" max="32" class="field-input" value="6">
                </div>
                <div>
                    <label class="field-label" for="ntSoc">Social (h)</label>
                    <input id="ntSoc" type="number" min="0" max="32" class="field-input" value="4">
                </div>
                <div>
                    <label class="field-label" for="ntFun">Fundr. (h)</label>
                    <input id="ntFun" type="number" min="0" max="32" class="field-input" value="3">
                </div>
                <button type="submit" class="btn-primary">Add to Week</button>
            </form>
        ` : ''}

        <div class="tasks-list">
            ${tasks.map(t => {
                const hrsTxt = `Design ${t.hrs.design}h • Video ${t.hrs.video}h • Social ${t.hrs.social}h • Fundraising ${t.hrs.fundraising}h`;
                return `
                    <div class="task-row ${t.breaking ? 'is-breaking' : ''} ${t.paused ? 'is-paused' : ''}">
                        <div>
                            <div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap;margin-bottom:0.2rem;">
                                <span class="badge ${t.breaking ? 'badge-red' : t.paused ? 'badge-slate' : 'badge-blue'}">${t.paused ? 'Paused → Next Week' : escapeHtml(t.priority)}</span>
                                <strong style="font-size:0.88rem;color:var(--text-primary);">${escapeHtml(t.title)}</strong>
                            </div>
                            <div style="font-size:0.76rem;color:var(--text-muted);">${hrsTxt}</div>
                        </div>
                        <div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap;">
                            ${t.pausable ? `
                                <button type="button" class="chip-btn" data-toggle-task="${escapeHtml(t.id)}" aria-pressed="${t.paused ? 'true' : 'false'}">
                                    ${t.paused ? 'Resume This Week' : 'Pause → Next Week'}
                                </button>
                            ` : '<span class="badge badge-slate">Locked Priority</span>'}
                            ${t.custom ? `<button type="button" class="btn-ghost" data-del-task="${escapeHtml(t.id)}" style="color:var(--danger);">Remove</button>` : ''}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function renderAll() {
    renderMeters();
    renderTasks();
}

dom.metersRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="toggle-breaking"]')) {
        hasBreaking = !hasBreaking;
        if (hasBreaking) {
            if (!tasks.some(t => t.id === BREAKING_TASK.id)) {
                tasks = [{ ...BREAKING_TASK }, ...tasks];
            }
        } else {
            tasks = tasks.filter(t => t.id !== BREAKING_TASK.id);
        }
        persist();
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="auto-balance"]')) {
        tasks.forEach(t => {
            if (t.pausable && hasBreaking) t.paused = true;
            else if (t.pausable && !hasBreaking) t.paused = false;
        });
        persist();
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-pod"]')) {
        try { localStorage.removeItem(STORAGE_KEY); } catch {}
        tasks = BASE_TASKS.map(t => ({ ...t }));
        hasBreaking = false;
        savedLocally = false;
        showAddTask = false;
        renderAll();
    }
});

dom.tasksRoot.addEventListener('submit', (e) => {
    if (e.target.id !== 'addTaskForm') return;
    e.preventDefault();
    const title = (dom.tasksRoot.querySelector('#ntTitle')?.value || '').trim();
    if (!title) return;
    tasks.push({
        id: `custom-${Date.now()}`,
        title,
        priority: 'Custom',
        pausable: true,
        paused: false,
        breaking: false,
        custom: true,
        hrs: {
            design: Math.max(0, Number(dom.tasksRoot.querySelector('#ntDes')?.value) || 0),
            video: Math.max(0, Number(dom.tasksRoot.querySelector('#ntVid')?.value) || 0),
            social: Math.max(0, Number(dom.tasksRoot.querySelector('#ntSoc')?.value) || 0),
            fundraising: Math.max(0, Number(dom.tasksRoot.querySelector('#ntFun')?.value) || 0)
        }
    });
    showAddTask = false;
    persist();
    renderAll();
});

dom.tasksRoot.addEventListener('click', async (e) => {
    if (e.target.closest('[data-action="toggle-add-task"]')) {
        showAddTask = !showAddTask;
        renderTasks();
        return;
    }

    const tBtn = e.target.closest('[data-toggle-task]');
    if (tBtn) {
        const hit = tasks.find(t => t.id === tBtn.dataset.toggleTask);
        if (hit && hit.pausable) {
            hit.paused = !hit.paused;
            persist();
            renderAll();
        }
        return;
    }

    const delBtn = e.target.closest('[data-del-task]');
    if (delBtn) {
        tasks = tasks.filter(t => t.id !== delBtn.dataset.delTask);
        persist();
        renderAll();
        return;
    }

    if (e.target.closest('#exportPodCsvBtn')) {
        const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const head = ['Task', 'Priority', 'Status', 'Design Hrs', 'Video Hrs', 'Social Hrs', 'Fundraising Hrs'];
        const rows = tasks.map(t => [t.title, t.priority, t.paused ? 'Paused' : 'Active', t.hrs.design, t.hrs.video, t.hrs.social, t.hrs.fundraising].map(q).join(','));
        const csv = [head.map(q).join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'digital-pod-weekly-plan.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
    }

    const copyBtn = e.target.closest('#copyBriefBtn');
    if (copyBtn) {
        const loads = computeRoleLoads();
        const active = tasks.filter(t => !t.paused);
        const paused = tasks.filter(t => t.paused);
        const text = [
            'WEEKLY DIGITAL MESSAGING GUIDANCE & SENIOR STAFF BRIEF',
            `Mode: ${hasBreaking ? 'RAPID-RESPONSE ACTIVE' : 'STANDARD WEEKLY CADENCE'}`,
            '==================================================',
            '',
            'ACTIVE THIS WEEK:',
            ...active.map(t => `  • [${t.priority}] ${t.title}`),
            '',
            'VISIBLE TRADE-OFFS (PAUSED → NEXT WEEK TO PROTECT QUALITY):',
            ...(paused.length ? paused.map(t => `  • ${t.title}`) : ['  • None — full baseline plan active.']),
            '',
            '4-PERSON POD BANDWIDTH:',
            ...loads.map(r => `  • ${r.label}: ${r.used}h/${r.capHrs}h (${r.pct}%)`),
            '',
            '(Planned via cgibsonlab.com/projects/digital-pod-planner/)'
        ].join('\n');
        try {
            await navigator.clipboard.writeText(text);
            copyBtn.textContent = 'Copied Senior Staff Brief ✓';
            setTimeout(() => { copyBtn.textContent = 'Copy Weekly Messaging & Senior Staff Brief'; }, 2200);
        } catch {
            copyBtn.textContent = 'Copy unavailable';
        }
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
