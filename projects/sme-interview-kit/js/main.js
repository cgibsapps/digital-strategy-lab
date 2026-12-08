import { SME_ROLES, NUDGE_SCRIPTS } from './data/smeTemplates.js';
import { buildFullInterviewKit, copyToClipboard } from './utils/helpers.js';
import { renderSmeControls } from './components/smeControls.js';
import { renderInterviewGuide } from './components/interviewGuide.js';
import { renderNudgeScripts } from './components/nudgeScripts.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const DEFAULTS = {
    topic: 'Agentless Cloud Security vs. Legacy Agents',
    smeName: 'Jordan',
    deadline: 'Thursday',
    roleId: SME_ROLES[params.get('role')] ? params.get('role') : 'architect',
    stage: 'BOFU Comparison',
    nudgeId: NUDGE_SCRIPTS[params.get('nudge')] ? params.get('nudge') : 'day3'
};

const state = { ...DEFAULTS };

const dom = {
    controlsRoot: document.getElementById('smeControlsRoot'),
    guideRoot: document.getElementById('interviewGuideRoot'),
    nudgeRoot: document.getElementById('nudgeScriptsRoot')
};

function renderOutputsOnly() {
    renderInterviewGuide(dom.guideRoot, state);
    renderNudgeScripts(dom.nudgeRoot, state);
}

function renderAll() {
    renderSmeControls(dom.controlsRoot, state);
    renderOutputsOnly();
}

dom.controlsRoot.addEventListener('click', (e) => {
    const roleBtn = e.target.closest('[data-role]');
    if (roleBtn && SME_ROLES[roleBtn.dataset.role]) {
        state.roleId = roleBtn.dataset.role;
        renderAll();
        return;
    }

    const stageBtn = e.target.closest('[data-stage]');
    if (stageBtn) {
        state.stage = stageBtn.dataset.stage;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-sme"]')) {
        Object.assign(state, DEFAULTS);
        renderAll();
    }
});

dom.controlsRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (!field) return;
    state[field] = e.target.value;
    renderOutputsOnly();
});

dom.guideRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyKitBtn');
    if (!btn) return;
    const roleObj = SME_ROLES[state.roleId] || SME_ROLES.architect;
    const safeTopic = state.topic.trim() || 'your B2B topic';
    const safeName = state.smeName.trim() || 'there';
    const text = buildFullInterviewKit({
        smeName: safeName,
        topic: safeTopic,
        stage: state.stage,
        roleObj,
        questions: roleObj.questions(safeTopic, state.stage)
    });
    copyToClipboard(text, btn, 'Copy 15-Min Interview Kit', 'Copied Kit ✓');
});

dom.nudgeRoot.addEventListener('click', (e) => {
    const nudgeBtn = e.target.closest('[data-nudge]');
    if (nudgeBtn && NUDGE_SCRIPTS[nudgeBtn.dataset.nudge]) {
        state.nudgeId = nudgeBtn.dataset.nudge;
        renderNudgeScripts(dom.nudgeRoot, state);
        return;
    }

    const copyBtn = e.target.closest('#copyNudgeBtn');
    if (copyBtn) {
        const activeNudge = NUDGE_SCRIPTS[state.nudgeId] || NUDGE_SCRIPTS.day3;
        const text = activeNudge.build({
            smeName: state.smeName.trim() || 'there',
            topic: state.topic.trim() || 'your B2B topic',
            deadline: state.deadline.trim() || 'Thursday'
        });
        copyToClipboard(text, copyBtn, 'Copy Nudge Script', 'Copied Script ✓');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
