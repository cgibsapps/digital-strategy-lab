import { WINGS, MODULES, getModuleById, getModulesForWing } from '../data/curriculum.js';
import { fmtExactMoney, escapeHtml } from './utils/financeMath.js';
import { decorateJargon, initTooltipController } from './utils/tooltips.js';
import { mountCashVsInvesting, mountDebtGravity, mountPanicSimulator } from './modules/wing1Personal.js';
import { mountStockMarket, mountWallStreetZoo, mountBondsOptionsLeverage } from './modules/wing2Markets.js';
import { mountThreeStatements, mountValuationEngine, mountCapitalStructure } from './modules/wing3Corporate.js';
import { mountTaxEngine, mountCentralBank, mountGlobalMoneyWeb } from './modules/wing4Macro.js';

const STORAGE_KEY = 'hmm_masterclass_state_v1';

const MODULE_MOUNTERS = {
    'cash-vs-investing': mountCashVsInvesting,
    'debt-and-leverage': mountDebtGravity,
    'risk-and-psychology': mountPanicSimulator,
    'how-stocks-work': mountStockMarket,
    'hedge-funds-and-funds': mountWallStreetZoo,
    'bonds-options-leverage': mountBondsOptionsLeverage,
    'three-statements': mountThreeStatements,
    'valuation-engine': mountValuationEngine,
    'capital-structure': mountCapitalStructure,
    'taxes-and-social-contract': mountTaxEngine,
    'central-banks-and-fed': mountCentralBank,
    'international-finance': mountGlobalMoneyWeb
};

const DEPTH_META = {
    everyday: {
        badge: 'EVERYDAY LENS',
        copy: 'Plain-English analogies, real dollar outcomes, and zero unexplained acronyms. Hover or tap any dotted word to decode it.'
    },
    mechanics: {
        badge: 'UNDER THE HOOD LENS',
        copy: 'Real financial mechanics, Grade-9 math breakdowns, edge cases, and historical stress-test presets.'
    },
    boardroom: {
        badge: 'BOARDROOM LENS',
        copy: 'Executive financial ratios (WACC, FCF, ROIC, Duration, Tax Incidence), sensitivity tables, and decision-maker stress-test questions.'
    }
};

const DEFAULT_STATE = {
    activeModuleId: 'cash-vs-investing',
    depth: 'everyday',
    profile: {
        income: 75000,
        cash: 10000,
        monthly: 500,
        horizon: 20
    },
    masteredIds: [],
    answeredChecks: {}, // { moduleId: selectedIdx }
    tourSeen: false
};

function loadState() {
    let parsed = {};
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) parsed = JSON.parse(raw);
    } catch { /* ignore */ }

    const merged = {
        ...DEFAULT_STATE,
        ...parsed,
        profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
        masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
        answeredChecks: parsed.answeredChecks && typeof parsed.answeredChecks === 'object' ? parsed.answeredChecks : {}
    };

    // URL deep-link overrides (?module=slug or ?wing=2)
    try {
        const params = new URLSearchParams(window.location.search);
        const mParam = params.get('module');
        const wParam = params.get('wing');
        const dParam = params.get('lens') || params.get('depth');

        if (mParam && MODULE_MOUNTERS[mParam]) {
            merged.activeModuleId = mParam;
        } else if (wParam) {
            const wMods = getModulesForWing(Number(wParam));
            if (wMods.length) merged.activeModuleId = wMods[0].id;
        }
        if (dParam && DEPTH_META[dParam]) {
            merged.depth = dParam;
        }
    } catch { /* ignore */ }

    return merged;
}

const appState = loadState();
let activeScenarioHandler = null;
let toastTimer = null;

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch { /* ignore */ }
}

