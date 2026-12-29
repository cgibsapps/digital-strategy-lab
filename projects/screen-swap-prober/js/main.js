import {
    DAYS, loadWeek, saveWeek, addBlock, updateBlock,
    computeMetrics, formatHour, jumpToWorkbenchModule,
    showToast, initEmbedMode, subscribeWeekSync
} from '/projects/the-168-lab/shared/week-store.js';
import { buildGoogleCalendarUrl, downloadIcs } from '/projects/the-168-lab/shared/calendar-export.js';
import { TRIGGER_LABELS, INTEREST_DOMAINS, REPLACEMENTS } from '/projects/screen-swap-prober/js/data/replacements.js';

initEmbedMode();

let weekState = loadWeek();
let selectedScreenId = null;
const prefs = {
    energy: 'low',
    mode: 'any',
    cost: 'any',
    domains: new Set(['cooking', 'music', 'reading'])
};

const $ = (id) => document.getElementById(id);

function getScreenBlocks() {
    return weekState.blocks
        .filter(b => b.category === 'screen')
        .sort((a, b) => (a.day - b.day) || (a.startHour - b.startHour));
}

function renderDividend() {
    const m = computeMetrics(weekState);
    const scrHrs = m.totals.screen;
    const daysYr = m.screenAnnualWakingDays;
    const halfSaved = Number(((scrHrs * 0.5 * 52) / 16).toFixed(1));

    $('dividendHeadline').textContent = `${scrHrs} hrs/wk in passive screens (${daysYr} waking days / year)`;
    $('dividendSub').textContent = scrHrs > 0
        ? `Reclaiming just half of that (${(scrHrs * 0.5).toFixed(1)} hrs/wk) hands you back ${halfSaved} full 16-hour waking days every year.`
        : 'Zero passive screen blocks logged! Your week is wide open for intentional analog living.';

    // Render 52-square year strip (each square = 1 waking day, highlighted up to 52)
    const filled = Math.min(52, Math.round(daysYr));
    const cols = 13;
    let rects = '';
    for (let i = 0; i < 52; i++) {
        const x = (i % cols) * 24 + 4;
        const y = Math.floor(i / cols) * 20 + 4;
        const fill = i < filled ? '#C27D28' : '#D5E5DF';
        rects += `<rect x="${x}" y="${y}" width="18" height="14" rx="3" fill="${fill}" />`;
    }
    $('dividendSvgWrap').innerHTML = `
        <svg class="year-blocks-svg" viewBox="0 0 320 86" role="img" aria-label="${filled} waking days per year spent on passive screens">
            ${rects}
        </svg>
        <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-muted);text-align:right;margin-top:2px;">Each amber tile = 1 full 16-hr waking day / yr</div>
    `;
}

function renderScreenWindows() {
    const blocks = getScreenBlocks();
    if (!blocks.length) {
        selectedScreenId = null;
        $('screenWindowList').innerHTML = `
            <div style="padding:14px;background:var(--paper);border:1px dashed var(--line-strong);border-radius:8px;font-size:0.86rem;color:var(--ink-muted);">
                No passive screen-time blocks are currently on your 168-Hour Canvas. Click <strong>+ Add Screen Block</strong> above if you want to test swapping a scroll window, or jump to Tab 01 to inspect your week.
            </div>
        `;
        return;
    }

    if (!selectedScreenId || !blocks.some(b => b.id === selectedScreenId)) {
        selectedScreenId = blocks[0].id;
    }

    $('screenWindowList').innerHTML = blocks.map(b => {
        const trig = b.trigger || (b.startHour >= 21 ? 'late-night' : b.startHour < 10 ? 'morning-bed' : 'post-work');
        const active = b.id === selectedScreenId;
        return `
            <div class="scroll-item ${active ? 'selected' : ''}" data-select-screen="${b.id}">
                <div>
                    <div class="scroll-item-title">${escapeHtml(b.title)}</div>
                    <div class="scroll-item-meta">${DAYS[b.day].full} · ${formatHour(b.startHour)} · ${b.duration}h</div>
                </div>
                <select class="trigger-sel" data-trigger-id="${b.id}" aria-label="Scroll trigger" style="padding:5px 8px;border:1px solid var(--line-strong);border-radius:6px;background:#fff;font-size:0.78rem;">
                    ${Object.entries(TRIGGER_LABELS).map(([k, lbl]) => `<option value="${k}" ${trig === k ? 'selected' : ''}>${lbl}</option>`).join('')}
                </select>
            </div>
        `;
    }).join('');
}

