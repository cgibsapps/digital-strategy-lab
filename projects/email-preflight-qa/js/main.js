import { EMAIL_TEMPLATES } from './data/emailTemplates.js';
import { runEmailQaAudit, buildQaSignoffReport, copyToClipboard } from './utils/qaAuditor.js';
import { renderQaToolbar, renderQaEditor, renderQaPreview, renderQaChecklist } from './components/qaViews.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initTpl = EMAIL_TEMPLATES[0];

const state = {
    templateId: initTpl.id,
    subject: initTpl.subject,
    preheader: initTpl.preheader,
    html: initTpl.buggyHtml,
    viewport: 'desktop',
    darkMode: false
};

const dom = {
    toolbarRoot: document.getElementById('qaToolbarRoot'),
    editorRoot: document.getElementById('qaEditorRoot'),
    previewRoot: document.getElementById('qaPreviewRoot'),
    checkRoot: document.getElementById('qaChecklistRoot')
};

function getTemplate() {
    return EMAIL_TEMPLATES.find(t => t.id === state.templateId) || EMAIL_TEMPLATES[0];
}

function renderLiveOutputs() {
    const audit = runEmailQaAudit(state);
    renderQaPreview(dom.previewRoot, state);
    renderQaChecklist(dom.checkRoot, { audit });
}

function renderAll() {
    renderQaToolbar(dom.toolbarRoot, state);
    renderQaEditor(dom.editorRoot, state);
    renderLiveOutputs();
}

dom.toolbarRoot.addEventListener('click', (e) => {
    const tBtn = e.target.closest('[data-tpl]');
    if (tBtn) {
        const hit = EMAIL_TEMPLATES.find(t => t.id === tBtn.dataset.tpl);
        if (hit) {
            state.templateId = hit.id;
            state.subject = hit.subject;
            state.preheader = hit.preheader;
            state.html = hit.buggyHtml;
            renderAll();
        }
        return;
    }

    if (e.target.closest('[data-action="apply-clean"]')) {
        const tpl = getTemplate();
        state.preheader = tpl.cleanPreheader;
        state.html = tpl.cleanHtml;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-buggy"]')) {
        const tpl = getTemplate();
        state.subject = tpl.subject;
        state.preheader = tpl.preheader;
        state.html = tpl.buggyHtml;
        renderAll();
    }
});

dom.editorRoot.addEventListener('input', (e) => {
    if (e.target.id === 'subjectInput') state.subject = e.target.value;
    if (e.target.id === 'preheaderInput') state.preheader = e.target.value;
    if (e.target.id === 'htmlEditor') state.html = e.target.value;
    renderLiveOutputs();
});

dom.previewRoot.addEventListener('click', (e) => {
    const vpBtn = e.target.closest('[data-vp]');
    if (vpBtn) {
        state.viewport = vpBtn.dataset.vp;
        renderQaPreview(dom.previewRoot, state);
        return;
    }
    if (e.target.closest('[data-action="toggle-dark"]')) {
        state.darkMode = !state.darkMode;
        renderQaPreview(dom.previewRoot, state);
    }
});

dom.checkRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyQaBtn');
    if (!btn) return;
    const tpl = getTemplate();
    const audit = runEmailQaAudit(state);
    copyToClipboard(
        buildQaSignoffReport({ templateLabel: tpl.label, subject: state.subject, preheader: state.preheader, audit }),
        btn,
        'Copy Peer QA Sign-Off'
    );
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
