import { ANCHOR_CAMPAIGNS } from './data/multiplierData.js';
import { buildHolisticBriefText, copyToClipboard } from './utils/helpers.js';
import { renderMultConfig } from './components/multConfig.js';
import { renderChannelMap } from './components/channelMap.js';
import { renderProductionSeq } from './components/productionSeq.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    anchorId: ANCHOR_CAMPAIGNS[params.get('anchor')] ? params.get('anchor') : 'benchmarkStudy',
    activeChannels: {
        paidSearch: true,
        paidSocial: true,
        prComms: true,
        lifecycleEmail: true,
        salesEnable: true
    }
};

const dom = {
    configRoot: document.getElementById('multConfigRoot'),
    mapRoot: document.getElementById('channelMapRoot'),
    seqRoot: document.getElementById('productionSeqRoot')
};

function renderAll() {
    renderMultConfig(dom.configRoot, state);
    renderChannelMap(dom.mapRoot, state);
    renderProductionSeq(dom.seqRoot, state);
}

dom.configRoot.addEventListener('click', (e) => {
    const anchorBtn = e.target.closest('[data-anchor]');
    if (anchorBtn && ANCHOR_CAMPAIGNS[anchorBtn.dataset.anchor]) {
        state.anchorId = anchorBtn.dataset.anchor;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-mult"]')) {
        state.activeChannels = {
            paidSearch: true,
            paidSocial: true,
            prComms: true,
            lifecycleEmail: true,
            salesEnable: true
        };
        renderAll();
    }
});

dom.configRoot.addEventListener('change', (e) => {
    const chId = e.target.dataset?.channel;
    if (!chId) return;
    state.activeChannels[chId] = e.target.checked;
    renderChannelMap(dom.mapRoot, state);
});

dom.mapRoot.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('#copyHolisticBtn');
    if (!copyBtn) return;
    const anchor = ANCHOR_CAMPAIGNS[state.anchorId] || ANCHOR_CAMPAIGNS.benchmarkStudy;
    copyToClipboard(buildHolisticBriefText(anchor, state.activeChannels), copyBtn, 'Copy Holistic Campaign Brief');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