function showToast(msg) {
    const el = document.getElementById('ftmToast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { el.hidden = true; }, 2600);
}

function syncUrl() {
    try {
        const mod = getModuleById(appState.activeModuleId);
        const url = new URL(window.location.href);
        url.searchParams.set('wing', String(mod.wing));
        url.searchParams.set('module', mod.id);
        url.searchParams.set('lens', appState.depth);
        window.history.replaceState({}, '', url.toString());
    } catch { /* ignore */ }
}

function updateProfileUi() {
    const p = appState.profile;
    const sum = document.getElementById('profileSummaryText');
    if (sum) {
        sum.textContent = `${fmtExactMoney(p.income)} Income · ${fmtExactMoney(p.cash)} Starting Cash · ${fmtExactMoney(p.monthly)}/mo Saved · ${p.horizon}-Yr Horizon`;
    }
    const iInc = document.getElementById('profIncome');
    const iCash = document.getElementById('profCash');
    const iMo = document.getElementById('profMonthly');
    const iHor = document.getElementById('profHorizon');
    if (iInc) iInc.value = p.income;
    if (iCash) iCash.value = p.cash;
    if (iMo) iMo.value = p.monthly;
    if (iHor) iHor.value = p.horizon;
}

function updateDepthUi() {
    document.body.dataset.depth = appState.depth;
    document.querySelectorAll('.ftm-depth-btn').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.depth === appState.depth);
    });
    const meta = DEPTH_META[appState.depth] || DEPTH_META.everyday;
    const badge = document.getElementById('depthBannerBadge');
    const copy = document.getElementById('depthBannerCopy');
    if (badge) badge.textContent = meta.badge;
    if (copy) copy.textContent = meta.copy;
}

function updateMasteryBadge() {
    const el = document.getElementById('masteryCountText');
    if (el) el.textContent = `${appState.masteredIds.length} / ${MODULES.length} Mastered`;
}

function renderNav() {
    const activeMod = getModuleById(appState.activeModuleId);
    document.body.dataset.wing = String(activeMod.wing);

    const wingRow = document.getElementById('wingTabsRow');
    if (wingRow) {
        wingRow.innerHTML = WINGS.map(w => {
            const wMods = getModulesForWing(w.id);
            const done = wMods.filter(m => appState.masteredIds.includes(m.id)).length;
            const active = w.id === activeMod.wing;
            return `
                <button type="button" class="ftm-wing-tab ${active ? 'is-active' : ''}" role="tab" aria-selected="${active}" data-wing-select="${w.id}">
                    <span class="ftm-wing-num"><span>${w.code}</span><span>${done}/${wMods.length}</span></span>
                    <span class="ftm-wing-title">${escapeHtml(w.title)}</span>
                    <span class="ftm-wing-sub">${escapeHtml(w.subtitle)}</span>
                </button>
            `;
        }).join('');

        wingRow.querySelectorAll('[data-wing-select]').forEach(btn => {
            btn.addEventListener('click', () => {
                const wId = Number(btn.dataset.wingSelect);
                const wMods = getModulesForWing(wId);
                if (wMods.length) {
                    appState.activeModuleId = wMods[0].id;
                    saveState();
                    renderAll();
                }
            });
        });
    }

    const modRow = document.getElementById('moduleTabsRow');
    if (modRow) {
        const wingMods = getModulesForWing(activeMod.wing);
        modRow.innerHTML = wingMods.map(m => {
            const active = m.id === activeMod.id;
            const done = appState.masteredIds.includes(m.id);
            return `
                <button type="button" class="ftm-module-tab ${active ? 'is-active' : ''}" role="tab" aria-selected="${active}" data-mod-select="${m.id}">
                    <span class="ftm-mod-idx">${m.num}</span>
                    <span class="ftm-mod-meta">
                        <span class="ftm-mod-name">${escapeHtml(m.title)}</span>
                        <span class="ftm-mod-kicker">${escapeHtml(m.kicker)}</span>
                    </span>
                    ${done ? '<span class="ftm-mod-check" title="Mastered">&#10003;</span>' : ''}
                </button>
            `;
        }).join('');

        modRow.querySelectorAll('[data-mod-select]').forEach(btn => {
            btn.addEventListener('click', () => {
                appState.activeModuleId = btn.dataset.modSelect;
                saveState();
                renderAll();
            });
        });
    }

    // Bottom Next/Prev controls
    const idx = MODULES.findIndex(m => m.id === activeMod.id);
    const prevBtn = document.getElementById('prevModuleBtn');
    const nextBtn = document.getElementById('nextModuleBtn');
    const posText = document.getElementById('footerPositionText');

    if (posText) posText.textContent = `Wing ${activeMod.wing} · Module ${activeMod.num} of ${MODULES.length} — ${activeMod.title}`;
    if (prevBtn) {
        prevBtn.disabled = idx <= 0;
        prevBtn.textContent = idx > 0 ? `← ${MODULES[idx - 1].num} ${MODULES[idx - 1].title}` : '← Start of Course';
    }
    if (nextBtn) {
        nextBtn.disabled = idx >= MODULES.length - 1;
        nextBtn.textContent = idx < MODULES.length - 1 ? `Next: ${MODULES[idx + 1].num} ${MODULES[idx + 1].title} →` : 'Course Complete ✓';
    }
}

