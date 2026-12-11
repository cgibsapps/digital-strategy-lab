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

let tasks = BASE_TASKS.map(t => ({ ...t }));
let hasBreaking = false;

const dom = {
    metersRoot: document.getElementById('podMetersRoot'),
    tasksRoot: document.getElementById('podTasksRoot')
};

function computeRoleLoads() {
    const activeTasks = tasks.filter(t => !t.paused);
    return POD_ROLES.map(r => {
        const used = activeTasks.reduce((sum, t) => sum + (t.hrs[r.id] || 0), 0);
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
                <h2 id="podMetHead" class="panel-title">1. Live 4-Person Digital Pod Bandwidth (32 Focus Hrs/Wk Each)</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">
                    ${overloaded.length ? `⚠ ${overloaded.length} team member(s) overloaded (>100%) — pause evergreen work below to protect quality.` : '✓ All 4 specialists sit in a sustainable, high-quality range.'}
                </p>
            </div>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn-primary" data-action="toggle-breaking">
                    ${hasBreaking ? 'Clear Breaking News' : 'Inject Breaking Ethics News!'}
                </button>
                <button type="button" class="btn-secondary" data-action="auto-balance">Auto-Rebalance Pod</button>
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
            <h2 id="podTaskHead" class="panel-title">2. Weekly Messaging Queue &amp; Trade-Off Controls</h2>
            <button type="button" class="btn-primary" id="copyBriefBtn">Copy Weekly Messaging &amp; Senior Staff Brief</button>
        </div>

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
                        <div>
                            ${t.pausable ? `
                                <button type="button" class="chip-btn" data-toggle-task="${escapeHtml(t.id)}" aria-pressed="${t.paused ? 'true' : 'false'}">
                                    ${t.paused ? 'Resume This Week' : 'Pause → Next Week'}
                                </button>
                            ` : '<span class="badge badge-slate">Locked Priority</span>'}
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
            tasks = [{ ...BREAKING_TASK }, ...BASE_TASKS.map(t => ({ ...t }))];
        } else {
            tasks = BASE_TASKS.map(t => ({ ...t }));
        }
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="auto-balance"]')) {
        tasks.forEach(t => {
            if (t.pausable && hasBreaking) t.paused = true;
            else if (t.pausable && !hasBreaking) t.paused = false;
        });
        renderAll();
    }
});

dom.tasksRoot.addEventListener('click', async (e) => {
    const tBtn = e.target.closest('[data-toggle-task]');
    if (tBtn) {
        const hit = tasks.find(t => t.id === tBtn.dataset.toggleTask);
        if (hit && hit.pausable) {
            hit.paused = !hit.paused;
            renderAll();
        }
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
