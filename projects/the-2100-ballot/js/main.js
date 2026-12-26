/**
 * The 2100 Ballot — Main Application Controller
 * Coordinates state, URL sharing (?b=...&d=...), 4 benchmark presets,
 * Timeline A/B comparison, SVG warming chart, Election Console, and 6-Domain Cascade Board.
 */

import { COUNTRIES, ERAS, ARCHETYPE_BY_CODE } from '../data/countriesAndCandidates.js';
import { PRESETS } from '../data/explainerAndPresets.js';
import { computeCascadeReport } from '../data/cascadeImpacts.js';
import {
    cloneBallot,
    getDefaultBallot,
    encodeBallot,
    decodeBallot,
    detectMatchingPresetId,
    runClimateSimulation,
    buildTimelineVerdict
} from './climateEngine.js';
import { renderElectionConsole } from './components/electionConsole.js';
import { renderWarmingChart } from './components/warmingChart.js';
import { renderCascadeBoard } from './components/cascadeBoard.js';
import { renderExplainerDrawer, initLocalJargonFallback } from './components/explainerDrawer.js';

const STORAGE_KEY = 'the_2100_ballot_state_v1';

const state = {
    ballot: getDefaultBallot(),
    activeEra: 0,
    delayYears: 0,
    chartMetric: 'temp',
    scrubYear: 2050,
    horizonYear: 2050,
    activeDomain: 'overview',
    pinnedBallot: null
};

const baselineSim = runClimateSimulation(PRESETS[0].ballot, { delayYears: 0 });

function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function showToast(msg) {
    const toast = document.getElementById('ballotToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

function syncUrlAndStorage() {
    const code = encodeBallot(state.ballot);
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            ballot: state.ballot,
            delayYears: state.delayYears,
            horizonYear: state.horizonYear
        }));
    } catch { /* ignore storage restrictions */ }

    try {
        const url = new URL(window.location.href);
        url.searchParams.set('b', code);
        if (state.delayYears > 0) url.searchParams.set('d', String(state.delayYears));
        else url.searchParams.delete('d');
        window.history.replaceState({}, '', url.toString());
    } catch { /* ignore history errors */ }
}

function hydrateInitialState() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === 'true') {
        document.body.classList.add('embed-mode');
    }

    const presetParam = params.get('preset');
    const bParam = params.get('b');
    const dParam = Number(params.get('d') || 0);

    if (bParam) {
        const decoded = decodeBallot(bParam);
        if (decoded) state.ballot = decoded;
    } else if (presetParam) {
        const found = PRESETS.find(p => p.id === presetParam);
        if (found) state.ballot = cloneBallot(found.ballot);
    } else {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
            if (saved?.ballot) {
                state.ballot = cloneBallot(saved.ballot);
                if ([0, 5, 10, 15].includes(saved.delayYears)) state.delayYears = saved.delayYears;
                if ([2035, 2050, 2100].includes(saved.horizonYear)) state.horizonYear = saved.horizonYear;
            }
        } catch { /* ignore */ }
    }

    if ([0, 5, 10, 15].includes(dParam)) state.delayYears = dParam;
}

function renderPresetStrip() {
    const el = document.getElementById('presetStrip');
    if (!el) return;
    const matchedId = detectMatchingPresetId(state.ballot);

    el.innerHTML = PRESETS.map(p => `
        <button type="button" class="preset-card tone-${p.tone} ${matchedId === p.id ? 'is-active' : ''}" data-preset="${p.id}">
            <div class="preset-top">
                <span class="preset-name">${esc(p.name)}</span>
                <span class="preset-badge tone-${p.tone}">${esc(p.badge)}</span>
            </div>
            <p class="preset-desc">${esc(p.summary)}</p>
        </button>
    `).join('');

    el.onclick = (e) => {
        const card = e.target.closest('[data-preset]');
        if (!card) return;
        const found = PRESETS.find(p => p.id === card.dataset.preset);
        if (!found) return;
        state.ballot = cloneBallot(found.ballot);
        state.delayYears = 0;
        syncUrlAndStorage();
        renderAll();
        showToast(`Loaded "${found.name}"`);
    };
}

