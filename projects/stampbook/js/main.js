import { PLACES, PLACE_BY_ID } from './data/placesData.js';
import { CURATED_LISTS, LIST_THEMES } from './data/curatedLists.js';
import { SEEDED_COMMUNITY_LISTS } from './data/communityLists.js';
import {
    StampbookStorageService,
    encodeListToHash,
    decodeListFromHash
} from './services/storageAdapter.js';
import {
    getAllCuratedDecorated,
    getAllTrackedLists,
    getAllInspectableLists,
    computeListProgress,
    togglePlaceStamp,
    toggleWishlistItem,
    updateStampMetadata,
    computeRegionStats,
    computeNextTripRecommendations,
    computePassportSnapshot,
    buildSampleExplorerState
} from './engine/atlasEngine.js';
import { renderWorldAtlasSvg } from './components/worldAtlasSvg.js';

const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const storage = new StampbookStorageService();
let personalState = storage.loadPersonalState();
let userPublicLists = [];
let pendingSharedList = null;

const ui = {
    activeTab: 'lists',
    sidebarMode: 'tracked',   // 'tracked' | 'catalog'
    activeTheme: 'ALL',
    listTitleSearch: '',
    selectedListId: 'curated-natural-wonders',
    activeRegion: 'ALL',
    placeSearch: '',
    statusFilter: 'all',
    quickWinOnly: false,
    nextRegion: 'ALL',
    communityCategory: 'ALL',
    communitySort: 'trending',
    communitySearch: '',
    draftStops: [],
    editingPublicListId: null,
    editingNotePlaceId: null
};

let toastTimer = null;

