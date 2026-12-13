import { EMAIL_TEMPLATES } from './data/emailTemplates.js';
import {
    runEmailQaAudit,
    autoTagEmailLinks,
    triggerHtmlDownload,
    buildQaSignoffReport,
    copyToClipboard
} from './utils/qaAuditor.js';
import { renderQaToolbar, renderQaEditor, renderQaPreview, renderQaChecklist } from './components/qaViews.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initTpl = EMAIL_TEMPLATES[0];

const state = {
    templateId: initTpl.id,
    uploadedName: '',
    subject: initTpl.subject,
    preheader: initTpl.preheader,
    html: initTpl.buggyHtml,
    viewport: 'desktop',
    darkMode: false,
    utm: { source: 'braze', medium: 'email', campaign: 'weekly_dispatch_2026' },
    statusMsg: ''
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

dom.toolbarRoot.addEventListener('change', async (e) => {
    if (e.target.id !== 'emailHtmlUpload') return;
    const file = e.target.files?.[0];
    if (!file) return;
    try {
        const rawHtml = await file.text();
        const titleMatch = rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        state.templateId = 'custom-upload';
        state.uploadedName = file.name;
        state.subject = titleMatch ? titleMatch[1].trim() : file.name.replace(/\.html?$/i, '');
        state.html = rawHtml;
        state.statusMsg = `Loaded "${file.name}" (${(file.size / 1024).toFixed(1)} KB) — live QA audit updated!`;
        renderAll();
    } catch {
        state.statusMsg = 'Could not read that file. Try a standard .html or .htm export.';
        renderQaToolbar(dom.toolbarRoot, state);
    }
});

dom.toolbarRoot.addEventListener('submit', (e) => {
    if (e.target.id !== 'utmTaggerForm') return;
    e.preventDefault();
    state.utm.source = dom.toolbarRoot.querySelector('#utmSrcIn')?.value || 'braze';
    state.utm.medium = dom.toolbarRoot.querySelector('#utmMedIn')?.value || 'email';
    state.utm.campaign = dom.toolbarRoot.querySelector('#utmCampIn')?.value || 'campaign';

    const result = autoTagEmailLinks(state.html, state.utm);
    state.html = result.html;
    state.statusMsg = `Auto-tagged ${result.taggedCount} link(s) with HTTPS + full UTM parameters!`;
    renderAll();
});

dom.toolbarRoot.addEventListener('click', (e) => {
    const tBtn = e.target.closest('[data-tpl]');
    if (tBtn) {
        const hit = EMAIL_TEMPLATES.find(t => t.id === tBtn.dataset.tpl);
        if (hit) {
            state.templateId = hit.id;
            state.uploadedName = '';
            state.subject = hit.subject;
            state.preheader = hit.preheader;
            state.html = hit.buggyHtml;
            state.statusMsg = '';
            renderAll();
        }
        return;
    }

    if (e.target.closest('[data-action="download-html"]')) {
        const fname = state.uploadedName
            ? state.uploadedName.replace(/(\.html?)?$/i, '-clean.html')
            : `${state.templateId || 'email'}-clean.html`;
        triggerHtmlDownload(state.html, fname);
        state.statusMsg = `Downloaded "${fname}"!`;
        renderQaToolbar(dom.toolbarRoot, state);
        return;
    }

    if (e.target.closest('[data-action="apply-clean"]')) {
        const tpl = getTemplate();
        state.uploadedName = '';
        state.preheader = tpl.cleanPreheader;
        state.html = tpl.cleanHtml;
        state.statusMsg = 'Applied clean reference HTML (100% QA cleared).';
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-buggy"]')) {
        const tpl = getTemplate();
        state.uploadedName = '';
        state.subject = tpl.subject;
        state.preheader = tpl.preheader;
        state.html = tpl.buggyHtml;
        state.statusMsg = '';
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
    const tplLabel = state.uploadedName || getTemplate().label;
    const audit = runEmailQaAudit(state);
    copyToClipboard(
        buildQaSignoffReport({ templateLabel: tplLabel, subject: state.subject, preheader: state.preheader, audit }),
        btn,
        'Copy Peer QA Sign-Off'
    );
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