function renderScoreboard(sim, delayedSim, pinnedSim) {
    const el = document.getElementById('outcomeScoreboard');
    if (!el) return;
    const verdict = buildTimelineVerdict(sim, baselineSim);
    const deltaSign = verdict.delta2100 > 0 ? '+' : '';
    const isPinned = Boolean(pinnedSim);

    el.innerHTML = `
        <div class="verdict-banner tone-${verdict.tone}">
            <div class="verdict-left">
                <span class="tone-badge tone-${verdict.tone}">${esc(verdict.badge)}</span>
                <h2 class="verdict-headline">${esc(verdict.headline)}</h2>
                <p class="verdict-detail">${esc(verdict.detail)}</p>
            </div>
            <div class="verdict-actions">
                <button type="button" class="action-btn ${isPinned ? 'is-pinned' : ''}" data-action="toggle-pin">
                    ${isPinned ? 'Clear Pinned A' : 'Pin as Timeline A'}
                </button>
                <button type="button" class="action-btn" data-action="copy-link">Share URL</button>
                <button type="button" class="action-btn" data-action="copy-brief">Copy Brief</button>
                <button type="button" class="action-btn subtle" data-action="reset-baseline">Reset 2026</button>
            </div>
        </div>

        <div class="kpi-strip">
            <div class="kpi-box">
                <span class="kpi-label">2100 Median Warming</span>
                <strong class="kpi-num tone-${verdict.tone}">+${sim.warming2100C.toFixed(2)}°C</strong>
                <span class="kpi-sub">Range: ${sim.warming2100LowC.toFixed(1)}°–${sim.warming2100HighC.toFixed(1)}°C</span>
            </div>
            <div class="kpi-box">
                <span class="kpi-label">Peak <span class="jargon-term" data-jargon="Overshoot">Overshoot</span></span>
                <strong class="kpi-num">+${sim.peakWarmingC.toFixed(2)}°C</strong>
                <span class="kpi-sub">Peaks around ${sim.peakYear}${sim.returnBelow15Year ? ` · <1.5°C by ${sim.returnBelow15Year}` : ''}</span>
            </div>
            <div class="kpi-box">
                <span class="kpi-label">Vs. 2026 Status Quo</span>
                <strong class="kpi-num ${verdict.delta2100 <= -0.05 ? 'tone-good' : (verdict.delta2100 >= 0.05 ? 'tone-critical' : 'tone-warn')}">
                    ${verdict.delta2100 === 0 ? '0.00°C' : `${deltaSign}${verdict.delta2100.toFixed(2)}°C`}
                </strong>
                <span class="kpi-sub">${verdict.delta2100 < 0 ? 'Warming avoided by 2100' : (verdict.delta2100 > 0 ? 'Extra warming added' : 'On 2026 current path')}</span>
            </div>
            <div class="kpi-box">
                <span class="kpi-label">Global Cuts (2035 / 2040)</span>
                <strong class="kpi-num">${sim.cut2035Pct >= 0 ? '-' : '+'}${Math.abs(sim.cut2035Pct)}% / ${sim.cut2040Pct >= 0 ? '-' : '+'}${Math.abs(sim.cut2040Pct)}%</strong>
                <span class="kpi-sub">${sim.netZeroYear ? `Net-Zero reached ~${sim.netZeroYear}` : 'No global Net-Zero before 2100'}</span>
            </div>
        </div>
    `;

    el.onclick = async (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.dataset.action;

        if (action === 'toggle-pin') {
            if (state.pinnedBallot) {
                state.pinnedBallot = null;
                showToast('Cleared Pinned Timeline A.');
            } else {
                state.pinnedBallot = cloneBallot(state.ballot);
                showToast('Pinned current scenario as Timeline A! Now adjust leaders to compare.');
            }
            renderAll();
        } else if (action === 'copy-link') {
            syncUrlAndStorage();
            try {
                await navigator.clipboard.writeText(window.location.href);
                showToast('Copied shareable timeline link to clipboard!');
            } catch {
                showToast('URL updated in your address bar — copy to share.');
            }
        } else if (action === 'copy-brief') {
            const md = buildMarkdownBrief(sim, delayedSim);
            try {
                await navigator.clipboard.writeText(md);
                showToast('Copied plain-English Scenario Brief (Markdown)!');
            } catch {
                showToast('Clipboard blocked — try copying from URL.');
            }
        } else if (action === 'reset-baseline') {
            state.ballot = getDefaultBallot();
            state.delayYears = 0;
            state.pinnedBallot = null;
            syncUrlAndStorage();
            renderAll();
            showToast('Reset to 2026 Current Trajectory.');
        }
    };
}