function renderDomainChips() {
    $('domainChips').innerHTML = INTEREST_DOMAINS.map(d => `
        <button type="button" class="chip ${prefs.domains.has(d.id) ? 'active' : ''}" data-domain="${d.id}">${d.label}</button>
    `).join('');
}

function scoreAndRenderMatches() {
    const blocks = getScreenBlocks();
    const target = blocks.find(b => b.id === selectedScreenId) || null;
    const targetTrigger = target
        ? (target.trigger || (target.startHour >= 21 ? 'late-night' : target.startHour < 10 ? 'morning-bed' : 'post-work'))
        : 'post-work';

    $('targetWindowBanner').textContent = target
        ? `Targeting: "${target.title}" (${DAYS[target.day].short} at ${formatHour(target.startHour)}, ${target.duration}h · ${TRIGGER_LABELS[targetTrigger] || 'Screen Drift'})`
        : 'No screen window selected — clicking "Add to Week" will add the activity to Saturday morning.';

    const scored = REPLACEMENTS.map(item => {
        let score = 0;
        if (item.energy === prefs.energy) score += 35;
        else if (prefs.energy === 'medium') score += 18;
        if (prefs.mode === 'any' || item.mode === prefs.mode) score += 20;
        if (prefs.cost === 'any' || item.cost === 'free') score += 15;
        if (prefs.domains.size === 0 || prefs.domains.has(item.domain)) score += 22;
        if (item.triggers.includes(targetTrigger)) score += 18;
        return { ...item, score };
    })
    .filter(item => prefs.cost === 'any' || item.cost === 'free')
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

    $('matchGrid').innerHTML = scored.map(item => {
        const previewBlock = target
            ? { title: item.title, day: target.day, startHour: target.startHour, duration: Math.min(target.duration, item.duration), notes: item.notes }
            : { title: item.title, day: 5, startHour: 10, duration: item.duration, notes: item.notes };
        const gcalUrl = buildGoogleCalendarUrl(previewBlock, { recurring: true });
        return `
            <article class="match-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span class="match-score">${Math.min(99, item.score)}% Window Fit · ${item.duration}h</span>
                    <span class="mono" style="font-size:0.7rem;color:var(--ink-soft);text-transform:uppercase;">${item.cost === 'free' ? '$0' : '$5-$20'} · ${item.energy}</span>
                </div>
                <h4>${item.title}</h4>
                <p>${item.notes}</p>
                <div style="margin-top:auto;padding-top:8px;display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn primary sm" data-swap-id="${item.id}">${target ? 'Swap Into Window' : '+ Add to Week'}</button>
                    <button type="button" class="btn sm" data-ics-id="${item.id}">.ics</button>
                    <a href="${gcalUrl}" target="_blank" rel="noopener" class="btn sm">GCal &#8599;</a>
                </div>
            </article>
        `;
    }).join('');
}

function escapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderAll() {
    renderDividend();
    renderScreenWindows();
    renderDomainChips();
    scoreAndRenderMatches();
}

// Event Listeners
$('screenWindowList').addEventListener('click', (e) => {
    if (e.target.closest('.trigger-sel')) return;
    const item = e.target.closest('[data-select-screen]');
    if (!item) return;
    selectedScreenId = item.dataset.selectScreen;
    const blk = weekState.blocks.find(b => b.id === selectedScreenId);
    if (blk && blk.startHour >= 21) {
        prefs.energy = 'low';
        document.querySelectorAll('#energyChips .chip').forEach(c => c.classList.toggle('active', c.dataset.energy === 'low'));
    }
    renderScreenWindows();
    scoreAndRenderMatches();
});

$('screenWindowList').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-trigger-id]');
    if (!sel) return;
    weekState = updateBlock(sel.dataset.triggerId, { trigger: sel.value });
    scoreAndRenderMatches();
});

