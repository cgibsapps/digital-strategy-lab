import { SNIPPET_SAMPLES, SAMPLE_BROKEN_REDIRECTS } from './data/preflightData.js';
import { validateRedirects, autoCleanRedirects } from './utils/redirectValidator.js';
import { buildQaSignoffText, buildRedirectReportText, copyToClipboard } from './utils/helpers.js';
import { renderSnippetChecker } from './components/snippetChecker.js';
import { renderRedirectChecker } from './components/redirectChecker.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    activeTool: params.get('tab') === 'redirects' ? 'redirects' : 'snippet',
    device: 'desktop',
    snippet: { ...SNIPPET_SAMPLES.needsTrim },
    checks: {
        kwIntro: true,
        directAnswer: false,
        hHierarchy: true,
        internalLinks: true,
        altText: false,
        ctaVisible: true,
        schema: false,
        canonical: true,
        mobileCheck: false,
        tracking: true
    },
    redirectText: SAMPLE_BROKEN_REDIRECTS
};

const dom = {
    tabsRoot: document.getElementById('preflightTabsRoot'),
    workspaceRoot: document.getElementById('preflightWorkspaceRoot')
};

function renderTabs() {
    dom.tabsRoot.innerHTML = `
        <div class="mode-tabs" role="group" aria-label="Choose preflight checker">
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
                <button type="button" class="chip-btn" data-tool="snippet" aria-pressed="${state.activeTool === 'snippet' ? 'true' : 'false'}">SERP Snippet &amp; On-Page QA</button>
                <button type="button" class="chip-btn" data-tool="redirects" aria-pressed="${state.activeTool === 'redirects' ? 'true' : 'false'}">301 Redirect Map Validator</button>
            </div>
            <span class="badge badge-slate">Run both gates before shipping</span>
        </div>
    `;
}

function renderWorkspace() {
    if (state.activeTool === 'snippet') {
        renderSnippetChecker(dom.workspaceRoot, state);
    } else {
        renderRedirectChecker(dom.workspaceRoot, state);
    }
}

function renderAll() {
    renderTabs();
    renderWorkspace();
}

dom.tabsRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tool]');
    if (!btn) return;
    state.activeTool = btn.dataset.tool;
    renderAll();
});

dom.workspaceRoot.addEventListener('click', (e) => {
    const sampleBtn = e.target.closest('[data-sample]');
    if (sampleBtn && SNIPPET_SAMPLES[sampleBtn.dataset.sample]) {
        state.snippet = { ...SNIPPET_SAMPLES[sampleBtn.dataset.sample] };
        renderWorkspace();
        return;
    }

    const devBtn = e.target.closest('[data-device]');
    if (devBtn) {
        state.device = devBtn.dataset.device;
        renderWorkspace();
        return;
    }

    const copyQaBtn = e.target.closest('#copyQaBtn');
    if (copyQaBtn) {
        copyToClipboard(buildQaSignoffText(state.snippet, state.checks), copyQaBtn, 'Copy QA Sign-Off', 'Copied QA Sign-Off ✓');
        return;
    }

    if (e.target.closest('[data-action="reset-redirects"]')) {
        state.redirectText = SAMPLE_BROKEN_REDIRECTS;
        renderWorkspace();
        return;
    }

    if (e.target.closest('[data-action="clean-redirects"]')) {
        state.redirectText = autoCleanRedirects(state.redirectText);
        renderWorkspace();
        return;
    }

    const copyMapBtn = e.target.closest('#copyCleanMapBtn');
    if (copyMapBtn) {
        copyToClipboard(state.redirectText, copyMapBtn, 'Copy Redirect Map', 'Copied Map ✓');
        return;
    }

    const copyRepBtn = e.target.closest('#copyRedReportBtn');
    if (copyRepBtn) {
        const val = validateRedirects(state.redirectText);
        copyToClipboard(buildRedirectReportText(val), copyRepBtn, 'Copy Dev Fix Report', 'Copied Report ✓');
    }
});

dom.workspaceRoot.addEventListener('input', (e) => {
    const snField = e.target.dataset?.sn;
    if (snField) {
        state.snippet[snField] = e.target.value;
        // Re-render preview smoothly while preserving active element focus & cursor
        const activeId = e.target.id;
        const pos = e.target.selectionStart;
        renderWorkspace();
        const restored = document.getElementById(activeId);
        if (restored) {
            restored.focus();
            if (typeof pos === 'number') {
                restored.setSelectionRange(pos, pos);
            }
        }
        return;
    }

    if (e.target.id === 'redirectMapInput') {
        state.redirectText = e.target.value;
        const pos = e.target.selectionStart;
        renderWorkspace();
        const restored = document.getElementById('redirectMapInput');
        if (restored) {
            restored.focus();
            if (typeof pos === 'number') {
                restored.setSelectionRange(pos, pos);
            }
        }
    }
});

dom.workspaceRoot.addEventListener('change', (e) => {
    const qaId = e.target.dataset?.qaCheck;
    if (!qaId) return;
    state.checks[qaId] = e.target.checked;
    renderWorkspace();
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