function renderActiveModule() {
    const mod = getModuleById(appState.activeModuleId);
    const wing = WINGS.find(w => w.id === mod.wing) || WINGS[0];
    const lens = mod.lenses[appState.depth] || mod.lenses.everyday;
    const isMastered = appState.masteredIds.includes(mod.id);
    const answeredIdx = appState.answeredChecks[mod.id];
    const stage = document.getElementById('moduleStage');
    if (!stage) return;

    const boardroomBlock = appState.depth === 'boardroom' ? `
        <section class="ftm-boardroom-card" aria-label="Boardroom stress-test questions">
            <p class="ftm-eyebrow">BOARDROOM PERSPECTIVE &bull; EXECUTIVE DECISION QUESTIONS</p>
            <h3>How Senior Financial Decision-Makers Pressure-Test This</h3>
            <ul>
                ${mod.boardroomQuestions.map(q => `<li>${escapeHtml(q)}</li>`).join('')}
            </ul>
        </section>
    ` : '';

    stage.innerHTML = `
        <header class="ftm-module-header">
            <div class="ftm-module-header-top">
                <div>
                    <p class="ftm-eyebrow">${wing.code}: ${escapeHtml(wing.title)} &bull; MODULE ${mod.num} OF 12</p>
                    <h2 class="ftm-module-title">${escapeHtml(mod.title)}</h2>
                </div>
                <button type="button" id="toggleMasteredBtn" class="ftm-btn ${isMastered ? 'is-primary' : 'is-ghost'} is-sm">
                    ${isMastered ? '&#10003; Module Mastered' : 'Mark Complete'}
                </button>
            </div>
            <p class="ftm-module-lead">${escapeHtml(mod.lead)}</p>

            <div class="ftm-lens-callout">
                <strong>${escapeHtml(lens.headline)}</strong>
                <div style="margin-top:0.25rem;">${escapeHtml(lens.body)}</div>
                <div class="ftm-formula-pill">${escapeHtml(lens.formula)}</div>
            </div>
        </header>

        <!-- LIVE INTERACTIVE SIMULATOR MOUNT POINT -->
        <section id="simMountRoot" aria-label="Interactive financial simulator"></section>

        ${boardroomBlock}

        <!-- INTEGRATED WATCH -> TEST -> DEBRIEF + INSTINCT CHECK -->
        <section class="ftm-lesson-grid">
            <div class="ftm-watch-card">
                <p class="ftm-eyebrow">WATCH &rarr; TEST &rarr; DEBRIEF</p>
                <h3 style="margin:0;font-family:var(--font-serif);font-size:1.15rem;">Curated Deep-Dive Lessons &amp; Scenario Presets</h3>
                <p class="ftm-muted-sm" style="margin:0.35rem 0 0;">Each external lesson is paired with a puzzle to spot AND a 1-click button that loads that exact case into the live simulator above.</p>

                ${mod.watchLessons.map(w => `
                    <div class="ftm-watch-item">
                        <div class="ftm-watch-meta">
                            <span>${escapeHtml(w.source)}</span>
                            <span>${escapeHtml(w.duration)}</span>
                        </div>
                        <h4 class="ftm-watch-title">${escapeHtml(w.title)}</h4>
                        <p class="ftm-watch-puzzle"><strong>Before you watch:</strong> ${escapeHtml(w.beforeWatch)}</p>
                        <div class="ftm-watch-actions">
                            <a href="${escapeHtml(w.url)}" target="_blank" rel="noopener noreferrer" class="ftm-btn is-secondary is-sm">Watch Lesson &#8599;</a>
                            <button type="button" class="ftm-btn is-primary is-sm" data-load-scenario="${escapeHtml(w.scenarioKey)}">${escapeHtml(w.scenarioLabel)}</button>
                        </div>
                    </div>
                `).join('')}

                <div class="ftm-bs-detector">
                    <strong>10-Second BS Detector:</strong> ${escapeHtml(mod.bsDetector)}
                </div>
            </div>

            <div class="ftm-check-card">
                <p class="ftm-eyebrow">TEST YOUR INSTINCT</p>
                <h3 style="margin:0 0 0.5rem;font-family:var(--font-serif);font-size:1.15rem;">Applied Real-World Decision Check</h3>
                <p style="margin:0;font-size:0.9rem;">${escapeHtml(mod.instinctCheck.prompt)}</p>

                <div class="ftm-quiz-options">
                    ${mod.instinctCheck.options.map((opt, idx) => {
                        let cls = '';
                        if (answeredIdx !== undefined) {
                            if (idx === mod.instinctCheck.correct) cls = 'is-correct';
                            else if (idx === answeredIdx) cls = 'is-wrong';
                        }
                        return `<button type="button" class="ftm-quiz-opt ${cls}" data-quiz-idx="${idx}">${escapeHtml(opt)}</button>`;
                    }).join('')}
                </div>

                ${answeredIdx !== undefined ? `
                    <div class="ftm-quiz-feedback ${answeredIdx === mod.instinctCheck.correct ? 'ftm-verdict-box is-good' : 'ftm-verdict-box is-warn'}" style="margin-top:0.5rem;">
                        <strong>${answeredIdx === mod.instinctCheck.correct ? 'Sharp Instinct ✓' : 'Good Catch — Here Is the Key:'}</strong>
                        ${escapeHtml(mod.instinctCheck.explanation)}
                    </div>
                ` : '<p class="ftm-muted-sm">Pick the strongest financial move above to unlock your module mastery check.</p>'}
            </div>
        </section>
    `;

    // Mount live simulator for active module
    activeScenarioHandler = null;
    const simRoot = document.getElementById('simMountRoot');
    const mounter = MODULE_MOUNTERS[mod.id];
    if (simRoot && typeof mounter === 'function') {
        mounter(simRoot, appState, (fn) => { activeScenarioHandler = fn; });
    }

    // Wire 1-click "Load Video Scenario" buttons
    stage.querySelectorAll('[data-load-scenario]').forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.loadScenario;
            if (typeof activeScenarioHandler === 'function') {
                activeScenarioHandler(key);
                simRoot?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                showToast(`Loaded scenario: ${btn.textContent}`);
                decorateJargon(simRoot);
            }
        });
    });

    // Wire Instinct Check options
    stage.querySelectorAll('[data-quiz-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
            const chosen = Number(btn.dataset.quizIdx);
            appState.answeredChecks[mod.id] = chosen;
            if (chosen === mod.instinctCheck.correct && !appState.masteredIds.includes(mod.id)) {
                appState.masteredIds.push(mod.id);
                showToast(`Mastered Module ${mod.num}: ${mod.title}!`);
            }
            saveState();
            updateMasteryBadge();
            renderNav();
            renderActiveModule();
        });
    });

    // Wire Manual Mark Complete toggle
    stage.querySelector('#toggleMasteredBtn')?.addEventListener('click', () => {
        const exists = appState.masteredIds.includes(mod.id);
        if (exists) appState.masteredIds = appState.masteredIds.filter(x => x !== mod.id);
        else appState.masteredIds.push(mod.id);
        saveState();
        updateMasteryBadge();
        renderNav();
        renderActiveModule();
    });

    // Decorate jargon across the freshly rendered module header & lesson lab
    decorateJargon(stage);
}