const dom = {
    storageBadgeBtn: document.getElementById('storageBadgeBtn'),
    storageBadgeText: document.getElementById('storageBadgeText'),
    sharedListBanner: document.getElementById('sharedListBanner'),
    sharedBannerTitle: document.getElementById('sharedBannerTitle'),
    sharedBannerMeta: document.getElementById('sharedBannerMeta'),
    importSharedPrivateBtn: document.getElementById('importSharedPrivateBtn'),
    importSharedPublicBtn: document.getElementById('importSharedPublicBtn'),
    dismissSharedBtn: document.getElementById('dismissSharedBtn'),

    statCountries: document.getElementById('statCountries'),
    statContinents: document.getElementById('statContinents'),
    statStates: document.getElementById('statStates'),
    statParks: document.getElementById('statParks'),
    statIcons: document.getElementById('statIcons'),
    autoRippleToggle: document.getElementById('autoRippleToggle'),
    loadSampleBtn: document.getElementById('loadSampleBtn'),

    tabBtns: Array.from(document.querySelectorAll('.tab-btn[data-tab]')),
    tabPanels: Array.from(document.querySelectorAll('.tab-panel[data-panel]')),
    nextTabCount: document.getElementById('nextTabCount'),
    customTabCount: document.getElementById('customTabCount'),

    worldAtlasRoot: document.getElementById('worldAtlasRoot'),
    activeRegionBadge: document.getElementById('activeRegionBadge'),
    clearRegionBtn: document.getElementById('clearRegionBtn'),

    modeTrackedBtn: document.getElementById('modeTrackedBtn'),
    modeCatalogBtn: document.getElementById('modeCatalogBtn'),
    trackedTotalCount: document.getElementById('trackedTotalCount'),
    listTitleSearchInput: document.getElementById('listTitleSearchInput'),
    trackThemeBatchBtn: document.getElementById('trackThemeBatchBtn'),
    themeFilterPills: document.getElementById('themeFilterPills'),
    sidebarHeading: document.getElementById('sidebarHeading'),
    sidebarSub: document.getElementById('sidebarSub'),
    trackedListsNav: document.getElementById('trackedListsNav'),
    jumpCreateListBtn: document.getElementById('jumpCreateListBtn'),

    listInspectorHeader: document.getElementById('listInspectorHeader'),
    placeSearchInput: document.getElementById('placeSearchInput'),
    statusFilterBtns: Array.from(document.querySelectorAll('.filter-pill[data-status-filter]')),
    listBonusOptions: document.getElementById('listBonusOptions'),
    listItemsGrid: document.getElementById('listItemsGrid'),

    quickWinOnlyToggle: document.getElementById('quickWinOnlyToggle'),
    nextRegionSelect: document.getElementById('nextRegionSelect'),
    recommendationsGrid: document.getElementById('recommendationsGrid'),

    builderHeading: document.getElementById('builderHeading'),
    customListForm: document.getElementById('customListForm'),
    customTitleInput: document.getElementById('customTitleInput'),
    customCategorySelect: document.getElementById('customCategorySelect'),
    customIconSelect: document.getElementById('customIconSelect'),
    customCreatorInput: document.getElementById('customCreatorInput'),
    editPinRow: document.getElementById('editPinRow'),
    customEditPinLabel: document.getElementById('customEditPinLabel'),
    customEditPinInput: document.getElementById('customEditPinInput'),
    customDescInput: document.getElementById('customDescInput'),
    canonicalPickerInput: document.getElementById('canonicalPickerInput'),
    canonicalPickerResults: document.getElementById('canonicalPickerResults'),
    freeTextStopInput: document.getElementById('freeTextStopInput'),
    freeTextRegionSelect: document.getElementById('freeTextRegionSelect'),
    addFreeTextStopBtn: document.getElementById('addFreeTextStopBtn'),
    draftStopCount: document.getElementById('draftStopCount'),
    clearDraftStopsBtn: document.getElementById('clearDraftStopsBtn'),
    draftStopsList: document.getElementById('draftStopsList'),
    saveCustomListBtn: document.getElementById('saveCustomListBtn'),
    cancelEditListBtn: document.getElementById('cancelEditListBtn'),
    customFormStatus: document.getElementById('customFormStatus'),

    refreshCommunityBtn: document.getElementById('refreshCommunityBtn'),
    communitySyncBanner: document.getElementById('communitySyncBanner'),
    communitySyncText: document.getElementById('communitySyncText'),
    communitySearchInput: document.getElementById('communitySearchInput'),
    communityCategoryFilter: document.getElementById('communityCategoryFilter'),
    communitySortSelect: document.getElementById('communitySortSelect'),
    communityListsGrid: document.getElementById('communityListsGrid'),
    privateListsGrid: document.getElementById('privateListsGrid'),

    passportArchetypeTitle: document.getElementById('passportArchetypeTitle'),
    passportArchetypeSub: document.getElementById('passportArchetypeSub'),
    passportSealCount: document.getElementById('passportSealCount'),
    passportStatsGrid: document.getElementById('passportStatsGrid'),
    passportBadgesRow: document.getElementById('passportBadgesRow'),
    passportCompletedLists: document.getElementById('passportCompletedLists'),
    copyPassportSummaryBtn: document.getElementById('copyPassportSummaryBtn'),
    printPassportBtn: document.getElementById('printPassportBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    passportSampleBtn: document.getElementById('passportSampleBtn'),
    resetAllDataBtn: document.getElementById('resetAllDataBtn'),
    backupFeedback: document.getElementById('backupFeedback'),

    rippleToast: document.getElementById('rippleToast'),

    noteModal: document.getElementById('noteModal'),
    noteModalTitle: document.getElementById('noteModalTitle'),
    noteModalSubtitle: document.getElementById('noteModalSubtitle'),
    noteModalForm: document.getElementById('noteModalForm'),
    noteYearInput: document.getElementById('noteYearInput'),
    noteTextInput: document.getElementById('noteTextInput'),
    closeNoteModalBtn: document.getElementById('closeNoteModalBtn'),
    cancelNoteModalBtn: document.getElementById('cancelNoteModalBtn'),

    storageModal: document.getElementById('storageModal'),
    storageModalBody: document.getElementById('storageModalBody'),
    closeStorageModalBtn: document.getElementById('closeStorageModalBtn'),
    recheckD1Btn: document.getElementById('recheckD1Btn'),
    doneStorageModalBtn: document.getElementById('doneStorageModalBtn')
};

function esc(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getAllPublicLists() {
    const ownedSet = new Set(personalState.ownedPublicIds || []);
    const map = new Map();

    userPublicLists.forEach(l => {
        map.set(l.id, {
            ...l,
            isOwnedByUser: Boolean(l.isOwnedByUser) || ownedSet.has(l.id),
            adoptionsCount: Number(l.adoptionsCount ?? 1),
            upvotesCount: Number(l.upvotesCount ?? 0)
        });
    });

    SEEDED_COMMUNITY_LISTS.forEach(l => {
        if (!map.has(l.id)) {
            map.set(l.id, {
                ...l,
                storageSource: 'seeded',
                adoptionsCount: Number(l.adoptionsCount ?? 12),
                upvotesCount: Number(l.upvotesCount ?? 8)
            });
        }
    });

    return Array.from(map.values());
}

function persistPersonal() {
    storage.savePersonalState(personalState);
}

function showToast(title, body = '') {
    if (!dom.rippleToast) return;
    dom.rippleToast.innerHTML = `<strong>${esc(title)}</strong>${body ? `<span>${esc(body)}</span>` : ''}`;
    dom.rippleToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { dom.rippleToast.hidden = true; }, 4200);
}

function setFormStatus(msg, isError = false) {
    if (!dom.customFormStatus) return;
    dom.customFormStatus.textContent = msg;
    dom.customFormStatus.classList.toggle('is-error', isError);
}

function setActiveTab(tabKey) {
    ui.activeTab = tabKey;
    dom.tabBtns.forEach(btn => {
        const active = btn.dataset.tab === tabKey;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    dom.tabPanels.forEach(panel => {
        panel.hidden = panel.dataset.panel !== tabKey;
    });
}

function updateStorageBadge() {
    const hs = storage.healthStatus;
    if (dom.storageBadgeText) dom.storageBadgeText.textContent = hs.label;
    if (dom.storageBadgeBtn) {
        dom.storageBadgeBtn.classList.toggle('is-cloud', hs.mode === 'd1');
        dom.storageBadgeBtn.classList.toggle('is-pending', hs.mode === 'd1-pending');
        dom.storageBadgeBtn.classList.toggle('is-local', hs.mode === 'local');
    }
    if (dom.communitySyncBanner && dom.communitySyncText) {
        dom.communitySyncBanner.classList.toggle('is-cloud', hs.mode === 'd1');
        dom.communitySyncBanner.classList.toggle('is-pending', hs.mode === 'd1-pending');
        dom.communitySyncBanner.classList.toggle('is-local', hs.mode === 'local');
        if (hs.mode === 'd1') {
            const liveCount = userPublicLists.filter(l => l.storageSource === 'd1').length;
            dom.communitySyncText.innerHTML = `<strong>Live Global Community (Cloudflare D1):</strong> ${liveCount} traveler-published list${liveCount === 1 ? '' : 's'} synced worldwide + 6 starter community decks. Your personal stamps &amp; Private lists remain strictly local.`;
        } else if (hs.mode === 'd1-pending') {
            dom.communitySyncText.innerHTML = `<strong>D1 Bound — Action Needed:</strong> Run <code>docs/stampbook-d1-schema.sql</code> in Cloudflare D1 Console to unlock live global community sync.`;
        } else {
            dom.communitySyncText.innerHTML = `<strong>Local Mode (D1-Ready):</strong> Public lists save locally and share via URL links until Cloudflare D1 (<code>STAMPBOOK_DB</code>) is attached.`;
        }
    }
}

function toggleCuratedTracked(listId) {
    const set = new Set(personalState.activeListIds || []);
    if (set.has(listId)) {
        if (set.size <= 1) {
            showToast('Keep at least one list tracked', 'Track another list first before hiding your last one.');
            return;
        }
        set.delete(listId);
    } else {
        set.add(listId);
    }
    personalState.activeListIds = Array.from(set);
    persistPersonal();
}

async function copyShareLinkForList(listObj) {
    const base = `${window.location.origin}${window.location.pathname}`;
    let fullUrl = '';
    let note = '';

    // D1-backed Public lists get super-clean short deep-links (?list=sb_...)!
    if (listObj.visibility === 'public' && listObj.storageSource === 'd1' && storage.isCloudActive()) {
        fullUrl = `${base}?list=${encodeURIComponent(listObj.id)}`;
        note = `Clean short Cloudflare D1 link copied for "${listObj.title}".`;
    } else {
        const hash = encodeListToHash(listObj);
        fullUrl = `${base}${hash}`;
        note = `Zero-server shareable URL link copied for "${listObj.title}".`;
    }

    try {
        await navigator.clipboard.writeText(fullUrl);
        showToast('Shareable List Link Copied!', note);
    } catch {
        window.prompt('Copy this shareable bucket-list link:', fullUrl);
    }
}

function syncBuilderVisibilityUi() {
    const vis = dom.customListForm.querySelector('input[name="listVisibility"]:checked')?.value || 'private';
    const isPub = vis === 'public';
    const isEditing = Boolean(ui.editingPublicListId);

    if (dom.editPinRow) {
        dom.editPinRow.hidden = !isPub;
    }

    if (isEditing) {
        dom.builderHeading.textContent = 'Edit Public ("User-Created") List';
        dom.saveCustomListBtn.textContent = 'Save Changes to Public List';
        dom.cancelEditListBtn.hidden = false;
        dom.customEditPinLabel.innerHTML = '4-Digit Author Edit PIN <small class="muted-text">(required to verify ownership in Cloudflare D1)</small>';
    } else {
        dom.builderHeading.textContent = 'Create a Custom Bucket List';
        dom.saveCustomListBtn.textContent = isPub
            ? (storage.isCloudActive() ? 'Publish Globally to Community Hub' : 'Publish Public ("User-Created") List')
            : 'Save Private Bucket List';
        dom.cancelEditListBtn.hidden = true;
        dom.customEditPinLabel.innerHTML = '4-Digit Author Edit PIN <small class="muted-text">(optional — lets you edit or delete this Public list later with zero account)</small>';
    }
}

function exitEditMode() {
    ui.editingPublicListId = null;
    ui.draftStops = [];
    dom.customListForm.reset();
    dom.customListForm.querySelectorAll('input[name="listVisibility"]').forEach(r => { r.disabled = false; });
    setFormStatus('');
    syncBuilderVisibilityUi();
    renderDraftStops();
}

function startEditingPublicList(list) {
    ui.editingPublicListId = list.id;
    dom.customListForm.querySelectorAll('input[name="listVisibility"]').forEach(r => {
        r.checked = r.value === 'public';
        r.disabled = true;
    });
    dom.customTitleInput.value = list.title || '';
    dom.customCategorySelect.value = list.theme || list.category || 'Personal Goal';
    dom.customIconSelect.value = list.icon || '📌';
    dom.customCreatorInput.value = list.creator || '@traveler';
    dom.customDescInput.value = list.description || '';
    dom.customEditPinInput.value = '';
    ui.draftStops = (list.items || []).map(it => ({
        id: it.placeId || it.id,
        placeId: it.placeId || null,
        label: it.label,
        region: it.region || 'Custom'
    }));
    syncBuilderVisibilityUi();
    renderDraftStops();
    setActiveTab('community');
    dom.builderHeading.scrollIntoView({ behavior: 'smooth', block: 'start' });
    dom.customTitleInput.focus();
}

// ============================================================================
// Renderers
// ============================================================================
function renderSummaryRibbon(trackedLists) {
    const snap = computePassportSnapshot(personalState, trackedLists);
    dom.statCountries.innerHTML = `${snap.countries} <small>/ 195</small>`;
    dom.statContinents.innerHTML = `${snap.continents} <small>/ 7</small>`;
    dom.statStates.innerHTML = `${snap.usStates} <small>/ 50</small>`;
    dom.statParks.innerHTML = `${snap.usParks} <small>/ 63</small>`;
    const iconsCount = snap.totalWonders + snap.sportsVenues + snap.museums + snap.skiResorts;
    dom.statIcons.innerHTML = `${iconsCount} <small>stamped</small>`;
    dom.autoRippleToggle.checked = personalState.settings?.autoRipple !== false;

    const allPublic = getAllPublicLists();
    dom.customTabCount.textContent = String(allPublic.length + (personalState.privateLists || []).length);
    dom.trackedTotalCount.textContent = String(trackedLists.length);
}

function renderWorldAtlas() {
    const stats = computeRegionStats(personalState);
    dom.worldAtlasRoot.innerHTML = renderWorldAtlasSvg(stats, ui.activeRegion);

    const isFiltered = ui.activeRegion !== 'ALL';
    dom.activeRegionBadge.textContent = isFiltered ? `Filtered Region: ${ui.activeRegion}` : 'Showing: All Regions';
    dom.clearRegionBtn.hidden = !isFiltered;

    dom.worldAtlasRoot.querySelectorAll('[data-atlas-region]').forEach(g => {
        const handleSelect = () => {
            const reg = g.dataset.atlasRegion;
            ui.activeRegion = ui.activeRegion === reg ? 'ALL' : reg;
            renderAll();
        };
        g.addEventListener('click', handleSelect);
        g.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSelect();
            }
        });
    });
}

