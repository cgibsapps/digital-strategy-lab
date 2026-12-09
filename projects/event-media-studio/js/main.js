import { CROP_SPECS, SAMPLE_SCENES } from './data/mediaPresets.js';
import { createSyntheticSceneCanvas, renderCroppedOutput } from './utils/canvasProcessor.js';
import { buildDrupalMediaBlock, copyToClipboard } from './utils/helpers.js';
import { renderMediaControls } from './components/mediaControls.js';
import { renderCropsPreview } from './components/cropsPreview.js';
import { renderDrupalMetadata } from './components/drupalMetadata.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialSceneId = SAMPLE_SCENES[params.get('scene')] ? params.get('scene') : 'foundersGala';
const initialScene = SAMPLE_SCENES[initialSceneId];

const state = {
    sceneId: initialScene.id,
    isCustomUpload: false,
    customLabel: '',
    qualityPct: 76,
    scrimPct: 45,
    heroOverlay: initialScene.heroOverlay,
    filename: initialScene.filename,
    altText: initialScene.altText,
    caption: initialScene.caption,
    credit: initialScene.credit,
    consentVerified: true
};

let activeSourceCanvasOrImg = createSyntheticSceneCanvas(initialScene);
let latestHeroContrast = 0;

const dom = {
    controlsRoot: document.getElementById('mediaControlsRoot'),
    cropsRoot: document.getElementById('cropsPreviewRoot'),
    metaRoot: document.getElementById('drupalMetaRoot')
};

function processAllCrops() {
    const rendered = {};
    CROP_SPECS.forEach(spec => {
        rendered[spec.id] = renderCroppedOutput(activeSourceCanvasOrImg, spec, {
            qualityPct: state.qualityPct,
            scrimPct: state.scrimPct,
            overlayHeadline: state.heroOverlay
        });
    });
    latestHeroContrast = rendered.hero?.contrastRatio || 0;
    return rendered;
}

function renderAll() {
    const renderedCrops = processAllCrops();
    renderMediaControls(dom.controlsRoot, state, latestHeroContrast);
    renderCropsPreview(dom.cropsRoot, { renderedCrops, filename: state.filename });
    renderDrupalMetadata(dom.metaRoot, state, latestHeroContrast);
}

function renderCropsAndMetaOnly() {
    const renderedCrops = processAllCrops();
    renderCropsPreview(dom.cropsRoot, { renderedCrops, filename: state.filename });
    renderDrupalMetadata(dom.metaRoot, state, latestHeroContrast);
}

dom.controlsRoot.addEventListener('click', (e) => {
    const sceneBtn = e.target.closest('[data-scene]');
    if (sceneBtn && SAMPLE_SCENES[sceneBtn.dataset.scene]) {
        const sc = SAMPLE_SCENES[sceneBtn.dataset.scene];
        state.sceneId = sc.id;
        state.isCustomUpload = false;
        state.customLabel = '';
        state.heroOverlay = sc.heroOverlay;
        state.filename = sc.filename;
        state.altText = sc.altText;
        state.caption = sc.caption;
        state.credit = sc.credit;
        activeSourceCanvasOrImg = createSyntheticSceneCanvas(sc);
        renderAll();
    }
});

dom.controlsRoot.addEventListener('change', (e) => {
    if (e.target.id !== 'photoUploadInput') return;
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            activeSourceCanvasOrImg = img;
            state.isCustomUpload = true;
            state.customLabel = file.name;
            state.filename = file.name.replace(/\.[^.]+$/, '');
            renderAll();
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
});

dom.controlsRoot.addEventListener('input', (e) => {
    if (e.target.id === 'qualitySlider') {
        state.qualityPct = Number(e.target.value);
        const el = document.getElementById('qualityVal');
        if (el) el.textContent = `${state.qualityPct}%`;
        renderCropsAndMetaOnly();
        return;
    }

    if (e.target.id === 'scrimSlider') {
        state.scrimPct = Number(e.target.value);
        const el = document.getElementById('scrimVal');
        if (el) el.textContent = `${state.scrimPct}%`;
        renderCropsAndMetaOnly();
        const pill = dom.controlsRoot.querySelector('.contrast-pill');
        if (pill) {
            const pass = latestHeroContrast >= 4.5;
            pill.innerHTML = `<span class="badge ${pass ? 'badge-green' : 'badge-red'}">Contrast: ${latestHeroContrast}:1 (${pass ? 'WCAG AA Pass ✓' : 'Increase Scrim'})</span>`;
        }
        return;
    }

    if (e.target.dataset?.meta === 'heroOverlay') {
        state.heroOverlay = e.target.value;
        renderCropsAndMetaOnly();
    }
});

dom.metaRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.meta;
    if (!field) return;
    state[field] = e.target.value;
    const activeId = e.target.id;
    const pos = e.target.selectionStart;
    renderDrupalMetadata(dom.metaRoot, state, latestHeroContrast);
    const restored = document.getElementById(activeId);
    if (restored) {
        restored.focus();
        if (typeof pos === 'number') {
            restored.setSelectionRange(pos, pos);
        }
    }
});

dom.metaRoot.addEventListener('change', (e) => {
    if (e.target.id === 'consentCheck') {
        state.consentVerified = e.target.checked;
        renderDrupalMetadata(dom.metaRoot, state, latestHeroContrast);
    }
});

dom.metaRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyMediaMetaBtn');
    if (!btn) return;
    copyToClipboard(buildDrupalMediaBlock(state, latestHeroContrast), btn, 'Copy Drupal Media Block');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
