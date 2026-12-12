import { STAGES as SAMPLE_STAGES, SAMPLE_SETS } from './data/festivalData.js';
import { parseFestivalLineup } from './utils/lineupParser.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function fmtTime(mins) {
    const h24 = Math.floor(mins / 60) % 24;
    const m = mins % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const lateTag = mins >= 24 * 60 ? ' (Late)' : '';
    return `${h12}:${String(m).padStart(2, '0')} ${ampm}${lateTag}`;
}

function parseTimeToMins(hhmm) {
    const [h, m] = String(hhmm || '').split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    // Allow 00:00–03:59 in time picker to represent late-night past-midnight sets
    if (h < 4) return (24 + h) * 60 + m;
    return h * 60 + m;
}

function addDaysIso(isoDate, delta) {
    const d = new Date(`${isoDate}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return isoDate;
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
}

const defaultDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

function makeSampleState() {
    return {
        stages: SAMPLE_STAGES.map(s => ({ ...s })),
        days: [
            {
                id: 'day-1',
                label: 'Sample Festival Day',
                dateIso: defaultDate,
                sets: SAMPLE_SETS.map(s => ({ ...s }))
            }
        ],
        activeDayIdx: 0,
        filterQuery: '',
        pasteDraft: '',
        defaultDurationMins: 55,
        pasteOpen: true,
        pasteStatus: '',
        pasteError: false
    };
}

let state = makeSampleState();

const dom = {
    gridRoot: document.getElementById('festGridRoot'),
    planRoot: document.getElementById('festPlanRoot')
};

function getActiveDay() {
    return state.days[state.activeDayIdx] || state.days[0];
}

function stageLabel(id) {
    return (state.stages.find(s => s.id === id) || {}).label || id;
}

function walkMinutes(stageA, stageB) {
    if (stageA === stageB) return 0;
    const za = (state.stages.find(s => s.id === stageA) || { zone: 0 }).zone;
    const zb = (state.stages.find(s => s.id === stageB) || { zone: 0 }).zone;
    const dist = Math.min(3, Math.abs(za - zb));
    return 7 + dist * 3; // 10–16 mins realistic cross-festival walk
}

function analyzeDay(day) {
    const picked = day.sets.filter(s => s.selected).sort((a, b) => a.start - b.start);
    const clashes = [];
    const tightWalks = [];
    const clashIds = new Set();

    let streakStart = picked[0]?.start ?? 0;
    let streakEnd = picked[0]?.end ?? 0;
    let maxStreakMins = 0;

    for (let i = 0; i < picked.length - 1; i++) {
        const cur = picked[i];
        const nxt = picked[i + 1];
        const walk = walkMinutes(cur.stage, nxt.stage);
        const gap = nxt.start - cur.end;

        if (gap < 0) {
            clashIds.add(cur.id);
            clashIds.add(nxt.id);
            clashes.push({ a: cur, b: nxt, overlapMins: Math.abs(gap), walk });
        } else if (gap < walk) {
            tightWalks.push({ a: cur, b: nxt, gap, walk });
        }

        if (gap <= 25) {
            streakEnd = Math.max(streakEnd, nxt.end);
        } else {
            maxStreakMins = Math.max(maxStreakMins, streakEnd - streakStart);
            streakStart = nxt.start;
            streakEnd = nxt.end;
        }
    }
    if (picked.length) {
        maxStreakMins = Math.max(maxStreakMins, streakEnd - streakStart);
    }

    const needsBreak = maxStreakMins >= 180;
    return { picked, clashes, tightWalks, clashIds, maxStreakMins, needsBreak };
}

function renderGrid() {
    const activeDay = getActiveDay();
    const q = state.filterQuery.trim().toLowerCase();

    const dayTabsHtml = state.days.length > 1 ? `
        <div class="day-tabs-row" role="tablist" aria-label="Festival days">
            ${state.days.map((d, idx) => {
                const pickedCnt = d.sets.filter(s => s.selected).length;
                return `
                    <button type="button" class="chip-btn day-tab-btn" role="tab" data-day-idx="${idx}" aria-pressed="${idx === state.activeDayIdx ? 'true' : 'false'}">
                        <span>${escapeHtml(d.label)}</span>
                        <span class="day-count-pill">${pickedCnt} picked</span>
                    </button>
                `;
            }).join('')}
        </div>
    ` : '';

    // Show stages that have sets on the active day (or all stages if none filtered)
    const activeStages = state.stages.filter(st =>
        activeDay.sets.some(s => s.stage === st.id && (!q || s.artist.toLowerCase().includes(q) || st.label.toLowerCase().includes(q)))
    );

    const stagesToRender = activeStages.length ? activeStages : state.stages;

    dom.gridRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="fGridHead" class="panel-title">1. Paste Any Festival Lineup &amp; Click Sets Across Stages (${state.stages.length} Stages)</h2>
            <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;">
                <label for="festDateIn" style="font-size:0.78rem;font-weight:700;">Active Day Date:</label>
                <input id="festDateIn" type="date" class="field-input" style="width:155px;" value="${escapeHtml(activeDay.dateIso)}">
                <button type="button" class="btn-ghost" data-action="reset-fest">Reset Sample Day</button>
            </div>
        </div>

        <details id="pasteDetails" class="paste-details" ${state.pasteOpen ? 'open' : ''}>
            <summary>
                <span>Paste a Festival Lineup (Multi-Day &amp; Any Number of Stages Supported)</span>
                <span class="badge badge-blue">Format: Artist (9:05, Stage Name)</span>
            </summary>
            <div class="paste-body">
                <label class="field-label" for="lineupPasteArea">Paste Set Times (Day headers like &ldquo;Friday, April 10, 2026&rdquo; create Day Tabs automatically)</label>
                <textarea
                    id="lineupPasteArea"
                    class="paste-textarea"
                    placeholder="Friday, April 10, 2026&#10;Sabrina Carpenter (9:05, Coachella Stage)&#10;Turnstile (8:05, Outdoor Theatre)&#10;Anyma (12:00, Coachella Stage)&#10;&#10;Saturday, April 11, 2026&#10;The Strokes (9:00, Coachella Stage)"
                >${escapeHtml(state.pasteDraft)}</textarea>
                <div class="paste-controls-row">
                    <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
                        <label for="defaultDurSel" style="font-size:0.78rem;font-weight:700;color:var(--text-primary);">Est. Set Length (when end time isn&rsquo;t listed):</label>
                        <select id="defaultDurSel" class="field-select" style="width:120px;padding:0.35rem 0.55rem;font-size:0.8rem;">
                            <option value="45" ${state.defaultDurationMins === 45 ? 'selected' : ''}>45 mins</option>
                            <option value="55" ${state.defaultDurationMins === 55 ? 'selected' : ''}>55 mins</option>
                            <option value="60" ${state.defaultDurationMins === 60 ? 'selected' : ''}>60 mins</option>
                        </select>
                    </div>
                    <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                        <button type="button" class="btn-ghost" data-action="clear-paste">Clear Box</button>
                        <button type="button" class="btn-primary" data-action="parse-lineup">Parse &amp; Load Lineup</button>
                    </div>
                </div>
                ${state.pasteStatus ? `<div class="paste-status ${state.pasteError ? 'is-error' : ''}" role="status">${escapeHtml(state.pasteStatus)}</div>` : ''}
            </div>
        </details>

        ${dayTabsHtml}

        <div class="grid-filter-bar">
            <input
                id="artistFilterInput"
                type="search"
                class="field-input grid-search-input"
                value="${escapeHtml(state.filterQuery)}"
                placeholder="Filter artists or stages on ${escapeHtml(activeDay.label)}..."
                aria-label="Filter artists or stages"
            >
            <div style="font-size:0.78rem;color:var(--text-muted);">
                Showing <strong>${activeDay.sets.length}</strong> sets across <strong>${activeStages.length || state.stages.length}</strong> stages &bull; Click any set to add/remove.
            </div>
        </div>

        <form id="customActForm" class="custom-act-form" novalidate>
            <div style="flex:1 1 170px;">
                <label class="field-label" for="caArtist">Add Single Custom Artist</label>
                <input id="caArtist" class="field-input" placeholder="e.g. Khruangbin">
            </div>
            <div style="width:165px;">
                <label class="field-label" for="caStage">Stage</label>
                <select id="caStage" class="field-select">
                    ${state.stages.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.label)}</option>`).join('')}
                </select>
            </div>
            <div style="width:125px;">
                <label class="field-label" for="caStart">Start Time</label>
                <input id="caStart" type="time" class="field-input" value="18:30">
            </div>
            <div style="width:125px;">
                <label class="field-label" for="caEnd">End Time</label>
                <input id="caEnd" type="time" class="field-input" value="19:30">
            </div>
            <button type="submit" class="btn-secondary">+ Add Set</button>
        </form>

        <div class="stages-dynamic-grid">
            ${stagesToRender.map(st => {
                const stSets = activeDay.sets
                    .filter(s => s.stage === st.id && (!q || s.artist.toLowerCase().includes(q) || st.label.toLowerCase().includes(q)))
                    .sort((a, b) => a.start - b.start);
                return `
                    <div class="stage-col">
                        <div class="stage-head">${escapeHtml(st.label)} (${stSets.length})</div>
                        ${stSets.map(s => `
                            <button type="button" class="set-btn" data-toggle-set="${escapeHtml(s.id)}" aria-pressed="${s.selected ? 'true' : 'false'}">
                                <div style="font-weight:800;color:var(--text-primary);">${s.selected ? '✓ ' : ''}${escapeHtml(s.artist)}</div>
                                <div style="font-size:0.71rem;color:var(--text-muted);">${fmtTime(s.start)} &ndash; ${fmtTime(s.end)}</div>
                            </button>
                        `).join('') || '<div style="font-size:0.74rem;color:var(--text-muted);padding:0.4rem 0;">No matching sets</div>'}
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function renderPlan() {
    const activeDay = getActiveDay();
    const an = analyzeDay(activeDay);
    const totalAllDaysPicked = state.days.reduce((sum, d) => sum + d.sets.filter(s => s.selected).length, 0);

    const alerts = [];
    an.clashes.forEach(c => {
        alerts.push(`<div class="alert-pill clash"><strong>✕ Set Clash (${c.overlapMins} min overlap):</strong> <strong>${escapeHtml(c.a.artist)}</strong> (${escapeHtml(stageLabel(c.a.stage))}) overlaps with <strong>${escapeHtml(c.b.artist)}</strong> (${escapeHtml(stageLabel(c.b.stage))}) plus a ~${c.walk}-min walk. Pick one or plan a 50/50 split.</div>`);
    });
    an.tightWalks.forEach(t => {
        alerts.push(`<div class="alert-pill tight"><strong>⚠ Tight Stage Sprint:</strong> Only ${t.gap}m between <strong>${escapeHtml(t.a.artist)}</strong> and <strong>${escapeHtml(t.b.artist)}</strong>, but walking ${escapeHtml(stageLabel(t.a.stage))} &rarr; ${escapeHtml(stageLabel(t.b.stage))} takes ~${t.walk}m. Leave 1 song early.</div>`);
    });
    if (an.needsBreak) {
        alerts.push(`<div class="alert-pill tight"><strong>⚠ Stamina &amp; Hydration Alert:</strong> You have a ${(an.maxStreakMins / 60).toFixed(1)}-hour continuous stretch without a 25-min break. Drop one mid-afternoon set for water refill, shade, and real food!</div>`);
    }
    if (!alerts.length && an.picked.length) {
        alerts.push(`<div class="alert-pill ok"><strong>✓ Clean, Sustainable Festival Day:</strong> Zero overlapping clashes, comfortable stage walks, and healthy hydration gaps!</div>`);
    }

    dom.planRoot.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="fPlanHead" class="panel-title">2. Your Itinerary &mdash; ${escapeHtml(activeDay.label)} (${an.picked.length} Sets Selected)</h2>
                ${state.days.length > 1 ? `<p style="font-size:0.78rem;color:var(--text-muted);margin:0.15rem 0 0;">Total sets selected across all ${state.days.length} days: <strong>${totalAllDaysPicked}</strong></p>` : ''}
            </div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <button type="button" class="btn-primary" id="downloadFestIcsBtn" ${totalAllDaysPicked ? '' : 'disabled'}>
                    ${state.days.length > 1 ? `Download All ${state.days.length} Days (.ics)` : 'Download .ics Calendar File'}
                </button>
                <button type="button" class="btn-secondary" id="copyFestBtn" ${totalAllDaysPicked ? '' : 'disabled'}>Copy Pocket Schedule</button>
            </div>
        </div>

        <div class="alerts-stack">${alerts.join('')}</div>

        <div class="itinerary-list">
            ${an.picked.map(s => `
                <div class="itin-row ${an.clashIds.has(s.id) ? 'is-clash' : ''}">
                    <div>
                        <strong>${fmtTime(s.start)} &ndash; ${fmtTime(s.end)}</strong> &bull;
                        <strong style="color:var(--accent);">${escapeHtml(s.artist)}</strong>
                        <span style="color:var(--text-muted);">(${escapeHtml(stageLabel(s.stage))})</span>
                    </div>
                    <button type="button" class="btn-ghost" data-remove-set="${escapeHtml(s.id)}">Remove</button>
                </div>
            `).join('') || `<p style="font-size:0.84rem;color:var(--text-muted);margin:0;">Click artists on <strong>${escapeHtml(activeDay.label)}</strong> above to build your clash-checked schedule.</p>`}
        </div>
    `;
}

function generateMultiDayIcs(days) {
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const toStamp = (baseDateIso, mins) => {
        const dayOffset = Math.floor(mins / 1440);
        const dateStr = addDaysIso(baseDateIso, dayOffset).replace(/-/g, '');
        const rem = mins % 1440;
        const hh = String(Math.floor(rem / 60)).padStart(2, '0');
        const mm = String(rem % 60).padStart(2, '0');
        return `${dateStr}T${hh}${mm}00`;
    };

    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Digital Strategy Lab//Festival Clash Planner//EN',
        'CALSCALE:GREGORIAN'
    ];

    let idx = 0;
    days.forEach(day => {
        const picked = day.sets.filter(s => s.selected).sort((a, b) => a.start - b.start);
        picked.forEach(s => {
            lines.push(
                'BEGIN:VEVENT',
                `UID:fest-${day.dateIso.replace(/-/g, '')}-${idx++}@cgibsonlab.com`,
                `DTSTAMP:${nowStamp}`,
                `DTSTART:${toStamp(day.dateIso, s.start)}`,
                `DTEND:${toStamp(day.dateIso, s.end)}`,
                `SUMMARY:${s.artist.replace(/[,;]/g, '')} (${stageLabel(s.stage)})`,
                `LOCATION:${stageLabel(s.stage)}`,
                'END:VEVENT'
            );
        });
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
}

function renderAll() {
    renderGrid();
    renderPlan();
}

dom.gridRoot.addEventListener('toggle', (e) => {
    if (e.target.id === 'pasteDetails') {
        state.pasteOpen = e.target.open;
    }
}, true);

dom.gridRoot.addEventListener('input', (e) => {
    if (e.target.id === 'lineupPasteArea') {
        state.pasteDraft = e.target.value;
        return;
    }
    if (e.target.id === 'artistFilterInput') {
        state.filterQuery = e.target.value;
        renderGrid();
        const inp = document.getElementById('artistFilterInput');
        if (inp) {
            inp.focus();
            inp.setSelectionRange(inp.value.length, inp.value.length);
        }
    }
});

dom.gridRoot.addEventListener('change', (e) => {
    if (e.target.id === 'festDateIn' && e.target.value) {
        getActiveDay().dateIso = e.target.value;
        return;
    }
    if (e.target.id === 'defaultDurSel') {
        state.defaultDurationMins = Number(e.target.value) || 55;
    }
});

dom.gridRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reset-fest"]')) {
        state = makeSampleState();
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="clear-paste"]')) {
        state.pasteDraft = '';
        state.pasteStatus = '';
        state.pasteError = false;
        renderGrid();
        return;
    }

    if (e.target.closest('[data-action="parse-lineup"]')) {
        const raw = state.pasteDraft.trim();
        if (!raw) {
            state.pasteStatus = 'Paste a festival lineup first — e.g. Sabrina Carpenter (9:05, Coachella Stage).';
            state.pasteError = true;
            renderGrid();
            return;
        }
        const parsed = parseFestivalLineup(raw, {
            defaultDurationMins: state.defaultDurationMins,
            fallbackDateIso: getActiveDay().dateIso
        });
        if (!parsed.totalSets) {
            state.pasteStatus = 'No sets matched. Try lines formatted like "Artist (9:05, Stage Name)" or "7:00 PM | Artist | Stage".';
            state.pasteError = true;
            renderGrid();
            return;
        }
        state.days = parsed.days;
        state.stages = parsed.stages;
        state.activeDayIdx = 0;
        state.filterQuery = '';
        state.pasteOpen = false;
        state.pasteError = false;
        state.pasteStatus = `Imported ${parsed.totalSets} sets across ${parsed.days.length} day(s) and ${parsed.stages.length} stage(s)! Click any sets below to check clashes.`;
        renderAll();
        return;
    }

    const dBtn = e.target.closest('[data-day-idx]');
    if (dBtn) {
        state.activeDayIdx = Number(dBtn.dataset.dayIdx) || 0;
        state.filterQuery = '';
        renderAll();
        return;
    }

    const sBtn = e.target.closest('[data-toggle-set]');
    if (sBtn) {
        const hit = getActiveDay().sets.find(s => s.id === sBtn.dataset.toggleSet);
        if (hit) {
            hit.selected = !hit.selected;
            renderAll();
        }
    }
});