function renderThemeBar(trackedLists, allCurated) {
    const isCatalog = ui.sidebarMode === 'catalog';
    dom.modeTrackedBtn.classList.toggle('is-active', !isCatalog);
    dom.modeCatalogBtn.classList.toggle('is-active', isCatalog);

    const pool = isCatalog ? allCurated : trackedLists;
    const countForTheme = themeId => {
        if (themeId === 'ALL') return pool.length;
        if (themeId === 'Custom') return pool.filter(l => l.sourceType !== 'curated').length;
        return pool.filter(l => (l.theme || l.category) === themeId).length;
    };

    const pillDefs = [
        { id: 'ALL', label: 'All Themes', icon: '✦' },
        ...LIST_THEMES.map(t => ({ id: t.id, label: t.id === 'Attractions' ? 'Attractions' : t.id, icon: t.icon })),
        ...(!isCatalog ? [{ id: 'Custom', label: 'My Custom', icon: '📌' }] : [])
    ];

    if (isCatalog && ui.activeTheme === 'Custom') {
        ui.activeTheme = 'ALL';
    }

    dom.themeFilterPills.innerHTML = pillDefs.map(p => {
        const cnt = countForTheme(p.id);
        const active = ui.activeTheme === p.id;
        return `
            <button type="button" class="theme-pill-btn ${active ? 'is-active' : ''}" data-theme-pill="${esc(p.id)}">
                <span>${esc(p.icon)} ${esc(p.label)}</span>
                <span class="theme-pill-count">${cnt}</span>
            </button>
        `;
    }).join('');

    dom.themeFilterPills.querySelectorAll('[data-theme-pill]').forEach(btn => {
        btn.addEventListener('click', () => {
            ui.activeTheme = btn.dataset.themePill;
            if (ui.sidebarMode === 'tracked' && ui.activeTheme !== 'ALL' && ui.activeTheme !== 'Custom') {
                const trackedInTheme = trackedLists.filter(l => (l.theme || l.category) === ui.activeTheme).length;
                if (trackedInTheme === 0) {
                    ui.sidebarMode = 'catalog';
                    showToast(`Switched to All 50 Pre-Loaded Lists`, `Showing all ${ui.activeTheme} lists — click + on any list to add it to your Tracked deck.`);
                }
            }
            renderAll();
        });
    });

    const showBatch = isCatalog && ui.activeTheme !== 'ALL' && ui.activeTheme !== 'Custom';
    dom.trackThemeBatchBtn.hidden = !showBatch;
    if (showBatch) {
        const themeCurated = allCurated.filter(l => l.theme === ui.activeTheme);
        const untracked = themeCurated.filter(l => !l.isTracked);
        dom.trackThemeBatchBtn.textContent = untracked.length
            ? `+ Track All ${themeCurated.length} ${ui.activeTheme} Lists`
            : `✓ All ${themeCurated.length} ${ui.activeTheme} Lists Tracked`;
        dom.trackThemeBatchBtn.disabled = untracked.length === 0;
    }
}