function renderMasteryModal() {
    const body = document.getElementById('masteryModalBody');
    if (!body) return;
    body.innerHTML = WINGS.map(w => {
        const wMods = getModulesForWing(w.id);
        const done = wMods.filter(m => appState.masteredIds.includes(m.id)).length;
        return `
            <div class="ftm-atlas-wing">
                <div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem;">
                    <strong>${w.code} — ${escapeHtml(w.title)}</strong>
                    <span class="ftm-muted-sm">${done} / ${wMods.length} Mastered</span>
                </div>
                <p class="ftm-muted-sm" style="margin:0.2rem 0 0;">${escapeHtml(w.summary)}</p>
                <div class="ftm-atlas-grid">
                    ${wMods.map(m => {
                        const isDone = appState.masteredIds.includes(m.id);
                        return `
                            <button type="button" class="ftm-atlas-item ${isDone ? 'is-done' : ''}" data-jump-mod="${m.id}">
                                <div style="font-family:var(--font-mono);font-size:0.72rem;font-weight:700;color:var(--ftm-muted);">
                                    MODULE ${m.num} ${isDone ? '· ✓ MASTERED' : ''}
                                </div>
                                <div style="font-weight:700;font-size:0.88rem;margin-top:0.15rem;">${escapeHtml(m.title)}</div>
                                <div class="ftm-muted-sm" style="margin-top:0.12rem;">${escapeHtml(m.kicker)}</div>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');

    body.querySelectorAll('[data-jump-mod]').forEach(btn => {
        btn.addEventListener('click', () => {
            appState.activeModuleId = btn.dataset.jumpMod;
            saveState();
            closeModal('masteryModal');
            renderAll();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

function exportCheatSheetMarkdown() {
    const p = appState.profile;
    const lines = [
        '# How Money Moves — Personal Finance & Macro Masterclass Cheat Sheet',
        '',
        `Baseline Profile: Income ${fmtExactMoney(p.income)} | Starting Cash ${fmtExactMoney(p.cash)} | Monthly Savings ${fmtExactMoney(p.monthly)} | Horizon ${p.horizon} Years`,
        `Mastery Progress: ${appState.masteredIds.length} / ${MODULES.length} Modules Completed`,
        ''
    ];
    for (const w of WINGS) {
        lines.push(`## ${w.code}: ${w.title}`);
        lines.push(`*${w.summary}*`, '');
        for (const m of getModulesForWing(w.id)) {
            const done = appState.masteredIds.includes(m.id) ? '[x]' : '[ ]';
            lines.push(`### ${done} Module ${m.num} — ${m.title}`);
            lines.push(`- **Everyday Rule:** ${m.lenses.everyday.headline}`);
            lines.push(`- **Core Formula:** \`${m.lenses.mechanics.formula}\``);
            lines.push(`- **Boardroom Lens:** ${m.lenses.boardroom.headline}`);
            lines.push(`- **10-Second BS Detector:** ${m.bsDetector}`);
            lines.push('');
        }
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'how-money-moves-cheat-sheet.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Downloaded how-money-moves-cheat-sheet.md');
}

function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = false;
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
}

function renderAll() {
    syncUrl();
    updateProfileUi();
    updateDepthUi();
    updateMasteryBadge();
    renderNav();
    renderActiveModule();
}

function bindGlobalEvents() {
    // 3-Tier Depth Switcher
    document.querySelectorAll('.ftm-depth-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            appState.depth = btn.dataset.depth;
            saveState();
            renderAll();
            showToast(`Switched to ${DEPTH_META[appState.depth].badge}`);
        });
    });

    // Collapsible Profile Drawer
    const profToggle = document.getElementById('profileToggleBtn');
    const profDrawer = document.getElementById('profileDrawer');
    profToggle?.addEventListener('click', () => {
        const nextHidden = !profDrawer.hidden;
        profDrawer.hidden = nextHidden;
        profToggle.setAttribute('aria-expanded', String(!nextHidden));
    });

    document.getElementById('applyProfileBtn')?.addEventListener('click', () => {
        appState.profile = {
            income: Math.max(15000, Number(document.getElementById('profIncome').value) || 75000),
            cash: Math.max(500, Number(document.getElementById('profCash').value) || 10000),
            monthly: Math.max(0, Number(document.getElementById('profMonthly').value) || 500),
            horizon: Math.max(3, Math.min(45, Number(document.getElementById('profHorizon').value) || 20))
        };
        saveState();
        profDrawer.hidden = true;
        profToggle?.setAttribute('aria-expanded', 'false');
        renderAll();
        showToast('Updated baseline profile across all 4 wings');
    });

    document.getElementById('resetProfileBtn')?.addEventListener('click', () => {
        appState.profile = { ...DEFAULT_STATE.profile };
        saveState();
        renderAll();
        showToast('Baseline profile reset to defaults');
    });

    // Bottom Prev/Next Navigation
    document.getElementById('prevModuleBtn')?.addEventListener('click', () => {
        const idx = MODULES.findIndex(m => m.id === appState.activeModuleId);
        if (idx > 0) {
            appState.activeModuleId = MODULES[idx - 1].id;
            saveState();
            renderAll();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    document.getElementById('nextModuleBtn')?.addEventListener('click', () => {
        const idx = MODULES.findIndex(m => m.id === appState.activeModuleId);
        if (idx < MODULES.length - 1) {
            appState.activeModuleId = MODULES[idx + 1].id;
            saveState();
            renderAll();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    // Export Cheat Sheet & Copy Deep Link
    document.getElementById('exportCheatSheetBtn')?.addEventListener('click', exportCheatSheetMarkdown);
    document.getElementById('copyDeepLinkBtn')?.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showToast('Copied direct module link to clipboard!');
        } catch {
            showToast('Copy URL from your browser address bar.');
        }
    });

    // Modals
    document.getElementById('masteryMapBtn')?.addEventListener('click', () => {
        renderMasteryModal();
        openModal('masteryModal');
    });

    document.getElementById('tourOpenBtn')?.addEventListener('click', () => openModal('tourModal'));

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.closeModal;
            if (id === 'tourModal') { appState.tourSeen = true; saveState(); }
            closeModal(id);
        });
    });

    document.querySelectorAll('.ftm-modal-backdrop').forEach(bd => {
        bd.addEventListener('click', (e) => {
            if (e.target === bd) {
                if (bd.id === 'tourModal') { appState.tourSeen = true; saveState(); }
                bd.hidden = true;
            }
        });
    });

    document.getElementById('resetProgressBtn')?.addEventListener('click', () => {
        appState.masteredIds = [];
        appState.answeredChecks = {};
        saveState();
        renderMasteryModal();
        renderAll();
        showToast('Reset mastery progress');
    });
}

// Bootstrap
initTooltipController();
bindGlobalEvents();
renderAll();
if (!appState.tourSeen) {
    openModal('tourModal');
}