$('quickAddScreenBtn').addEventListener('click', () => {
    const res = addBlock({
        title: 'Evening Phone & Feeds Window',
        category: 'screen',
        day: 1,
        startHour: 20,
        duration: 2,
        joy: 1,
        consequence: 1,
        trigger: 'post-work'
    });
    weekState = res.state;
    selectedScreenId = res.block.id;
    renderAll();
    showToast('Added a 2h screen window to test swapping');
});

$('energyChips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-energy]');
    if (!btn) return;
    prefs.energy = btn.dataset.energy;
    document.querySelectorAll('#energyChips .chip').forEach(c => c.classList.toggle('active', c === btn));
    scoreAndRenderMatches();
});

$('modeChips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mode]');
    if (!btn) return;
    prefs.mode = btn.dataset.mode;
    document.querySelectorAll('#modeChips .chip').forEach(c => c.classList.toggle('active', c === btn));
    scoreAndRenderMatches();
});

$('costChips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cost]');
    if (!btn) return;
    prefs.cost = btn.dataset.cost;
    document.querySelectorAll('#costChips .chip').forEach(c => c.classList.toggle('active', c === btn));
    scoreAndRenderMatches();
});

$('domainChips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-domain]');
    if (!btn) return;
    const dom = btn.dataset.domain;
    if (prefs.domains.has(dom)) prefs.domains.delete(dom);
    else prefs.domains.add(dom);
    renderDomainChips();
    scoreAndRenderMatches();
});

$('matchGrid').addEventListener('click', (e) => {
    const swapBtn = e.target.closest('[data-swap-id]');
    if (swapBtn) {
        const rep = REPLACEMENTS.find(r => r.id === swapBtn.dataset.swapId);
        if (!rep) return;
        const target = weekState.blocks.find(b => b.id === selectedScreenId);
        if (target) {
            const swapDur = Math.min(target.duration, rep.duration);
            const leftover = Number((target.duration - swapDur).toFixed(1));
            if (leftover >= 0.5) {
                // Trim screen block & insert analog block at the start of the window
                updateBlock(target.id, {
                    startHour: Number((target.startHour + swapDur).toFixed(1)),
                    duration: leftover
                });
                weekState = addBlock({
                    title: rep.title,
                    category: 'analog',
                    day: target.day,
                    startHour: target.startHour,
                    duration: swapDur,
                    joy: 5,
                    consequence: 1,
                    notes: rep.notes
                }).state;
            } else {
                // Full 1-for-1 replacement
                weekState = updateBlock(target.id, {
                    title: rep.title,
                    category: 'analog',
                    joy: 5,
                    consequence: 1,
                    notes: rep.notes
                });
            }
            weekState.presetId = 'custom';
            saveWeek(weekState);
            showToast(`Swapped ${swapDur}h of screen drift → "${rep.title}"!`);
        } else {
            weekState = addBlock({
                title: rep.title,
                category: 'analog',
                day: 5,
                startHour: 10,
                duration: rep.duration,
                joy: 5,
                consequence: 1,
                notes: rep.notes
            }).state;
            showToast(`Added "${rep.title}" to Saturday morning`);
        }
        renderAll();
        return;
    }

    const icsBtn = e.target.closest('[data-ics-id]');
    if (icsBtn) {
        const rep = REPLACEMENTS.find(r => r.id === icsBtn.dataset.icsId);
        if (!rep) return;
        const target = weekState.blocks.find(b => b.id === selectedScreenId);
        const blk = target
            ? { id: rep.id, title: rep.title, day: target.day, startHour: target.startHour, duration: Math.min(target.duration, rep.duration), notes: rep.notes }
            : { id: rep.id, title: rep.title, day: 5, startHour: 10, duration: rep.duration, notes: rep.notes };
        downloadIcs([blk], `168-lab-swap-${rep.id}.ics`, { recurring: true });
        showToast('Downloaded .ics swap block');
    }
});

$('jumpDietBtn').addEventListener('click', () => jumpToWorkbenchModule('anti-algorithm-learning-diet'));
$('jumpCanvasBtn').addEventListener('click', () => jumpToWorkbenchModule('week-168-canvas'));

subscribeWeekSync((fresh) => {
    weekState = fresh;
    renderAll();
});

renderAll();
