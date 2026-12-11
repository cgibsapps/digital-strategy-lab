import { RR_PRESETS } from './data/presetsData.js';
import { auditNonpartisanTone, generateAllChannels, buildFullPackExport, copyToClipboard } from './utils/kitGenerator.js';
import { renderKitInputs, renderToneInner, renderKitOutputs } from './components/kitViews.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const init = RR_PRESETS[0];
const state = {
    presetId: init.id,
    headline: init.headline,
    finding: init.finding,
    receipt: init.receipt,
    status: init.status,
    whyItMatters: init.whyItMatters,
    activeTab: 'web'
};

const dom = {
    inRoot: document.getElementById('rrInputRoot'),
    outRoot: document.getElementById('rrOutputRoot')
};

function renderAll() {
    renderKitInputs(dom.inRoot, state);
    renderKitOutputs(dom.outRoot, state);
}

dom.inRoot.addEventListener('click', (e) => {
    const pBtn = e.target.closest('[data-preset]');
    if (!pBtn) return;
    const hit = RR_PRESETS.find(p => p.id === pBtn.dataset.preset);
    if (!hit) return;
    state.presetId = hit.id;
    state.headline = hit.headline;
    state.finding = hit.finding;
    state.receipt = hit.receipt;
    state.status = hit.status;
    state.whyItMatters = hit.whyItMatters;
    renderAll();
});

dom.inRoot.addEventListener('input', (e) => {
    if (e.target.id === 'rrHeadline') state.headline = e.target.value;
    if (e.target.id === 'rrStatus') state.status = e.target.value;
    if (e.target.id === 'rrFinding') state.finding = e.target.value;
    if (e.target.id === 'rrWhy') state.whyItMatters = e.target.value;
    if (e.target.id === 'rrReceipt') state.receipt = e.target.value;

    const tone = auditNonpartisanTone(state);
    const toneBox = document.getElementById('toneBannerBox');
    if (toneBox) {
        toneBox.className = `tone-banner ${tone.isClean ? 'clean' : 'warn'}`;
        toneBox.innerHTML = renderToneInner(tone);
    }
    renderKitOutputs(dom.outRoot, state);
});

dom.outRoot.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
        state.activeTab = tabBtn.dataset.tab;
        renderKitOutputs(dom.outRoot, state);
        return;
    }

    const copyBtn = e.target.closest('#copyFullPackBtn');
    if (copyBtn) {
        const tone = auditNonpartisanTone(state);
        const channels = generateAllChannels(state);
        copyToClipboard(buildFullPackExport(state, channels, tone), copyBtn, 'Copy Full 4-Channel Launch Pack');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