function renderListsSidebar(trackedLists, allCurated) {
    const isCatalog = ui.sidebarMode === 'catalog';
    dom.sidebarHeading.textContent = isCatalog ? 'All 50 Pre-Loaded Lists' : 'Your Tracked Lists';
    dom.sidebarSub.textContent = isCatalog
        ? 'Click any list to inspect & stamp immediately, or tap + / ✓ to pin it to your Tracked deck.'
        : 'Filtered by theme above. Switch to "Browse All 50" anytime to explore Sports, Museums, Ski & more.';

    const pool = isCatalog ? allCurated : trackedLists;
    const q = ui.listTitleSearch.trim().toLowerCase();

    const visible = pool.filter(l => {
        if (ui.activeTheme === 'Custom') {
            if (l.sourceType === 'curated') return false;
        } else if (ui.activeTheme !== 'ALL') {
            if ((l.theme || l.category) !== ui.activeTheme) return false;
        }
        if (q) {
            const hay = `${l.title} ${l.theme || ''} ${l.category || ''} ${l.description || ''}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    if (!visible.length) {
        dom.trackedListsNav.innerHTML = `
            <div class="empty-state">
                No lists match this filter.
                ${!isCatalog ? '<br><button type="button" id="emptySwitchCatalogBtn" class="btn-outline is-xs" style="margin-top:0.55rem;">Browse All 50 Pre-Loaded Lists</button>' : ''}
            </div>
        `;
        document.getElementById('emptySwitchCatalogBtn')?.addEventListener('click', () => {
            ui.sidebarMode = 'catalog';
            renderAll();
        });
        return;
    }

    dom.trackedListsNav.innerHTML = visible.map(list => {
        const prog = computeListProgress(list, personalState);
        const isSel = list.id === ui.selectedListId;
        const themeKey = list.theme || list.category || 'Geography';
        const badgeCls = list.sourceType === 'private'
            ? 'is-private'
            : (list.sourceType === 'community' ? 'is-public' : `is-theme-${themeKey}`);
        const badgeLbl = list.sourceType === 'private'
            ? 'Private'
            : (list.sourceType === 'community' ? 'User-Created' : themeKey);

        return `
            <div class="list-nav-row">
                <button type="button" class="list-nav-card ${isSel ? 'is-selected' : ''}" data-select-list="${esc(list.id)}">
                    <div class="list-nav-top">
                        <span class="list-nav-title">${esc(list.icon || '📌')} ${esc(list.title)}</span>
                        <span class="list-nav-count">${prog.done}/${prog.total}</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill ${prog.pct === 100 ? 'is-complete' : ''}" style="width: ${prog.pct}%"></div>
                    </div>
                    <div class="list-nav-meta">
                        <span class="pill-tag ${badgeCls}">${esc(badgeLbl)}</span>
                        <span>${prog.pct}% done${prog.wishCount ? ` · ${prog.wishCount} ★` : ''}</span>
                    </div>
                </button>
                ${isCatalog ? `
                    <button type="button"
                            class="quick-track-btn ${list.isTracked ? 'is-tracked' : ''}"
                            data-quick-track="${esc(list.id)}"
                            title="${list.isTracked ? 'Pinned in My Tracked Lists (click to hide)' : 'Pin to My Tracked Lists'}">
                        ${list.isTracked ? '✓' : '+'}
                    </button>
                ` : ''}
            </div>
        `;
    }).join('');

    dom.trackedListsNav.querySelectorAll('[data-select-list]').forEach(btn => {
        btn.addEventListener('click', () => {
            ui.selectedListId = btn.dataset.selectList;
            ui.placeSearch = '';
            dom.placeSearchInput.value = '';
            renderAll();
        });
    });

    dom.trackedListsNav.querySelectorAll('[data-quick-track]').forEach(btn => {
        btn.addEventListener('click', () => {
            toggleCuratedTracked(btn.dataset.quickTrack);
            renderAll();
        });
    });
}

function renderListInspector(trackedLists, allInspectable) {
    const list = allInspectable.get(ui.selectedListId) || trackedLists[0] || CURATED_LISTS[0];
    if (!list) {
        dom.listInspectorHeader.innerHTML = '<p class="muted-text">Select or create a bucket list to get started.</p>';
        dom.listItemsGrid.innerHTML = '';
        return;
    }

    const prog = computeListProgress(list, personalState);
    const themeKey = list.theme || list.category || 'Geography';
    const badgeCls = list.sourceType === 'private'
        ? 'is-private'
        : (list.sourceType === 'community' ? 'is-public' : `is-theme-${themeKey}`);
    const badgeText = list.sourceType === 'private'
        ? 'Private (Local Only)'
        : (list.sourceType === 'community'
            ? `User-Created by ${list.creator || '@traveler'}`
            : `${themeKey} • ${list.difficulty || 'Pre-Loaded'}`);

    const isCurated = list.sourceType === 'curated';
    const isTracked = (personalState.activeListIds || []).includes(list.id);

    dom.listInspectorHeader.innerHTML = `
        <div class="inspector-top-row">
            <div>
                <div class="inspector-title-row">
                    <h2>${esc(list.icon || '📌')} ${esc(list.title)}</h2>
                    <span class="pill-tag ${badgeCls}">${esc(badgeText)}</span>
                    ${list.storageSource === 'd1' ? '<span class="pill-tag is-cloud">☁ Live D1</span>' : ''}
                </div>
                <p class="inspector-desc">${esc(list.description || '')}</p>
            </div>
            <div class="inspector-header-actions">
                ${isCurated ? `
                    <button type="button" id="inspectorTrackToggleBtn" class="${isTracked ? 'btn-outline' : 'btn-solid'} is-sm">
                        ${isTracked ? '✓ In My Tracked Lists' : '+ Add to My Tracked Lists'}
                    </button>
                ` : `
                    <button type="button" id="shareActiveListBtn" class="btn-outline is-sm">Copy Share Link</button>
                `}
            </div>
        </div>
        <div class="inspector-progress-bar">
            <div class="progress-track">
                <div class="progress-fill ${prog.pct === 100 ? 'is-complete' : ''}" style="width: ${prog.pct}%"></div>
            </div>
            <span class="inspector-progress-label">${prog.done} of ${prog.total} (${prog.pct}%)</span>
        </div>
    `;

    document.getElementById('shareActiveListBtn')?.addEventListener('click', () => copyShareLinkForList(list));
    document.getElementById('inspectorTrackToggleBtn')?.addEventListener('click', () => {
        toggleCuratedTracked(list.id);
        renderAll();
    });

    if (list.optionalBonusId === 'us-dc') {
        dom.listBonusOptions.hidden = false;
        dom.listBonusOptions.innerHTML = `
            <label class="toggle-chip">
                <input type="checkbox" id="includeDcToggle" ${personalState.settings?.includeDcInStates !== false ? 'checked' : ''}>
                <span>Include Washington, D.C. (+1 capital bonus)</span>
            </label>
            <span class="muted-text">Tip: Stamping any US National Park, NFL/MLB/NBA stadium, capital, or highpoint automatically stamps its home state!</span>
        `;
        document.getElementById('includeDcToggle')?.addEventListener('change', e => {
            personalState.settings.includeDcInStates = e.target.checked;
            persistPersonal();
            renderAll();
        });
    } else if (list.id === 'curated-ancient-wonders') {
        dom.listBonusOptions.hidden = false;
        dom.listBonusOptions.innerHTML = `
            <span><strong>Candid Historical Note:</strong> Only the Great Pyramid of Giza still stands. Checking off the other 6 tracks visiting their ancient ruins, sanctuaries, or historic harbors.</span>
        `;
    } else if (list.id === 'curated-nfl-stadiums') {
        dom.listBonusOptions.hidden = false;
        dom.listBonusOptions.innerHTML = `
            <span><strong>30 Venues = All 32 NFL Teams:</strong> MetLife Stadium hosts both the Giants &amp; Jets, and SoFi Stadium hosts both the Rams &amp; Chargers. Every stadium ripples straight into its home state.</span>
        `;
    } else if (list.id === 'curated-nba-arenas' || list.id === 'curated-nhl-arenas') {
        dom.listBonusOptions.hidden = false;
        dom.listBonusOptions.innerHTML = `
            <span><strong>Shared Arena Sync:</strong> Buildings that host both NBA &amp; NHL (MSG, TD Garden, United Center, Scotiabank Arena, Capital One Arena, etc.) are linked—stamp once to credit both leagues!</span>
        `;
    } else {
        dom.listBonusOptions.hidden = true;
        dom.listBonusOptions.innerHTML = '';
    }

    const q = ui.placeSearch.trim().toLowerCase();
    const stamps = personalState.stamps || {};
    const wishlist = personalState.wishlist || {};

    const filtered = prog.items.filter(it => {
        if (ui.activeRegion !== 'ALL' && it.region && it.region !== 'Custom' && it.region !== ui.activeRegion) {
            return false;
        }
        if (q) {
            const hay = `${it.label} ${it.region} ${it.subregion} ${it.note}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        const isDone = Boolean(stamps[it.id]);
        const isWish = !isDone && Boolean(wishlist[it.id]);
        if (ui.statusFilter === 'done' && !isDone) return false;
        if (ui.statusFilter === 'todo' && isDone) return false;
        if (ui.statusFilter === 'wish' && !isWish) return false;
        return true;
    });

    if (!filtered.length) {
        dom.listItemsGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                No stops match your current filter${ui.activeRegion !== 'ALL' ? ` in <strong>${esc(ui.activeRegion)}</strong>` : ''}. Try clearing search or resetting the region filter.
            </div>
        `;
        return;
    }

    dom.listItemsGrid.innerHTML = filtered.map(it => {
        const stamp = stamps[it.id];
        const isDone = Boolean(stamp);
        const isWish = !isDone && Boolean(wishlist[it.id]);
        const hasMemory = isDone && (stamp.year || stamp.note);

        return `
            <article class="place-card ${isDone ? 'is-stamped' : (isWish ? 'is-wishlisted' : '')}">
                <div>
                    <div class="place-card-top">
                        <span class="place-name">${esc(it.label)}</span>
                        <span class="place-region-tag">${esc(it.subregion || it.region || 'Stop')}</span>
                    </div>
                    ${it.note ? `<p class="place-note">${esc(it.note)}</p>` : ''}
                    ${hasMemory ? `
                        <div class="place-memory-chip">
                            ${stamp.year ? `<strong>${esc(stamp.year)}:</strong> ` : ''}${esc(stamp.note || 'Visited')}
                        </div>
                    ` : ''}
                </div>
                <div class="place-card-actions">
                    <button type="button" class="stamp-btn ${isDone ? 'is-stamped' : ''}" data-stamp-id="${esc(it.id)}">
                        ${isDone ? '✓ Been There' : '+ Been There'}
                    </button>
                    ${!isDone ? `
                        <button type="button" class="icon-action-btn ${isWish ? 'is-wish' : ''}" data-wish-id="${esc(it.id)}" title="${isWish ? 'Remove from Wishlist' : 'Add to Wishlist / Next Up'}">
                            ${isWish ? '★' : '☆'}
                        </button>
                    ` : `
                        <button type="button" class="icon-action-btn" data-note-id="${esc(it.id)}" data-note-label="${esc(it.label)}" title="Add or edit trip year & memory note">
                            ✎
                        </button>
                    `}
                </div>
            </article>
        `;
    }).join('');

    dom.listItemsGrid.querySelectorAll('[data-stamp-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.stampId;
            const res = togglePlaceStamp(personalState, id, trackedLists);
            personalState = res.nextState;
            persistPersonal();
            if (res.action === 'added') {
                const count = res.unlockedIds.length;
                const placeName = PLACE_BY_ID.get(id)?.name || 'Stop';
                if (count > 1) {
                    showToast(
                        `Cross-List Ripple: +${count} milestones unlocked!`,
                        `Stamping ${placeName} updated ${Math.max(1, res.affectedListCount)} active bucket list${res.affectedListCount === 1 ? '' : 's'} at once.`
                    );
                } else {
                    showToast(`Stamped: ${placeName}`, `Updated ${Math.max(1, res.affectedListCount)} active list${res.affectedListCount === 1 ? '' : 's'}.`);
                }
            }
            renderAll();
        });
    });

    dom.listItemsGrid.querySelectorAll('[data-wish-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            personalState = toggleWishlistItem(personalState, btn.dataset.wishId);
            persistPersonal();
            renderAll();
        });
    });

    dom.listItemsGrid.querySelectorAll('[data-note-id]').forEach(btn => {
        btn.addEventListener('click', () => openNoteModal(btn.dataset.noteId, btn.dataset.noteLabel));
    });
}

function renderRecommendations(trackedLists) {
    const recs = computeNextTripRecommendations(personalState, trackedLists, {
        quickWinOnly: ui.quickWinOnly,
        regionFilter: ui.nextRegion
    });
    dom.nextTabCount.textContent = String(recs.length);

    if (!recs.length) {
        dom.recommendationsGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                No matching trip combos for this filter — try turning off <strong>Quick-Win Only</strong> or selecting <strong>All Continents</strong>.
            </div>
        `;
        return;
    }

    dom.recommendationsGrid.innerHTML = recs.map(rec => `
        <article class="rec-card">
            <div>
                <div class="rec-top">
                    <h3 class="rec-title">${esc(rec.title)}</h3>
                    <span class="rec-leverage-badge">Clears ${rec.clearsIds.length} stop${rec.clearsIds.length === 1 ? '' : 's'}</span>
                </div>
                <div class="rec-meta-row">
                    <span class="pill-tag is-curated">${esc(rec.region)}</span>
                    <span class="pill-tag is-curated">${esc(rec.duration)}</span>
                    ${rec.quickWin ? '<span class="pill-tag is-quick">Quick-Win Momentum</span>' : ''}
                    ${rec.wishlistHits ? `<span class="pill-tag is-public">★ Matches ${rec.wishlistHits} Wishlist</span>` : ''}
                </div>
                <p class="rec-pitch">${esc(rec.pitch)}</p>
            </div>

            <div class="rec-clears-box">
                <strong>Advances ${rec.touchedLists.length} active list${rec.touchedLists.length === 1 ? '' : 's'}:</strong>
                <div class="rec-chips">
                    ${rec.clearsNames.slice(0, 7).map(n => `<span class="mini-chip">${esc(n)}</span>`).join('')}
                    ${rec.clearsNames.length > 7 ? `<span class="mini-chip">+${rec.clearsNames.length - 7} more</span>` : ''}
                </div>
            </div>

            <div class="rec-actions">
                <button type="button" class="btn-outline is-sm" data-rec-wish="${esc(rec.id)}">★ Wishlist Trip</button>
                <button type="button" class="btn-solid is-sm" data-rec-stamp="${esc(rec.id)}">✓ Already Did This</button>
            </div>
        </article>
    `).join('');

    const recById = new Map(recs.map(r => [r.id, r]));

    dom.recommendationsGrid.querySelectorAll('[data-rec-wish]').forEach(btn => {
        btn.addEventListener('click', () => {
            const rec = recById.get(btn.dataset.recWish);
            if (!rec) return;
            rec.placeIds.forEach(pid => {
                if (!personalState.stamps[pid]) personalState.wishlist[pid] = true;
            });
            persistPersonal();
            showToast(`Added "${rec.title}" to Wishlist`, 'All unvisited stops from this trip are now starred.');
            renderAll();
        });
    });

    dom.recommendationsGrid.querySelectorAll('[data-rec-stamp]').forEach(btn => {
        btn.addEventListener('click', () => {
            const rec = recById.get(btn.dataset.recStamp);
            if (!rec) return;
            let totalUnlocked = 0;
            rec.placeIds.forEach(pid => {
                if (!personalState.stamps[pid]) {
                    const res = togglePlaceStamp(personalState, pid, trackedLists);
                    personalState = res.nextState;
                    totalUnlocked += res.unlockedIds.length;
                }
            });
            persistPersonal();
            showToast(`Trip Stamped: ${rec.title}`, `Unlocked ${totalUnlocked} milestones across your active lists!`);
            renderAll();
        });
    });
}

function renderDraftStops() {
    dom.draftStopCount.textContent = String(ui.draftStops.length);
    if (!ui.draftStops.length) {
        dom.draftStopsList.innerHTML = '<li class="muted-text small-copy">No stops added yet. Search the 855-place graph above or type any custom goal.</li>';
        return;
    }
    dom.draftStopsList.innerHTML = ui.draftStops.map((s, idx) => `
        <li class="draft-stop-item">
            <span>
                ${s.placeId ? '🔗 ' : '✏️ '}<strong>${esc(s.label)}</strong>
                <small class="muted-text">(${esc(s.region || 'Custom')})</small>
            </span>
            <button type="button" class="btn-ghost is-xs" data-remove-draft="${idx}" aria-label="Remove stop">✕</button>
        </li>
    `).join('');

    dom.draftStopsList.querySelectorAll('[data-remove-draft]').forEach(btn => {
        btn.addEventListener('click', () => {
            ui.draftStops.splice(Number(btn.dataset.removeDraft), 1);
            renderDraftStops();
        });
    });
}

function sortCommunityLists(lists) {
    const copy = [...lists];
    if (ui.communitySort === 'adopted') {
        copy.sort((a, b) => (b.adoptionsCount || 0) - (a.adoptionsCount || 0) || (b.upvotesCount || 0) - (a.upvotesCount || 0));
    } else if (ui.communitySort === 'upvoted') {
        copy.sort((a, b) => (b.upvotesCount || 0) - (a.upvotesCount || 0) || (b.adoptionsCount || 0) - (a.adoptionsCount || 0));
    } else if (ui.communitySort === 'newest') {
        copy.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    } else {
        // Trending: live D1 lists get natural ranking by upvotes*3 + adoptions*2
        copy.sort((a, b) => {
            const scoreA = (a.upvotesCount || 0) * 3 + (a.adoptionsCount || 0) * 2 + (a.storageSource === 'd1' ? 4 : 0);
            const scoreB = (b.upvotesCount || 0) * 3 + (b.adoptionsCount || 0) * 2 + (b.storageSource === 'd1' ? 4 : 0);
            return scoreB - scoreA;
        });
    }
    return copy;
}

function renderCommunityAndPrivate() {
    const q = ui.communitySearch.trim().toLowerCase();
    const filteredPub = getAllPublicLists().filter(l => {
        const theme = l.theme || l.category || 'Personal Goal';
        if (ui.communityCategory !== 'ALL' && theme !== ui.communityCategory) return false;
        if (q) {
            const hay = `${l.title} ${l.creator || ''} ${l.description || ''} ${theme}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    const sortedPub = sortCommunityLists(filteredPub);
    const adoptedSet = new Set(personalState.adoptedCommunityIds || []);
    const upvotedSet = new Set(personalState.upvotedCommunityIds || []);

    dom.communityListsGrid.innerHTML = sortedPub.map(list => {
        const prog = computeListProgress(list, personalState);
        const isAdopted = adoptedSet.has(list.id) || Boolean(list.isOwnedByUser);
        const isUpvoted = upvotedSet.has(list.id);
        const isD1 = list.storageSource === 'd1';
        const isLocalUser = list.storageSource === 'local' || (!isD1 && !list.isSeededCommunity);
        const canEditOrDelete = isLocalUser || (isD1 && (list.hasEditPin || list.isOwnedByUser));
        const themeLbl = list.theme || list.category || 'User-Created';
        const upvotesDisplay = Number(list.upvotesCount || 0) + (list.isSeededCommunity && isUpvoted ? 1 : 0);
        const adoptsDisplay = Number(list.adoptionsCount || 0) + (list.isSeededCommunity && isAdopted ? 1 : 0);

        return `
            <article class="deck-card">
                <div>
                    <div class="deck-card-head">
                        <div class="deck-badge-row">
                            <span class="pill-tag is-public">User-Created • ${esc(themeLbl)}</span>
                            ${isD1 ? '<span class="pill-tag is-cloud">☁ Live D1</span>' : ''}
                        </div>
                        <span class="muted-text small-copy">${esc(list.creator || '@traveler')}</span>
                    </div>
                    <h3>${esc(list.icon || '📌')} ${esc(list.title)}</h3>
                    <p>${esc(list.description || '')}</p>
                </div>
                <div>
                    <div class="deck-card-meta">
                        <span>${prog.total} stops</span>
                        <span>&bull;</span>
                        <span>${prog.done}/${prog.total} stamped (${prog.pct}%)</span>
                        <span>&bull;</span>
                        <span>👥 ${adoptsDisplay}</span>
                    </div>
                    <div class="deck-card-actions">
                        <button type="button" class="${isAdopted ? 'btn-outline' : 'btn-solid'} is-xs" data-adopt-pub="${esc(list.id)}">
                            ${isAdopted ? '✓ Tracking' : '+ Adopt'}
                        </button>
                        <button type="button" class="upvote-btn ${isUpvoted ? 'is-upvoted' : ''}" data-upvote-pub="${esc(list.id)}" title="${isUpvoted ? 'Remove upvote' : 'Upvote this bucket list'}">
                            ▲ ${upvotesDisplay}
                        </button>
                        <button type="button" class="btn-ghost is-xs" data-open-pub="${esc(list.id)}">Inspect</button>
                        <button type="button" class="btn-ghost is-xs" data-share-pub="${esc(list.id)}">Share</button>
                        ${canEditOrDelete ? `<button type="button" class="btn-ghost is-xs" data-edit-pub="${esc(list.id)}">Edit</button>` : ''}
                        ${canEditOrDelete ? `<button type="button" class="btn-danger-ghost is-xs" data-delete-pub="${esc(list.id)}">Delete</button>` : ''}
                        ${isD1 && !list.isOwnedByUser ? `<button type="button" class="flag-btn" data-report-pub="${esc(list.id)}" title="Report spam or inappropriate list">⚑</button>` : ''}
                    </div>
                </div>
            </article>
        `;
    }).join('') || '<div class="empty-state">No community lists match that filter yet — publish the first one on the left!</div>';

    const privLists = personalState.privateLists || [];
    dom.privateListsGrid.innerHTML = privLists.map(list => {
        const prog = computeListProgress(list, personalState);
        return `
            <article class="deck-card">
                <div>
                    <div class="deck-card-head">
                        <span class="pill-tag is-private">Private</span>
                        <span class="muted-text small-copy">${esc(list.theme || list.category || 'Personal')}</span>
                    </div>
                    <h3>${esc(list.icon || '📌')} ${esc(list.title)}</h3>
                    <p>${esc(list.description || '')}</p>
                </div>
                <div>
                    <div class="deck-card-meta">
                        <span>${prog.done}/${prog.total} stamped (${prog.pct}%)</span>
                    </div>
                    <div class="deck-card-actions">
                        <button type="button" class="btn-solid is-xs" data-open-priv="${esc(list.id)}">Open List</button>
                        <button type="button" class="btn-outline is-xs" data-share-priv="${esc(list.id)}">Share Link</button>
                        <button type="button" class="btn-danger-ghost is-xs" data-delete-priv="${esc(list.id)}">Delete</button>
                    </div>
                </div>
            </article>
        `;
    }).join('') || '<div class="empty-state">You have no Private lists yet. Use the form on the left to build a personal shortlist!</div>';

    const pubById = new Map(getAllPublicLists().map(l => [l.id, l]));

    dom.communityListsGrid.querySelectorAll('[data-adopt-pub]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.adoptPub;
            const list = pubById.get(id);
            const set = new Set(personalState.adoptedCommunityIds || []);
            const adding = !set.has(id);
            if (adding) set.add(id);
            else set.delete(id);
            personalState.adoptedCommunityIds = Array.from(set);
            persistPersonal();

            if (list && list.storageSource === 'd1') {
                const res = await storage.patchReaction(id, adding ? 'adopt' : 'unadopt');
                if (res.ok) {
                    userPublicLists = userPublicLists.map(l => l.id === id
                        ? { ...l, adoptionsCount: res.adoptionsCount, upvotesCount: res.upvotesCount }
                        : l);
                }
            }
            renderAll();
        });
    });

    dom.communityListsGrid.querySelectorAll('[data-upvote-pub]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.upvotePub;
            const list = pubById.get(id);
            const set = new Set(personalState.upvotedCommunityIds || []);
            const adding = !set.has(id);
            if (adding) set.add(id);
            else set.delete(id);
            personalState.upvotedCommunityIds = Array.from(set);
            persistPersonal();

            if (list && list.storageSource === 'd1') {
                const res = await storage.patchReaction(id, adding ? 'upvote' : 'unupvote');
                if (res.ok) {
                    userPublicLists = userPublicLists.map(l => l.id === id
                        ? { ...l, adoptionsCount: res.adoptionsCount, upvotesCount: res.upvotesCount }
                        : l);
                }
            }
            renderAll();
        });
    });

    dom.communityListsGrid.querySelectorAll('[data-open-pub]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.openPub;
            if (!personalState.adoptedCommunityIds.includes(id)) {
                personalState.adoptedCommunityIds.push(id);
                persistPersonal();
            }
            ui.sidebarMode = 'tracked';
            ui.activeTheme = 'ALL';
            ui.selectedListId = id;
            setActiveTab('lists');
            renderAll();
        });
    });

    dom.communityListsGrid.querySelectorAll('[data-share-pub]').forEach(btn => {
        btn.addEventListener('click', () => {
            const list = pubById.get(btn.dataset.sharePub);
            if (list) copyShareLinkForList(list);
        });
    });

    dom.communityListsGrid.querySelectorAll('[data-edit-pub]').forEach(btn => {
        btn.addEventListener('click', () => {
            const list = pubById.get(btn.dataset.editPub);
            if (list) startEditingPublicList(list);
        });
    });

    dom.communityListsGrid.querySelectorAll('[data-delete-pub]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.deletePub;
            const list = pubById.get(id);
            if (!list) return;

            let pin = '';
            if (list.storageSource === 'd1') {
                pin = window.prompt(`Enter the 4-digit Author Edit PIN for "${list.title}" to delete it globally:`) || '';
                if (!pin.trim()) return;
            } else {
                if (!window.confirm(`Remove "${list.title}" from your local Community Hub?`)) return;
            }

            try {
                await storage.deletePublicList(id, pin.trim());
                userPublicLists = userPublicLists.filter(l => l.id !== id);
                personalState.adoptedCommunityIds = (personalState.adoptedCommunityIds || []).filter(x => x !== id);
                personalState.ownedPublicIds = (personalState.ownedPublicIds || []).filter(x => x !== id);
                persistPersonal();
                showToast('Public List Deleted', `"${list.title}" was removed cleanly.`);
                renderAll();
            } catch (err) {
                showToast('Could Not Delete List', err.message || 'Check your 4-digit Author Edit PIN.');
            }
        });
    });

    dom.communityListsGrid.querySelectorAll('[data-report-pub]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.reportPub;
            const list = pubById.get(id);
            if (!list) return;
            const reason = window.prompt(`Report "${list.title}" for spam or inappropriate content? Enter a short reason:`, 'Spam or inappropriate');
            if (reason === null) return;
            try {
                const res = await storage.reportPublicList(id, reason.trim() || 'Spam or inappropriate');
                if (res.hidden) {
                    userPublicLists = userPublicLists.filter(l => l.id !== id);
                }
                showToast('Community Moderation', res.message || 'Report submitted.');
                renderAll();
            } catch (err) {
                showToast('Report Failed', err.message || 'Could not submit report.');
            }
        });
    });

    // Private lists actions
    dom.privateListsGrid.querySelectorAll('[data-open-priv]').forEach(btn => {
        btn.addEventListener('click', () => {
            ui.sidebarMode = 'tracked';
            ui.activeTheme = 'ALL';
            ui.selectedListId = btn.dataset.openPriv;
            setActiveTab('lists');
            renderAll();
        });
    });

    dom.privateListsGrid.querySelectorAll('[data-share-priv]').forEach(btn => {
        btn.addEventListener('click', () => {
            const list = privLists.find(l => l.id === btn.dataset.sharePriv);
            if (list) copyShareLinkForList(list);
        });
    });

    dom.privateListsGrid.querySelectorAll('[data-delete-priv]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.deletePriv;
            if (!window.confirm('Delete this Private list from your browser?')) return;
            personalState.privateLists = privLists.filter(l => l.id !== id);
            persistPersonal();
            renderAll();
        });
    });
}

function renderPassport(trackedLists) {
    const snap = computePassportSnapshot(personalState, trackedLists);
    dom.passportArchetypeTitle.textContent = snap.archetype.title;
    dom.passportArchetypeSub.textContent = snap.archetype.subtitle;
    dom.passportSealCount.textContent = String(snap.totalStamps);

    dom.passportStatsGrid.innerHTML = `
        <div class="passport-stat-box"><span>Countries</span><strong>${snap.countries}</strong> <small>/ 195</small></div>
        <div class="passport-stat-box"><span>Continents</span><strong>${snap.continents}</strong> <small>/ 7</small></div>
        <div class="passport-stat-box"><span>US States</span><strong>${snap.usStates}</strong> <small>/ 50</small></div>
        <div class="passport-stat-box"><span>US National Parks</span><strong>${snap.usParks}</strong> <small>/ 63</small></div>
        <div class="passport-stat-box"><span>Sports Venues</span><strong>${snap.sportsVenues}</strong> <small>stamped</small></div>
        <div class="passport-stat-box"><span>Top Museums</span><strong>${snap.museums}</strong> <small>/ 15</small></div>
        <div class="passport-stat-box"><span>Top Ski Resorts</span><strong>${snap.skiResorts}</strong> <small>/ 15</small></div>
        <div class="passport-stat-box"><span>World Wonders</span><strong>${snap.totalWonders}</strong> <small>/ 21</small></div>
    `;

    dom.passportBadgesRow.innerHTML = snap.badges.length
        ? snap.badges.map(b => `<span class="passport-badge">${esc(b.icon)} ${esc(b.label)}</span>`).join('')
        : '<span class="muted-text small-copy">Stamp your first destination to earn your opening passport seal.</span>';

    dom.passportCompletedLists.innerHTML = snap.completedLists.length
        ? snap.completedLists.map(l => `<span class="passport-badge">🏆 ${esc(l.icon || '')} ${esc(l.title)}</span>`).join('')
        : '<span class="muted-text small-copy">No 100% completed lists yet — try finishing the 5 US Territories, 6 Euro Microstates, or South America (12)!</span>';
}

function renderAll() {
    const publicLists = getAllPublicLists();
    const allCurated = getAllCuratedDecorated(personalState);
    const trackedLists = getAllTrackedLists(personalState, publicLists);
    const allInspectable = getAllInspectableLists(personalState, publicLists);

    renderSummaryRibbon(trackedLists);
    renderWorldAtlas();
    renderThemeBar(trackedLists, allCurated);
    renderListsSidebar(trackedLists, allCurated);
    renderListInspector(trackedLists, allInspectable);
    renderRecommendations(trackedLists);
    renderDraftStops();
    renderCommunityAndPrivate();
    renderPassport(trackedLists);
    updateStorageBadge();
    syncBuilderVisibilityUi();
}

// ============================================================================
// Event Wiring
// ============================================================================
function openNoteModal(placeId, placeLabel) {
    ui.editingNotePlaceId = placeId;
    const existing = personalState.stamps?.[placeId] || {};
    dom.noteModalTitle.textContent = placeLabel || PLACE_BY_ID.get(placeId)?.name || 'Trip Memory';
    dom.noteModalSubtitle.textContent = 'Save the year you went and a quick memory or tip. Stored privately in your browser.';
    dom.noteYearInput.value = existing.year || '';
    dom.noteTextInput.value = existing.note || '';
    dom.noteModal.hidden = false;
    dom.noteYearInput.focus();
}

function closeNoteModal() {
    dom.noteModal.hidden = true;
    ui.editingNotePlaceId = null;
}

dom.noteModalForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!ui.editingNotePlaceId) return;
    personalState = updateStampMetadata(personalState, ui.editingNotePlaceId, {
        year: dom.noteYearInput.value,
        note: dom.noteTextInput.value
    });
    persistPersonal();
    closeNoteModal();
    showToast('Memory Saved', 'Your trip year and note are attached to this stamp.');
    renderAll();
});
dom.closeNoteModalBtn.addEventListener('click', closeNoteModal);
dom.cancelNoteModalBtn.addEventListener('click', closeNoteModal);

function openStorageModal() {
    const hs = storage.healthStatus;
    dom.storageModalBody.innerHTML = `
        <p><strong>Active Adapter:</strong> <code>${esc(hs.label)}</code></p>
        <p>${esc(hs.detail)}</p>
        <p><strong>Free Stage 2 D1 Capabilities:</strong> Global Community Hub, Trending/Adopted/Upvoted/Newest sorting, salted SHA-256 4-digit Author Edit PINs, short <code>?list=sb_...</code> share URLs, zero-PII hashed-IP rate limiting, and community flag auto-moderation—all at $0/month on Cloudflare D1.</p>
        <p><strong>Privacy Boundary:</strong> Your personal stamps, trip memories, wishlist, and <em>Private</em> bucket lists are strictly local in your browser (<code>stampbook_personal_v1</code>) — zero login, zero PII.</p>
    `;
    dom.storageModal.hidden = false;
}
dom.storageBadgeBtn.addEventListener('click', openStorageModal);
dom.closeStorageModalBtn.addEventListener('click', () => { dom.storageModal.hidden = true; });
dom.doneStorageModalBtn.addEventListener('click', () => { dom.storageModal.hidden = true; });
dom.recheckD1Btn.addEventListener('click', async () => {
    await storage.checkHealth();
    userPublicLists = await storage.listPublicUserLists({ sort: ui.communitySort });
    updateStorageBadge();
    openStorageModal();
    renderAll();
});

dom.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
});

dom.autoRippleToggle.addEventListener('change', () => {
    personalState.settings.autoRipple = dom.autoRippleToggle.checked;
    persistPersonal();
    showToast(
        personalState.settings.autoRipple ? 'Cross-List Ripple ON' : 'Cross-List Ripple OFF',
        personalState.settings.autoRipple
            ? 'Stamping a stadium, museum, ski resort, or park automatically unlocks its parent state, country, and continent.'
            : 'Checkmarks now toggle only the individual item clicked.'
    );
});

function loadSampleProfile() {
    personalState = buildSampleExplorerState();
    persistPersonal();
    showToast('Sample Explorer Loaded!', 'Loaded realistic stamps across Geography, Sports (MLB/NFL/NBA/Soccer), Museums, Ski Resorts & Parks.');
    renderAll();
}
dom.loadSampleBtn.addEventListener('click', loadSampleProfile);
dom.passportSampleBtn.addEventListener('click', loadSampleProfile);

dom.clearRegionBtn.addEventListener('click', () => {
    ui.activeRegion = 'ALL';
    renderAll();
});

dom.modeTrackedBtn.addEventListener('click', () => {
    ui.sidebarMode = 'tracked';
    renderAll();
});

dom.modeCatalogBtn.addEventListener('click', () => {
    ui.sidebarMode = 'catalog';
    renderAll();
});

dom.listTitleSearchInput.addEventListener('input', () => {
    ui.listTitleSearch = dom.listTitleSearchInput.value;
    if (ui.listTitleSearch.trim().length >= 2 && ui.sidebarMode === 'tracked') {
        ui.sidebarMode = 'catalog';
    }
    renderAll();
});

dom.trackThemeBatchBtn.addEventListener('click', () => {
    if (ui.activeTheme === 'ALL' || ui.activeTheme === 'Custom') return;
    const set = new Set(personalState.activeListIds || []);
    let added = 0;
    CURATED_LISTS.filter(l => l.theme === ui.activeTheme).forEach(l => {
        if (!set.has(l.id)) {
            set.add(l.id);
            added += 1;
        }
    });
    personalState.activeListIds = Array.from(set);
    persistPersonal();
    showToast(`Tracked All ${ui.activeTheme} Lists`, `Added ${added} new ${ui.activeTheme} bucket list${added === 1 ? '' : 's'} to your active tracker.`);
    renderAll();
});

dom.jumpCreateListBtn.addEventListener('click', () => {
    setActiveTab('community');
    dom.customTitleInput.focus();
});

dom.placeSearchInput.addEventListener('input', () => {
    ui.placeSearch = dom.placeSearchInput.value;
    renderAll();
});

dom.statusFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        ui.statusFilter = btn.dataset.statusFilter;
        dom.statusFilterBtns.forEach(b => b.classList.toggle('is-active', b === btn));
        renderAll();
    });
});

dom.quickWinOnlyToggle.addEventListener('change', () => {
    ui.quickWinOnly = dom.quickWinOnlyToggle.checked;
    renderAll();
});
dom.nextRegionSelect.addEventListener('change', () => {
    ui.nextRegion = dom.nextRegionSelect.value;
    renderAll();
});

dom.customListForm.querySelectorAll('input[name="listVisibility"]').forEach(radio => {
    radio.addEventListener('change', syncBuilderVisibilityUi);
});
dom.cancelEditListBtn.addEventListener('click', exitEditMode);

dom.canonicalPickerInput.addEventListener('input', () => {
    const q = dom.canonicalPickerInput.value.trim().toLowerCase();
    if (q.length < 2) {
        dom.canonicalPickerResults.hidden = true;
        dom.canonicalPickerResults.innerHTML = '';
        return;
    }
    const existingIds = new Set(ui.draftStops.map(s => s.placeId).filter(Boolean));
    const matches = PLACES
        .filter(p => !existingIds.has(p.id) && (`${p.name} ${p.region} ${p.subregion || ''} ${p.note || ''}`.toLowerCase().includes(q)))
        .slice(0, 14);

    if (!matches.length) {
        dom.canonicalPickerResults.hidden = false;
        dom.canonicalPickerResults.innerHTML = '<div class="muted-text small-copy" style="padding:0.4rem;">No canonical match — use the custom stop field below!</div>';
        return;
    }

    dom.canonicalPickerResults.hidden = false;
    dom.canonicalPickerResults.innerHTML = matches.map(p => `
        <button type="button" class="picker-result-btn" data-pick-place="${esc(p.id)}">
            <span><strong>${esc(p.name)}</strong> <small class="muted-text">(${esc(p.subregion || p.region)})</small></span>
            <span class="pill-tag is-curated">+ Add</span>
        </button>
    `).join('');

    dom.canonicalPickerResults.querySelectorAll('[data-pick-place]').forEach(btn => {
        btn.addEventListener('click', () => {
            const p = PLACE_BY_ID.get(btn.dataset.pickPlace);
            if (!p) return;
            ui.draftStops.push({ id: p.id, placeId: p.id, label: p.name, region: p.region });
            dom.canonicalPickerInput.value = '';
            dom.canonicalPickerResults.hidden = true;
            renderDraftStops();
        });
    });
});

function addFreeTextStop() {
    const label = dom.freeTextStopInput.value.trim();
    if (!label) return;
    const region = dom.freeTextRegionSelect.value || 'Custom';
    const customId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    ui.draftStops.push({ id: customId, placeId: null, label, region });
    dom.freeTextStopInput.value = '';
    renderDraftStops();
}
dom.addFreeTextStopBtn.addEventListener('click', addFreeTextStop);
dom.freeTextStopInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addFreeTextStop();
    }
});
dom.clearDraftStopsBtn.addEventListener('click', () => {
    ui.draftStops = [];
    renderDraftStops();
});

dom.customListForm.addEventListener('submit', async e => {
    e.preventDefault();
    const title = dom.customTitleInput.value.trim();
    if (title.length < 3) {
        setFormStatus('Title must be at least 3 characters.', true);
        return;
    }
    if (!ui.draftStops.length) {
        setFormStatus('Add at least 1 stop before saving.', true);
        return;
    }

    const vis = dom.customListForm.querySelector('input[name="listVisibility"]:checked')?.value || 'private';
    const rawCreator = dom.customCreatorInput.value.trim();
    const creator = vis === 'public'
        ? (rawCreator ? (rawCreator.startsWith('@') ? rawCreator : `@${rawCreator}`) : '@traveler')
        : 'You';
    const themeVal = dom.customCategorySelect.value;
    const editPin = dom.customEditPinInput.value.trim();

    if (vis === 'public' && editPin && !/^\d{4}$/.test(editPin)) {
        setFormStatus('Author Edit PIN must be exactly 4 digits (or left blank).', true);
        return;
    }

    // Handle Edit Mode for an existing Public list
    if (ui.editingPublicListId) {
        const targetId = ui.editingPublicListId;
        const updates = {
            title,
            theme: themeVal,
            category: themeVal,
            icon: dom.customIconSelect.value,
            creator,
            description: dom.customDescInput.value.trim() || 'Custom travel bucket list.',
            items: [...ui.draftStops]
        };
        try {
            const res = await storage.updatePublicList(targetId, updates, editPin);
            const updated = res.list;
            if (updated) {
                userPublicLists = userPublicLists.map(l => l.id === targetId ? updated : l);
            }
            exitEditMode();
            showToast('Public List Updated!', `"${title}" changes are now live.`);
            renderAll();
        } catch (err) {
            setFormStatus(err.message || 'Could not update list. Check your 4-digit Edit PIN.', true);
        }
        return;
    }

    const newList = {
        id: `${vis === 'public' ? 'userpub' : 'priv'}-${Date.now()}`,
        title,
        theme: themeVal,
        category: themeVal,
        icon: dom.customIconSelect.value,
        creator,
        visibility: vis,
        editPin: vis === 'public' ? editPin : '',
        isOwnedByUser: true,
        createdAt: new Date().toISOString().slice(0, 10),
        description: dom.customDescInput.value.trim() || 'Custom travel bucket list.',
        items: [...ui.draftStops]
    };

    if (vis === 'public') {
        try {
            dom.saveCustomListBtn.disabled = true;
            const saved = await storage.publishPublicList(newList);
            const published = saved.list || newList;
            userPublicLists = [published, ...userPublicLists.filter(l => l.id !== published.id)];
            if (!personalState.adoptedCommunityIds.includes(published.id)) {
                personalState.adoptedCommunityIds.push(published.id);
            }
            if (!personalState.ownedPublicIds.includes(published.id)) {
                personalState.ownedPublicIds.push(published.id);
            }
            persistPersonal();
            showToast(
                saved.mode === 'd1' ? 'Published Globally to Cloudflare D1!' : 'Published to Local Community Hub!',
                `"${published.title}" is live${editPin ? ' (protected by your 4-digit Author Edit PIN)' : ''}.`
            );
            ui.selectedListId = published.id;
        } catch (err) {
            setFormStatus(err.message || 'Could not publish list.', true);
            dom.saveCustomListBtn.disabled = false;
            return;
        } finally {
            dom.saveCustomListBtn.disabled = false;
        }
    } else {
        delete newList.editPin;
        personalState.privateLists = [newList, ...(personalState.privateLists || [])];
        persistPersonal();
        showToast('Private Bucket List Saved', `"${newList.title}" is now in your tracker (stored only on this device).`);
        ui.selectedListId = newList.id;
    }

    ui.draftStops = [];
    dom.customListForm.reset();
    setFormStatus('Saved ✓', false);
    setTimeout(() => setFormStatus(''), 2800);
    syncBuilderVisibilityUi();
    renderAll();
});

// Community Hub toolbar controls
dom.communitySearchInput.addEventListener('input', () => {
    ui.communitySearch = dom.communitySearchInput.value;
    renderCommunityAndPrivate();
});
dom.communityCategoryFilter.addEventListener('change', () => {
    ui.communityCategory = dom.communityCategoryFilter.value;
    renderCommunityAndPrivate();
});
dom.communitySortSelect.addEventListener('change', async () => {
    ui.communitySort = dom.communitySortSelect.value;
    if (storage.isCloudActive()) {
        userPublicLists = await storage.listPublicUserLists({ sort: ui.communitySort });
    }
    renderCommunityAndPrivate();
});
dom.refreshCommunityBtn.addEventListener('click', async () => {
    dom.refreshCommunityBtn.textContent = 'Refreshing…';
    userPublicLists = await storage.listPublicUserLists({ sort: ui.communitySort });
    dom.refreshCommunityBtn.textContent = '↻ Refresh';
    showToast('Community Hub Refreshed', `Loaded ${userPublicLists.length} traveler-created list${userPublicLists.length === 1 ? '' : 's'}.`);
    renderAll();
});

// Passport Export / Import / Print / Reset
dom.copyPassportSummaryBtn.addEventListener('click', async () => {
    const tracked = getAllTrackedLists(personalState, getAllPublicLists());
    const snap = computePassportSnapshot(personalState, tracked);
    const lines = [
        `STAMPBOOK PASSPORT SNAPSHOT — ${snap.archetype.title}`,
        `• Countries: ${snap.countries}/195 | Continents: ${snap.continents}/7`,
        `• US States: ${snap.usStates}/50 | US National Parks: ${snap.usParks}/63`,
        `• World Wonders: ${snap.totalWonders}/21 | Top Museums: ${snap.museums}/15`,
        `• Sports Venues: ${snap.sportsVenues} | Top Ski Resorts: ${snap.skiResorts}/15`,
        `Track all 50 lists at https://cgibsonlab.com/projects/stampbook/`
    ].join('\n');
    try {
        await navigator.clipboard.writeText(lines);
        dom.backupFeedback.textContent = 'Passport summary copied to clipboard ✓';
    } catch {
        window.prompt('Copy your Passport summary:', lines);
    }
});

dom.printPassportBtn.addEventListener('click', () => window.print());

dom.exportJsonBtn.addEventListener('click', () => {
    const payload = {
        exportedAt: new Date().toISOString(),
        app: 'stampbook-stage2',
        personalState,
        userPublicLists: userPublicLists.filter(l => l.storageSource !== 'd1')
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `stampbook-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    dom.backupFeedback.textContent = 'Downloaded JSON backup ✓';
});

dom.importJsonInput.addEventListener('change', async () => {
    const file = dom.importJsonInput.files?.[0];
    if (!file) return;
    try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || !parsed.personalState) throw new Error('Not a valid Stampbook backup file.');
        personalState = parsed.personalState;
        persistPersonal();
        dom.backupFeedback.textContent = 'Backup imported successfully ✓';
        showToast('Stampbook Restored', 'Your stamps, memories, and private lists have been imported.');
        renderAll();
    } catch (err) {
        dom.backupFeedback.textContent = err.message || 'Could not import JSON file.';
    }
    dom.importJsonInput.value = '';
});

dom.resetAllDataBtn.addEventListener('click', () => {
    if (!window.confirm('Clear all personal stamps, memories, wishlist items, and Private lists in this browser?')) return;
    window.localStorage.removeItem('stampbook_personal_v1');
    personalState = storage.loadPersonalState();
    dom.backupFeedback.textContent = 'Cleared all local stamps ✓';
    renderAll();
});

// Shared Link Handling: supports BOTH short D1 (?list=sb_...) AND zero-server hash (#list=...)
async function checkIncomingSharedLink() {
    // 1. Zero-server URL hash (#list=...)
    const hashDecoded = decodeListFromHash(window.location.hash, PLACE_BY_ID);
    if (hashDecoded) {
        pendingSharedList = hashDecoded;
        dom.sharedBannerTitle.textContent = `${hashDecoded.icon} ${hashDecoded.title}`;
        dom.sharedBannerMeta.textContent = `${hashDecoded.items.length} stops · shared by ${hashDecoded.creator}`;
        dom.sharedListBanner.hidden = false;
        return;
    }

    // 2. Short Cloudflare D1 community link (?list=sb_...)
    const sharedD1Id = (urlParams.get('list') || '').trim();
    if (sharedD1Id && storage.isCloudActive()) {
        const remote = await storage.getPublicListById(sharedD1Id);
        if (remote) {
            if (!userPublicLists.some(l => l.id === remote.id)) {
                userPublicLists = [remote, ...userPublicLists];
            }
            pendingSharedList = remote;
            dom.sharedBannerTitle.textContent = `${remote.icon} ${remote.title}`;
            dom.sharedBannerMeta.textContent = `${remote.items.length} stops · published by ${remote.creator} (Live D1)`;
            dom.importSharedPublicBtn.textContent = '+ Adopt & Open List';
            dom.sharedListBanner.hidden = false;
        }
    }
}

dom.importSharedPrivateBtn.addEventListener('click', () => {
    if (!pendingSharedList) return;
    const privCopy = {
        ...pendingSharedList,
        visibility: 'private',
        storageSource: 'local',
        id: `priv-shared-${Date.now()}`
    };
    personalState.privateLists = [privCopy, ...(personalState.privateLists || [])];
    persistPersonal();
    ui.selectedListId = privCopy.id;
    dom.sharedListBanner.hidden = true;
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('list');
    cleanUrl.hash = '';
    window.history.replaceState({}, '', cleanUrl.toString());
    showToast('Shared List Saved Privately!', `"${privCopy.title}" is ready in your tracker.`);
    renderAll();
});

dom.importSharedPublicBtn.addEventListener('click', async () => {
    if (!pendingSharedList) return;
    if (pendingSharedList.storageSource === 'd1') {
        if (!personalState.adoptedCommunityIds.includes(pendingSharedList.id)) {
            personalState.adoptedCommunityIds.push(pendingSharedList.id);
            persistPersonal();
            await storage.patchReaction(pendingSharedList.id, 'adopt');
        }
        ui.selectedListId = pendingSharedList.id;
    } else {
        const pubCopy = {
            ...pendingSharedList,
            visibility: 'public',
            isOwnedByUser: true,
            id: `pub-shared-${Date.now()}`
        };
        const saved = await storage.publishPublicList(pubCopy);
        const liveList = saved.list || pubCopy;
        userPublicLists = [liveList, ...userPublicLists.filter(l => l.id !== liveList.id)];
        personalState.adoptedCommunityIds.push(liveList.id);
        persistPersonal();
        ui.selectedListId = liveList.id;
    }
    dom.sharedListBanner.hidden = true;
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('list');
    cleanUrl.hash = '';
    window.history.replaceState({}, '', cleanUrl.toString());
    showToast('Adopted Into Your Tracker!', `"${pendingSharedList.title}" is now open in your lists.`);
    renderAll();
});

dom.dismissSharedBtn.addEventListener('click', () => {
    dom.sharedListBanner.hidden = true;
    pendingSharedList = null;
});

async function boot() {
    // Immediate fast paint with local data
    userPublicLists = await storage.listPublicUserLists();
    renderAll();

    // Live Stage 2 Cloudflare D1 probe on load
    const hs = await storage.checkHealth();
    updateStorageBadge();
    if (hs.mode === 'd1') {
        userPublicLists = await storage.listPublicUserLists({ sort: ui.communitySort });
    }
    await checkIncomingSharedLink();
    renderAll();
}

boot();