dom.gridRoot.addEventListener('submit', (e) => {
    if (e.target.id !== 'customActForm') return;
    e.preventDefault();
    const artist = (dom.gridRoot.querySelector('#caArtist')?.value || '').trim();
    const stage = dom.gridRoot.querySelector('#caStage')?.value || state.stages[0]?.id || 'main';
    const start = parseTimeToMins(dom.gridRoot.querySelector('#caStart')?.value);
    const endRaw = parseTimeToMins(dom.gridRoot.querySelector('#caEnd')?.value);
    if (!artist || start === null || endRaw === null) return;
    const end = endRaw <= start ? endRaw + 12 * 60 : endRaw;
    getActiveDay().sets.push({ id: `custom-${Date.now()}`, artist, stage, start, end, selected: true });
    renderAll();
});

dom.planRoot.addEventListener('click', async (e) => {
    const remBtn = e.target.closest('[data-remove-set]');
    if (remBtn) {
        const hit = getActiveDay().sets.find(s => s.id === remBtn.dataset.removeSet);
        if (hit) hit.selected = false;
        renderAll();
        return;
    }

    const totalAllDaysPicked = state.days.reduce((sum, d) => sum + d.sets.filter(s => s.selected).length, 0);

    if (e.target.closest('#downloadFestIcsBtn') && totalAllDaysPicked) {
        const ics = generateMultiDayIcs(state.days);
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `festival-schedule-${state.days[0].dateIso}.ics`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
    }

    const copyBtn = e.target.closest('#copyFestBtn');
    if (copyBtn && totalAllDaysPicked) {
        const blocks = ['FESTIVAL POCKET SCHEDULE', '=================================================='];
        state.days.forEach(d => {
            const an = analyzeDay(d);
            if (!an.picked.length) return;
            blocks.push('', `${d.label.toUpperCase()} (${d.dateIso}) — ${an.picked.length} Sets | Clashes: ${an.clashes.length}`);
            an.picked.forEach(s => {
                blocks.push(`  • ${fmtTime(s.start)}–${fmtTime(s.end)}: ${s.artist} @ ${stageLabel(s.stage)}`);
            });
        });
        blocks.push('', '(Planned via cgibsonlab.com/projects/festival-clash-planner/)');
        try {
            await navigator.clipboard.writeText(blocks.join('\n'));
            copyBtn.textContent = 'Copied Pocket Schedule ✓';
            setTimeout(() => { copyBtn.textContent = 'Copy Pocket Schedule'; }, 2200);
        } catch {
            copyBtn.textContent = 'Copy unavailable';
        }
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
