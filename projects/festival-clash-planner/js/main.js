import { STAGES, SAMPLE_SETS } from './data/festivalData.js';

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
    return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function parseTimeToMins(hhmm) {
    const [h, m] = String(hhmm || '').split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    return h * 60 + m;
}

function stageLabel(id) {
    return (STAGES.find(s => s.id === id) || {}).label || id;
}

function walkMinutes(stageA, stageB) {
    if (stageA === stageB) return 0;
    const za = (STAGES.find(s => s.id === stageA) || { zone: 0 }).zone;
    const zb = (STAGES.find(s => s.id === stageB) || { zone: 0 }).zone;
    return 6 + Math.abs(za - zb) * 4; // 10–18 mins depending on distance
}

let sets = SAMPLE_SETS.map(s => ({ ...s }));
let festDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

const dom = {
    gridRoot: document.getElementById('festGridRoot'),
    planRoot: document.getElementById('festPlanRoot')
};

function analyzeSchedule() {
    const picked = sets.filter(s => s.selected).sort((a, b) => a.start - b.start);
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
            clashes.push({
                a: cur, b: nxt,
                overlapMins: Math.abs(gap),
                walk
            });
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
    dom.gridRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="fGridHead" class="panel-title">1. Click Sets Across All 4 Stages (Or Add Your Own Lineup)</h2>
            <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;">
                <label for="festDateIn" style="font-size:0.78rem;font-weight:700;">Festival Date:</label>
                <input id="festDateIn" type="date" class="field-input" style="width:155px;" value="${escapeHtml(festDate)}">
                <button type="button" class="btn-ghost" data-action="reset-fest">Reset Sample Day</button>
            </div>
        </div>

        <form id="customActForm" class="custom-act-form" novalidate>
            <div style="flex:1 1 170px;">
                <label class="field-label" for="caArtist">Add Custom Artist</label>
                <input id="caArtist" class="field-input" placeholder="e.g. Khruangbin">
            </div>
            <div style="width:155px;">
                <label class="field-label" for="caStage">Stage</label>
                <select id="caStage" class="field-select">
                    ${STAGES.map(s => `<option value="${s.id}">${escapeHtml(s.label)}</option>`).join('')}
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
            <button type="submit" class="btn-primary">+ Add Set</button>
        </form>

        <div class="stages-4-grid">
            ${STAGES.map(st => {
                const stSets = sets.filter(s => s.stage === st.id).sort((a, b) => a.start - b.start);
                return `
                    <div class="stage-col">
                        <div class="stage-head">${escapeHtml(st.label)}</div>
                        ${stSets.map(s => `
                            <button type="button" class="set-btn" data-toggle-set="${escapeHtml(s.id)}" aria-pressed="${s.selected ? 'true' : 'false'}">
                                <div style="font-weight:800;color:var(--text-primary);">${s.selected ? '✓ ' : ''}${escapeHtml(s.artist)}</div>
                                <div style="font-size:0.71rem;color:var(--text-muted);">${fmtTime(s.start)} &ndash; ${fmtTime(s.end)}</div>
                            </button>
                        `).join('')}
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function renderPlan() {
    const an = analyzeSchedule();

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
            <h2 id="fPlanHead" class="panel-title">2. Your Personal Festival Itinerary (${an.picked.length} Sets Selected)</h2>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <button type="button" class="btn-primary" id="downloadFestIcsBtn" ${an.picked.length ? '' : 'disabled'}>Download .ics Calendar File</button>
                <button type="button" class="btn-secondary" id="copyFestBtn" ${an.picked.length ? '' : 'disabled'}>Copy Pocket Schedule</button>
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
            `).join('') || '<p style="font-size:0.84rem;color:var(--text-muted);margin:0;">Click artists above to build your festival day.</p>'}
        </div>
    `;
}

function generateFestIcs(picked) {
    const cleanDate = festDate.replace(/-/g, '');
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const toStamp = (mins) => {
        const hh = String(Math.floor(mins / 60) % 24).padStart(2, '0');
        const mm = String(mins % 60).padStart(2, '0');
        return `${cleanDate}T${hh}${mm}00`;
    };
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Digital Strategy Lab//Festival Clash Planner//EN',
        'CALSCALE:GREGORIAN'
    ];
    picked.forEach((s, idx) => {
        lines.push(
            'BEGIN:VEVENT',
            `UID:fest-${cleanDate}-${idx}@cgibsonlab.com`,
            `DTSTAMP:${nowStamp}`,
            `DTSTART:${toStamp(s.start)}`,
            `DTEND:${toStamp(s.end)}`,
            `SUMMARY:${s.artist.replace(/[,;]/g, '')} (${stageLabel(s.stage)})`,
            `LOCATION:${stageLabel(s.stage)}`,
            'END:VEVENT'
        );
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
}

function renderAll() {
    renderGrid();
    renderPlan();
}

dom.gridRoot.addEventListener('change', (e) => {
    if (e.target.id === 'festDateIn' && e.target.value) {
        festDate = e.target.value;
    }
});

dom.gridRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reset-fest"]')) {
        sets = SAMPLE_SETS.map(s => ({ ...s }));
        renderAll();
        return;
    }
    const sBtn = e.target.closest('[data-toggle-set]');
    if (sBtn) {
        const hit = sets.find(s => s.id === sBtn.dataset.toggleSet);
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
    const stage = dom.gridRoot.querySelector('#caStage')?.value || 'main';
    const start = parseTimeToMins(dom.gridRoot.querySelector('#caStart')?.value);
    const end = parseTimeToMins(dom.gridRoot.querySelector('#caEnd')?.value);
    if (!artist || start === null || end === null || end <= start) return;
    sets.push({ id: `custom-${Date.now()}`, artist, stage, start, end, selected: true });
    renderAll();
});

dom.planRoot.addEventListener('click', async (e) => {
    const remBtn = e.target.closest('[data-remove-set]');
    if (remBtn) {
        const hit = sets.find(s => s.id === remBtn.dataset.removeSet);
        if (hit) hit.selected = false;
        renderAll();
        return;
    }

    const an = analyzeSchedule();
    if (e.target.closest('#downloadFestIcsBtn') && an.picked.length) {
        const ics = generateFestIcs(an.picked);
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `festival-schedule-${festDate}.ics`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
    }

    const copyBtn = e.target.closest('#copyFestBtn');
    if (copyBtn && an.picked.length) {
        const text = [
            `FESTIVAL POCKET SCHEDULE (${festDate})`,
            `Selected Sets: ${an.picked.length} | Clashes: ${an.clashes.length} | Tight Walks: ${an.tightWalks.length}`,
            '==================================================',
            ...an.picked.map(s => `• ${fmtTime(s.start)}–${fmtTime(s.end)}: ${s.artist} @ ${stageLabel(s.stage)}`),
            '(Planned via cgibsonlab.com/projects/festival-clash-planner/)'
        ].join('\n');
        try {
            await navigator.clipboard.writeText(text);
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
