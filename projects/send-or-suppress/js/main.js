import { SCENARIOS } from './data/scenariosData.js';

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

function clamp(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
}

let state = resetState();

function resetState() {
    return {
        step: 0,
        reputation: 82,
        revenue: 55,
        risk: 18,
        lastDebrief: null,
        history: []
    };
}

const dom = {
    metersRoot: document.getElementById('metersRoot'),
    scenRoot: document.getElementById('scenarioRoot')
};

function renderMeters() {
    const repCls = state.reputation >= 75 ? 'good' : state.reputation >= 50 ? 'warn' : 'bad';
    const revCls = state.revenue >= 65 ? 'good' : state.revenue >= 40 ? 'warn' : 'bad';
    const riskCls = state.risk <= 25 ? 'good' : state.risk <= 50 ? 'warn' : 'bad';

    dom.metersRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="metHead" class="panel-title">Live Program Health (2M-Subscriber Media List)</h2>
            <span class="badge badge-slate">Scenario ${Math.min(state.step + 1, SCENARIOS.length)} of ${SCENARIOS.length}</span>
        </div>
        <div class="meters-3-grid">
            <div class="meter-card">
                <div class="m-head"><span>Inbox Placement / Reputation</span><span>${state.reputation}/100</span></div>
                <div class="m-bar"><div class="m-fill ${repCls}" style="width:${state.reputation}%;"></div></div>
            </div>
            <div class="meter-card">
                <div class="m-head"><span>Subscription Revenue Impact</span><span>${state.revenue}/100</span></div>
                <div class="m-bar"><div class="m-fill ${revCls}" style="width:${state.revenue}%;"></div></div>
            </div>
            <div class="meter-card">
                <div class="m-head"><span>Spam &amp; Unsub Risk (Lower = Better)</span><span>${state.risk}/100</span></div>
                <div class="m-bar"><div class="m-fill ${riskCls}" style="width:${state.risk}%;"></div></div>
            </div>
        </div>
    `;
}

function renderScenario() {
    if (state.step >= SCENARIOS.length) {
        const finalScore = Math.round((state.reputation * 0.45) + (state.revenue * 0.30) + ((100 - state.risk) * 0.25));
        const grade = finalScore >= 85 ? 'A — Enterprise Deliverability Pro'
            : finalScore >= 70 ? 'B — Solid Program Steward'
            : 'C — Needs Tighter List Guardrails';

        dom.scenRoot.innerHTML = `
            <div class="panel-title-row">
                <h2 id="scenHead" class="panel-title">Final Deliverability Scorecard</h2>
                <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                    <button type="button" class="btn-secondary" data-action="restart-game">Play Again</button>
                    <button type="button" class="btn-primary" id="copyScorecardBtn">Copy Deliverability Scorecard</button>
                </div>
            </div>

            <div class="prompt-box">
                <span class="badge badge-green">${escapeHtml(grade)}</span>
                <h3 style="font-size:1.45rem;margin:0.4rem 0 0.25rem;">Program Health Score: ${finalScore} / 100</h3>
                <p style="font-size:0.86rem;color:#cbd5e1;margin:0;">
                    Final Reputation: <strong>${state.reputation}/100</strong> &bull;
                    Revenue Impact: <strong>${state.revenue}/100</strong> &bull;
                    Spam/Unsub Risk: <strong>${state.risk}/100</strong>
                </p>
            </div>

            <div class="debrief-box">
                <strong>Key Takeaway:</strong> High-volume email success comes from pairing clear stakeholder pushback with smart compromises&mdash;protecting domain reputation, clean UTM attribution, and subscriber trust so every campaign lands in the primary inbox.
            </div>
        `;
        return;
    }

    const sc = SCENARIOS[state.step];

    if (state.lastDebrief) {
        dom.scenRoot.innerHTML = `
            <div class="panel-title-row">
                <h2 id="scenHead" class="panel-title">ESP Debrief &mdash; Scenario ${state.step + 1}</h2>
                <button type="button" class="btn-primary" data-action="next-scenario">
                    ${state.step + 1 < SCENARIOS.length ? 'Next Stakeholder Request →' : 'View Final Scorecard →'}
                </button>
            </div>
            <div class="debrief-box">
                <strong>What Happened:</strong> ${escapeHtml(state.lastDebrief)}
            </div>
        `;
        return;
    }

    dom.scenRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="scenHead" class="panel-title">Incoming Request #${sc.id}</h2>
            <span class="badge badge-amber">${escapeHtml(sc.stakeholder)}</span>
        </div>

        <div class="prompt-box">
            <h3 style="font-size:1.12rem;margin:0 0 0.4rem;">${escapeHtml(sc.title)}</h3>
            <p style="font-size:0.9rem;color:#e2e8f0;margin:0;line-height:1.55;">${escapeHtml(sc.prompt)}</p>
        </div>

        <div class="choices-stack">
            ${sc.options.map((opt, idx) => `
                <button type="button" class="choice-btn" data-opt-idx="${idx}">
                    <strong>Option ${String.fromCharCode(65 + idx)}:</strong> ${escapeHtml(opt.label)}
                </button>
            `).join('')}
        </div>
    `;
}

function renderAll() {
    renderMeters();
    renderScenario();
}

dom.scenRoot.addEventListener('click', async (e) => {
    const optBtn = e.target.closest('[data-opt-idx]');
    if (optBtn) {
        const sc = SCENARIOS[state.step];
        const opt = sc.options[Number(optBtn.dataset.optIdx)];
        if (!opt) return;
        state.reputation = clamp(state.reputation + opt.rep);
        state.revenue = clamp(state.revenue + opt.rev);
        state.risk = clamp(state.risk + opt.risk);
        state.lastDebrief = opt.debrief;
        state.history.push(`${sc.id}. ${sc.title} -> ${opt.label}`);
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="next-scenario"]')) {
        state.step += 1;
        state.lastDebrief = null;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="restart-game"]')) {
        state = resetState();
        renderAll();
        return;
    }

    const copyBtn = e.target.closest('#copyScorecardBtn');
    if (copyBtn) {
        const finalScore = Math.round((state.reputation * 0.45) + (state.revenue * 0.30) + ((100 - state.risk) * 0.25));
        const text = [
            'SEND OR SUPPRESS? — DELIVERABILITY SCORECARD',
            `Overall Program Health: ${finalScore}/100 | Reputation: ${state.reputation} | Revenue: ${state.revenue} | Spam/Unsub Risk: ${state.risk}`,
            '==================================================',
            ...state.history,
            '(Played at cgibsonlab.com/projects/send-or-suppress/)'
        ].join('\n');
        try {
            await navigator.clipboard.writeText(text);
            copyBtn.textContent = 'Copied Scorecard ✓';
            setTimeout(() => { copyBtn.textContent = 'Copy Deliverability Scorecard'; }, 2200);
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