function buildMarkdownBrief(sim, delayedSim) {
    const rep2050 = computeCascadeReport(sim, 2050);
    const rep2100 = computeCascadeReport(sim, 2100);
    const verdict = buildTimelineVerdict(sim, baselineSim);
    const lines = [
        `# The 2100 Ballot — Climate Scenario Brief`,
        ``,
        `- **Verdict:** ${verdict.badge} — ${verdict.headline}`,
        `- **2100 Warming:** +${sim.warming2100C.toFixed(2)}°C (range ${sim.warming2100LowC.toFixed(1)}°C–${sim.warming2100HighC.toFixed(1)}°C) | **Peak:** +${sim.peakWarmingC.toFixed(2)}°C (${sim.peakYear})`,
        `- **Vs. 2026 Current Path:** ${verdict.delta2100 > 0 ? '+' : ''}${verdict.delta2100.toFixed(2)}°C`,
        `- **Emissions Cuts vs. 2025:** 2030: ${-sim.cut2030Pct}% | 2035: ${-sim.cut2035Pct}% | 2040: ${-sim.cut2040Pct}%`,
        `- **Global Net-Zero Year:** ${sim.netZeroYear || 'Not reached by 2100'}`,
        delayedSim ? `- **Cost of +${state.delayYears}yr Delay:** Peak climbs to +${delayedSim.peakWarmingC.toFixed(2)}°C; 2100 hits +${delayedSim.warming2100C.toFixed(2)}°C.` : '',
        ``,
        `## Leadership Ballot (2026–2060)`,
        ...COUNTRIES.map(c => {
            const picks = ERAS.map(e => `${e.shortLabel}: ${ARCHETYPE_BY_CODE[state.ballot[c.id][e.index]].shortName}`).join(' | ');
            return `- **${c.name}:** ${picks}`;
        }),
        ``,
        `## Beyond Weather Ripples (2050 → 2100)`,
        `- **Tipping Points Breached:** ${rep2050.summaryStats.crossedCount}/5 (2050) → ${rep2100.summaryStats.crossedCount}/5 (2100)`,
        `- **Global GDP Drag:** -${rep2050.summaryStats.gdpDragPct}% (2050) → -${rep2100.summaryStats.gdpDragPct}% (2100)`,
        `- **Uninsurable Property Stress:** ${rep2050.summaryStats.uninsurableIndex}/100 (2050) → ${rep2100.summaryStats.uninsurableIndex}/100 (2100)`,
        `- **Staple Crop Yield Volatility:** ±${rep2050.summaryStats.cropVolatilityPct}% (2050) → ±${rep2100.summaryStats.cropVolatilityPct}% (2100)`,
        `- **Outdoor Labor-Hour Loss:** -${rep2050.summaryStats.laborLossPct}% (2050) → -${rep2100.summaryStats.laborLossPct}% (2100)`,
        ``,
        `Explore this exact scenario: ${window.location.href}`
    ].filter(Boolean);
    return lines.join('\n');
}

function renderAll() {
    const sim = runClimateSimulation(state.ballot, { delayYears: 0 });
    const delayedSim = state.delayYears > 0 ? runClimateSimulation(state.ballot, { delayYears: state.delayYears }) : null;
    const pinnedSim = state.pinnedBallot ? runClimateSimulation(state.pinnedBallot, { delayYears: 0 }) : null;

    renderPresetStrip();
    renderScoreboard(sim, delayedSim, pinnedSim);

    renderElectionConsole(document.getElementById('electionConsoleMount'), state, sim, {
        onSelectEra(eraIdx) {
            state.activeEra = eraIdx;
            renderAll();
        },
        onPickArchetype(countryId, eraIdx, code) {
            state.ballot[countryId][eraIdx] = code;
            syncUrlAndStorage();
            renderAll();
        },
        onApplyCountryAllEras(countryId) {
            const cur = state.ballot[countryId][state.activeEra];
            state.ballot[countryId] = [cur, cur, cur, cur];
            syncUrlAndStorage();
            renderAll();
            const c = COUNTRIES.find(x => x.id === countryId);
            showToast(`Applied ${ARCHETYPE_BY_CODE[cur].shortName} across all 4 eras for ${c?.name || countryId}.`);
        },
        onCopyEraForward(eraIdx) {
            for (const c of COUNTRIES) {
                const val = state.ballot[c.id][eraIdx];
                for (let e = eraIdx + 1; e < 4; e++) {
                    state.ballot[c.id][e] = val;
                }
            }
            syncUrlAndStorage();
            renderAll();
            showToast(`Copied ${ERAS[eraIdx].label} leadership choices forward through 2060.`);
        }
    });

    renderWarmingChart(document.getElementById('warmingChartMount'), state, sim, baselineSim, delayedSim, pinnedSim, {
        onSetMetric(m) {
            state.chartMetric = m;
            renderAll();
        },
        onSetDelay(d) {
            state.delayYears = d;
            syncUrlAndStorage();
            renderAll();
        },
        onScrubYear(yr) {
            state.scrubYear = yr;
            renderWarmingChart(document.getElementById('warmingChartMount'), state, sim, baselineSim, delayedSim, pinnedSim, {
                onSetMetric(m) { state.chartMetric = m; renderAll(); },
                onSetDelay(d) { state.delayYears = d; syncUrlAndStorage(); renderAll(); },
                onScrubYear: this.onScrubYear
            });
        }
    });

    renderCascadeBoard(document.getElementById('cascadeBoardMount'), state, sim, baselineSim, pinnedSim, {
        onSetHorizon(yr) {
            state.horizonYear = yr;
            state.scrubYear = yr;
            syncUrlAndStorage();
            renderAll();
        },
        onSetDomain(dom) {
            state.activeDomain = dom;
            renderAll();
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    hydrateInitialState();
    renderExplainerDrawer(document.getElementById('explainerMount'));
    initLocalJargonFallback();
    renderAll();
});
