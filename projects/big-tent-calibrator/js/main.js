import { CATEGORIES, FUNNEL_STAGES, CHANNELS } from './data/config.js';
import { STRATEGY_MATRIX } from './data/themes.js';
import { initFilterBar, updateFilterBar } from './components/filterBar.js';
import { renderThemeSelector, renderPersonaSelector, renderChannelSelector } from './components/controlDeck.js';
import { renderMessagePreview } from './components/messagePreview.js';
import { renderRationalePanel } from './components/rationalePanel.js';
import { buildCreativeBrief, copyToClipboard } from './utils/helpers.js';

// Support clean iframe embedding via ?embed=true
const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const ALL_THEMES = Object.entries(STRATEGY_MATRIX);

const state = {
    category: 'all',
    searchQuery: '',
    theme: 'waterways',
    persona: 'outdoorsperson',
    channel: 'web'
};

let latestBriefText = '';

const dom = {
    filterBar: document.getElementById('filterBar'),
    themeSelector: document.getElementById('themeSelector'),
    personaSelector: document.getElementById('personaSelector'),
    channelSelector: document.getElementById('channelSelector'),
    funnelStepper: document.getElementById('funnelStepper'),
    messagePreview: document.getElementById('messagePreview'),
    rationaleContainer: document.getElementById('rationaleContainer'),
    copyBriefBtn: document.getElementById('copyBriefBtn')
};

function computeCategoryCounts() {
    const counts = { all: ALL_THEMES.length };
    for (const [, theme] of ALL_THEMES) {
        counts[theme.category] = (counts[theme.category] || 0) + 1;
    }
    return counts;
}

function getFilteredThemes() {
    const query = state.searchQuery.trim().toLowerCase();

    return ALL_THEMES.filter(([, theme]) => {
        const matchesCategory = state.category === 'all' || theme.category === state.category;
        if (!matchesCategory) return false;
        if (!query) return true;

        const personaText = Object.values(theme.personas)
            .map(p => `${p.name} ${p.subtitle}`)
            .join(' ');
        const haystack = [
            theme.title,
            theme.sharedAnchor,
            ...(theme.tags || []),
            personaText
        ].join(' ').toLowerCase();

        return haystack.includes(query);
    });
}

function ensureValidSelections(filteredThemes) {
    if (filteredThemes.length > 0) {
        const visibleIds = filteredThemes.map(([id]) => id);
        if (!visibleIds.includes(state.theme)) {
            state.theme = visibleIds[0];
        }
    }

    const activeTheme = STRATEGY_MATRIX[state.theme];
    const personaIds = Object.keys(activeTheme.personas);
    if (!personaIds.includes(state.persona)) {
        state.persona = personaIds[0];
    }
}

function renderApp() {
    const filteredThemes = getFilteredThemes();
    ensureValidSelections(filteredThemes);

    const themeObj = STRATEGY_MATRIX[state.theme];
    const personaObj = themeObj.personas[state.persona];
    const channelMeta = CHANNELS.find(c => c.id === state.channel);
    const execution = personaObj.channels[state.channel];
    const activeFunnel = FUNNEL_STAGES.find(s => s.id === execution.funnel);

    updateFilterBar(dom.filterBar, {
        category: state.category,
        searchQuery: state.searchQuery,
        visibleCount: filteredThemes.length,
        totalCount: ALL_THEMES.length
    });

    renderThemeSelector(dom.themeSelector, {
        filteredThemes,
        activeThemeId: state.theme,
        searchQuery: state.searchQuery
    });

    renderPersonaSelector(dom.personaSelector, {
        personas: themeObj.personas,
        activePersonaId: state.persona
    });

    renderChannelSelector(dom.channelSelector, {
        channels: CHANNELS,
        activeChannelId: state.channel
    });

    renderMessagePreview(
        { funnelEl: dom.funnelStepper, previewEl: dom.messagePreview },
        { funnelStages: FUNNEL_STAGES, channelMeta, personaObj, execution }
    );

    renderRationalePanel(dom.rationaleContainer, {
        themeObj,
        personaObj,
        channelMeta,
        execution,
        activeFunnel
    });

    latestBriefText = buildCreativeBrief({
        themeObj,
        personaObj,
        channelMeta,
        execution,
        activeFunnel
    });
}

function resetFilters() {
    state.category = 'all';
    state.searchQuery = '';
    renderApp();
}

// Mount Filter Bar once so typing preserves input focus
initFilterBar(dom.filterBar, {
    categories: CATEGORIES,
    categoryCounts: computeCategoryCounts(),
    onCategoryChange(nextCategory) {
        state.category = nextCategory;
        renderApp();
    },
    onSearchChange(nextQuery) {
        state.searchQuery = nextQuery;
        renderApp();
    },
    onReset: resetFilters
});

// Event delegation for selectors
dom.themeSelector.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reset-filters"]')) {
        resetFilters();
        return;
    }
    const btn = e.target.closest('[data-theme]');
    if (!btn || !STRATEGY_MATRIX[btn.dataset.theme]) return;
    state.theme = btn.dataset.theme;
    renderApp();
});

dom.personaSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-persona]');
    if (!btn) return;
    state.persona = btn.dataset.persona;
    renderApp();
});

dom.channelSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-channel]');
    if (!btn) return;
    state.channel = btn.dataset.channel;
    renderApp();
});

dom.copyBriefBtn.addEventListener('click', () => {
    copyToClipboard(latestBriefText, dom.copyBriefBtn, 'Copy Creative Brief');
});

// Initial render
renderApp();