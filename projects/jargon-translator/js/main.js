import { CORPORATE_SAMPLES } from './data/jargonDictionary.js';
import { translateJargon, copyToClipboard } from './utils/translatorEngine.js';
import { renderJargonInput } from './components/jargonInput.js';
import { renderJargonOutput } from './components/jargonOutput.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const validDials = new Set(['polite', 'real', 'blunt']);
const state = {
    sampleId: CORPORATE_SAMPLES[0].id,
    text: CORPORATE_SAMPLES[0].text,
    dial: validDials.has(params.get('dial')) ? params.get('dial') : 'real',
    peakIdx: 0
};

const PEAK_SENTENCES = [
    CORPORATE_SAMPLES[0].text,
    CORPORATE_SAMPLES[1].text,
    'Let\'s touch base to unpack our net-new deliverables, double-click on cross-functional synergies, and socialize a paradigm shift before we circle back next quarter.'
];

const dom = {
    inputRoot: document.getElementById('jargonInputRoot'),
    outputRoot: document.getElementById('jargonOutputRoot')
};

function renderOutputOnly() {
    const result = translateJargon(state.text, state.dial);
    renderJargonOutput(dom.outputRoot, { result, dial: state.dial });
}

function renderAll() {
    renderJargonInput(dom.inputRoot, state);
    renderOutputOnly();
}

dom.inputRoot.addEventListener('click', (e) => {
    const sampleBtn = e.target.closest('[data-sample]');
    if (sampleBtn) {
        const found = CORPORATE_SAMPLES.find(s => s.id === sampleBtn.dataset.sample);
        if (found) {
            state.sampleId = found.id;
            state.text = found.text;
            renderAll();
        }
        return;
    }

    const dialBtn = e.target.closest('[data-dial]');
    if (dialBtn && validDials.has(dialBtn.dataset.dial)) {
        state.dial = dialBtn.dataset.dial;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="peak-corporate"]')) {
        state.peakIdx = (state.peakIdx + 1) % PEAK_SENTENCES.length;
        state.sampleId = 'custom';
        state.text = PEAK_SENTENCES[state.peakIdx];
        renderAll();
    }
});

dom.inputRoot.addEventListener('input', (e) => {
    if (e.target.id !== 'jargonTextarea') return;
    state.sampleId = 'custom';
    state.text = e.target.value;
    renderOutputOnly();
});

dom.outputRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyTranslationBtn');
    if (!btn) return;
    const result = translateJargon(state.text, state.dial);
    copyToClipboard(result.translated, btn, 'Copy Plain-Human Translation');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
