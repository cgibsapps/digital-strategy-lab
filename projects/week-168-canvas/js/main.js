import {
    DAYS, CATEGORIES, buildPreset, loadWeek, saveWeek,
    addBlock, updateBlock, deleteBlock, computeMetrics,
    formatHour, jumpToWorkbenchModule, showToast, initEmbedMode, subscribeWeekSync
} from '/projects/the-168-lab/shared/week-store.js';
import { buildGoogleCalendarUrl, downloadIcs } from '/projects/the-168-lab/shared/calendar-export.js';
import { ANALOG_ANCHORS } from '/projects/week-168-canvas/js/data/presets.js';

initEmbedMode();

let weekState = loadWeek();
let activeMobileDay = 0;

const $ = (id) => document.getElementById(id);

// Populate start-time dropdown (5:00 AM to 11:30 PM in 30-min increments)
function populateStartTimes() {
    const sel = $('editStart');
    sel.innerHTML = '';
    for (let h = 5; h <= 23.5; h += 0.5) {
        const opt = document.createElement('option');
        opt.value = String(h);
        opt.textContent = formatHour(h);
        sel.appendChild(opt);
    }
}

function renderMetrics() {
    const m = computeMetrics(weekState);

    // Preset chips active highlight
    document.querySelectorAll('#presetChips .chip').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.preset === weekState.presetId);
    });

    $('sleepSlider').value = String(weekState.sleepHoursPerNight);
    $('sleepVal').textContent = `${weekState.sleepHoursPerNight}h (${m.sleepHrs}h/wk)`;

    $('kpiGrid').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Committed Load</div>
            <div class="kpi-val">${m.committedHrs}h</div>
            <div class="kpi-sub">${m.committedPct}% of waking week</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Passive Screen</div>
            <div class="kpi-val" style="color:${m.totals.screen >= 14 ? 'var(--amber)' : 'var(--ink)'}">${m.totals.screen}h</div>
            <div class="kpi-sub">${m.screenAnnualWakingDays} waking days / yr</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Intentional Analog</div>
            <div class="kpi-val" style="color:var(--sage)">${m.totals.analog}h</div>
            <div class="kpi-sub">Screen-free anchors</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Open Margin</div>
            <div class="kpi-val" style="color:${m.openMarginHrs < 12 ? 'var(--terra)' : 'var(--slate)'}">${m.openMarginHrs}h</div>
            <div class="kpi-sub">${m.overbookedHrs > 0 ? `+${m.overbookedHrs}h overbooked!` : 'Unscheduled breathing room'}</div>
        </div>
    `;

    const segs = [
        { label: 'Sleep', hrs: m.sleepHrs, color: '#64748B' },
        { label: 'Work', hrs: m.totals.work, color: '#334E68' },
        { label: 'Admin', hrs: m.totals.admin, color: '#78716C' },
        { label: 'Commitments', hrs: m.totals.commitment, color: '#B84A39' },
        { label: 'Screen Time', hrs: m.totals.screen, color: '#C27D28' },
        { label: 'Analog', hrs: m.totals.analog, color: '#2F6F5E' },
        { label: 'Open Margin', hrs: m.openMarginHrs, color: '#E4DDD0' }
    ];
    const denom = Math.max(168, m.scheduledTotal);

    $('stackedBar').innerHTML = segs
        .filter(s => s.hrs > 0)
        .map(s => `<div class="bar-seg" style="width:${((s.hrs / denom) * 100).toFixed(2)}%;background:${s.color};" title="${s.label}: ${s.hrs} hrs"></div>`)
        .join('');

    $('legendRow').innerHTML = segs
        .map(s => `<span class="legend-item"><span class="cat-dot" style="background:${s.color}"></span>${s.label} <strong class="mono">${s.hrs}h</strong></span>`)
        .join('');

    const vBox = $('verdictBox');
    vBox.className = `verdict-box ${m.zone}`;
    const pill = $('zonePill');
    pill.className = `status-pill ${m.zone}`;
    pill.textContent = m.zoneLabel;
    $('loadRatioLabel').textContent = `${m.scheduledTotal}h / 168h mapped`;
    $('zoneHeadline').textContent = m.zoneHeadline;

    const actBtn = $('zoneActionBtn');
    actBtn.textContent = m.nextCta;
    actBtn.dataset.targetModule = m.nextModule;
}

function renderWeekGrid() {
    // Mobile day switcher
    $('mobileDayTabs').innerHTML = DAYS.map(d => {
        const dayHrs = weekState.blocks
            .filter(b => b.day === d.id)
            .reduce((acc, b) => acc + (Number(b.duration) || 0), 0);
        return `<button type="button" class="chip ${d.id === activeMobileDay ? 'active' : ''}" data-mobile-day="${d.id}">${d.short} <span class="mono">${dayHrs.toFixed(1)}h</span></button>`;
    }).join('');

    $('weekGrid').innerHTML = DAYS.map(d => {
        const items = weekState.blocks
            .filter(b => b.day === d.id)
            .sort((a, b) => a.startHour - b.startHour);
        const dayHrs = items.reduce((acc, b) => acc + (Number(b.duration) || 0), 0);

        const cards = items.map(b => `
            <button type="button" class="block-card cat-${b.category}" data-edit-id="${b.id}">
                <span class="block-time">${formatHour(b.startHour)} · ${b.duration}h</span>
                <span class="block-title">${escapeHtml(b.title)}</span>
                <span class="block-meta">
                    <span>${CATEGORIES[b.category]?.short || b.category}</span>
                    <span>Joy ${b.joy || 3}/5</span>
                </span>
            </button>
        `).join('');

        return `
            <div class="day-col" data-day="${d.id}" data-mobile-hidden="${d.id !== activeMobileDay}">
                <div class="day-col-head">
                    <strong>${d.short}</strong>
                    <span class="day-hrs">${dayHrs.toFixed(1)}h</span>
                </div>
                ${cards || '<div style="font-size:0.76rem;color:var(--ink-soft);padding:8px 2px;">Wide open day</div>'}
                <button type="button" class="day-add-btn" data-add-day="${d.id}">+ Add to ${d.short}</button>
            </div>
        `;
    }).join('');
}

function renderAnalogCatalog() {
    $('analogGrid').innerHTML = ANALOG_ANCHORS.map(item => `
        <article class="analog-card">
            <span class="analog-tag">${item.tag} · ${item.duration}h</span>
            <h4>${item.title}</h4>
            <p>${item.notes}</p>
            <div style="margin-top:auto;display:flex;gap:6px;flex-wrap:wrap;padding-top:6px;">
                <button type="button" class="btn primary sm" data-add-analog="${item.id}">+ Add (${DAYS[item.bestDay].short} ${formatHour(item.bestHour)})</button>
            </div>
        </article>
    `).join('');
}

function escapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function openModal(block = null, defaultDay = 0) {
    const isNew = !block;
    $('modalTitle').textContent = isNew ? 'Add Weekly Activity Block' : 'Edit Weekly Block';
    $('editBlockId').value = isNew ? '' : block.id;
    $('editTitle').value = isNew ? '' : block.title;
    $('editCategory').value = isNew ? 'analog' : block.category;
    $('editDay').value = String(isNew ? defaultDay : block.day);
    $('editStart').value = String(isNew ? 18 : block.startHour);
    $('editDuration').value = String(isNew ? 1.5 : block.duration);
    $('editJoy').value = String(isNew ? 4 : (block.joy || 3));
    $('editConsequence').value = String(isNew ? 2 : (block.consequence || 3));
    $('editNotes').value = isNew ? '' : (block.notes || '');
    $('deleteBlockBtn').hidden = isNew;
    syncModalCalendarLinks();
    $('blockModal').hidden = false;
    $('editTitle').focus();
}

function getDraftModalBlock() {
    return {
        id: $('editBlockId').value || 'draft',
        title: $('editTitle').value.trim() || '168 Lab Activity',
        category: $('editCategory').value,
        day: Number($('editDay').value),
        startHour: Number($('editStart').value),
        duration: Number($('editDuration').value) || 1,
        joy: Number($('editJoy').value),
        consequence: Number($('editConsequence').value),
        notes: $('editNotes').value.trim()
    };
}

function syncModalCalendarLinks() {
    const draft = getDraftModalBlock();
    $('modalGcalBtn').href = buildGoogleCalendarUrl(draft, { recurring: true });
}

function closeModal() {
    $('blockModal').hidden = true;
}

function renderAll() {
    renderMetrics();
    renderWeekGrid();
}

// Event Wiring
$('presetChips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    weekState = saveWeek(buildPreset(btn.dataset.preset));
    renderAll();
    showToast(`Loaded "${btn.textContent}" week`);
});

$('sleepSlider').addEventListener('input', (e) => {
    weekState.sleepHoursPerNight = Number(e.target.value);
    weekState.presetId = 'custom';
    saveWeek(weekState);
    renderMetrics();
});

$('zoneActionBtn').addEventListener('click', (e) => {
    const target = e.currentTarget.dataset.targetModule;
    if (target) jumpToWorkbenchModule(target);
});

$('openAddModalBtn').addEventListener('click', () => openModal(null, activeMobileDay));
$('toggleAnalogDrawerBtn').addEventListener('click', () => {
    $('analogDrawer').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
$('jumpAnalogButtonBtn').addEventListener('click', () => jumpToWorkbenchModule('analog-button'));

function exportAllAnalog() {
    const analogBlocks = weekState.blocks.filter(b => b.category === 'analog');
    if (!analogBlocks.length) {
        showToast('Add at least one Analog block first!');
        return;
    }
    downloadIcs(analogBlocks, 'the-168-lab-analog-week.ics', { recurring: true, calendarName: 'The 168 Lab — Analog Week' });
    showToast(`Exported ${analogBlocks.length} analog block(s) to .ics`);
}
$('exportAnalogBtn').addEventListener('click', exportAllAnalog);
$('exportAllAnalogBtn').addEventListener('click', exportAllAnalog);

$('mobileDayTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mobile-day]');
    if (!btn) return;
    activeMobileDay = Number(btn.dataset.mobileDay);
    renderWeekGrid();
});

$('weekGrid').addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-id]');
    if (editBtn) {
        const blk = weekState.blocks.find(b => b.id === editBtn.dataset.editId);
        if (blk) openModal(blk);
        return;
    }
    const addBtn = e.target.closest('[data-add-day]');
    if (addBtn) {
        openModal(null, Number(addBtn.dataset.addDay));
    }
});

$('analogGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-analog]');
    if (!btn) return;
    const item = ANALOG_ANCHORS.find(a => a.id === btn.dataset.addAnalog);
    if (!item) return;
    const res = addBlock({
        title: item.title,
        category: 'analog',
        day: item.bestDay,
        startHour: item.bestHour,
        duration: item.duration,
        joy: 5,
        consequence: 1,
        notes: item.notes
    });
    weekState = res.state;
    weekState.presetId = 'custom';
    saveWeek(weekState);
    renderAll();
    showToast(`Added "${item.title}" to ${DAYS[item.bestDay].short} — click it anytime to edit!`);
});

$('closeModalBtn').addEventListener('click', closeModal);
$('blockModal').addEventListener('click', (e) => { if (e.target === $('blockModal')) closeModal(); });

['editTitle', 'editDay', 'editStart', 'editDuration', 'editNotes'].forEach(id => {
    $(id).addEventListener('input', syncModalCalendarLinks);
    $(id).addEventListener('change', syncModalCalendarLinks);
});

$('blockForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('editBlockId').value;
    const draft = getDraftModalBlock();
    if (id) {
        weekState = updateBlock(id, draft);
    } else {
        weekState = addBlock(draft).state;
    }
    weekState.presetId = 'custom';
    saveWeek(weekState);
    closeModal();
    renderAll();
    showToast(id ? 'Block updated across The 168 Lab' : 'Block added to your 168-hour week');
});

$('deleteBlockBtn').addEventListener('click', () => {
    const id = $('editBlockId').value;
    if (!id) return;
    weekState = deleteBlock(id);
    weekState.presetId = 'custom';
    saveWeek(weekState);
    closeModal();
    renderAll();
    showToast('Block removed from your week');
});

$('modalIcsBtn').addEventListener('click', () => {
    const draft = getDraftModalBlock();
    const safeName = draft.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36) || 'block';
    downloadIcs([draft], `168-lab-${safeName}.ics`, { recurring: true });
    showToast('Downloaded recurring .ics calendar file');
});

subscribeWeekSync((fresh) => {
    weekState = fresh;
    renderAll();
});

populateStartTimes();
renderAnalogCatalog();
renderAll();
