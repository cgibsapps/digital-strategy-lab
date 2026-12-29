import {
    DAYS, addBlock, formatHour, showToast, initEmbedMode
} from '/projects/the-168-lab/shared/week-store.js';
import { buildGoogleCalendarUrl, downloadIcs } from '/projects/the-168-lab/shared/calendar-export.js';
import { DEFAULT_TABS, DEFAULT_ERRANDS } from '/projects/open-tabs-batcher/js/data/clutterSeeds.js';

initEmbedMode();

const TABS_KEY = 'the_168_lab_open_tabs_v1';
let tabs = loadTabs();
let errands = DEFAULT_ERRANDS.map(e => ({ ...e }));

let blitzSec = 600;
let blitzRunning = false;
let blitzInterval = null;

const $ = (id) => document.getElementById(id);

function loadTabs() {
    try {
        const raw = localStorage.getItem(TABS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length) return parsed;
        }
    } catch { /* ignore */ }
    return DEFAULT_TABS.map(t => ({ ...t }));
}

function saveTabs() {
    try { localStorage.setItem(TABS_KEY, JSON.stringify(tabs)); } catch { /* ignore */ }
}

function escapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderTabs() {
    const unsorted = tabs.filter(t => t.tray === 'unsorted');
    const ramPct = tabs.length ? Math.round((unsorted.length / Math.max(8, tabs.length)) * 100) : 0;

    $('ramPctLabel').textContent = `${ramPct}% (${unsorted.length} open)`;
    const fill = $('ramFill');
    fill.style.width = `${Math.min(100, ramPct)}%`;
    fill.style.background = ramPct > 60 ? 'var(--terra)' : ramPct > 25 ? 'var(--amber)' : 'var(--sage)';
    $('ramNote').textContent = unsorted.length === 0
        ? 'Zero open mental loops! Every task has a real home or an honest delete.'
        : 'Unsorted tasks quietly drain focus even when your calendar looks empty. Give each one a tray.';

    $('unsortedList').innerHTML = unsorted.length
        ? unsorted.map(t => `
            <div class="tab-item">
                <div>
                    <div class="tab-item-text">${escapeHtml(t.text)}</div>
                    <div class="tab-item-mins">~${t.mins} min</div>
                </div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    <button type="button" class="btn primary sm" data-sort-id="${t.id}" data-tray="blitz">10m Blitz</button>
                    <button type="button" class="btn amber sm" data-sort-id="${t.id}" data-tray="batch">Batch</button>
                    <button type="button" class="btn sm" data-sort-id="${t.id}" data-tray="park">Park</button>
                    <button type="button" class="btn terra sm" data-sort-id="${t.id}" data-tray="delete">Delete</button>
                </div>
            </div>
        `).join('')
        : `<div style="padding:12px;background:var(--sage-bg);border-radius:8px;font-size:0.85rem;color:var(--sage);font-weight:600;margin-bottom:10px;">All open tabs triaged! Add more anytime above.</div>`;

    const trayDefs = [
        { key: 'blitz', title: '10-Min Blitz', sub: 'Knock out now' },
        { key: 'batch', title: 'Sent to Power Block', sub: 'Auto-added right →' },
        { key: 'park', title: 'Parked (Next Month)', sub: 'Out of head, no guilt' },
        { key: 'delete', title: 'Honest Delete', sub: 'Admit you will skip it' }
    ];

    $('trayGrid').innerHTML = trayDefs.map(tr => {
        const list = tabs.filter(t => t.tray === tr.key);
        return `
            <div class="tray-card ${tr.key}">
                <h3><span>${tr.title}</span><span class="mono">${list.length}</span></h3>
                ${list.length
                    ? list.map(t => `
                        <div class="tray-mini-item">
                            <span>${escapeHtml(t.text)}</span>
                            <button type="button" class="btn ghost sm" style="padding:2px 6px;" data-undo-id="${t.id}" title="Move back to unsorted">&crarr;</button>
                        </div>
                    `).join('')
                    : `<div style="font-size:0.75rem;color:var(--ink-soft);">${tr.sub}</div>`
                }
            </div>
        `;
    }).join('');
}

function getBatchMetrics() {
    const activeErrands = errands.filter(e => e.active);
    const batchedTabs = tabs.filter(t => t.tray === 'batch');
    const errandMins = activeErrands.reduce((s, e) => s + e.mins, 0);
    const tabMins = batchedTabs.reduce((s, t) => s + t.mins, 0);
    const rawMins = errandMins + tabMins;

    const fragDays = Number($('fragDaysSlider').value) || 5;
    // Context-switching & startup/wrap-up overhead (~18 min per fragmented day vs 15 min once when batched)
    const fragTax = fragDays * 18;
    const batchedTax = rawMins > 0 ? 15 : 0;

    const fragTotalMins = rawMins + fragTax;
    const batchTotalMins = rawMins + batchedTax;
    const savedPerWeekMins = Math.max(0, fragTotalMins - batchTotalMins);
    const savedPerMonthHrs = Number(((savedPerWeekMins * 4.33) / 60).toFixed(1));
    const powerBlockHrs = Math.max(0.5, Number((Math.ceil((batchTotalMins / 60) * 2) / 2).toFixed(1)));

    const checklist = [
        ...activeErrands.map(e => e.name),
        ...batchedTabs.map(t => t.text)
    ];

    return {
        rawMins, fragDays, fragTax, batchedTax,
        fragTotalMins, batchTotalMins, savedPerWeekMins, savedPerMonthHrs,
        powerBlockHrs, checklist
    };
}

function renderBatcher() {
    const batchedTabs = tabs.filter(t => t.tray === 'batch');
    $('errandList').innerHTML = errands.map(e => `
        <label class="errand-row">
            <span style="display:flex;align-items:center;gap:8px;">
                <input type="checkbox" data-errand-id="${e.id}" ${e.active ? 'checked' : ''}>
                <strong>${escapeHtml(e.name)}</strong>
            </span>
            <span class="mono" style="color:var(--ink-muted);">${e.mins}m</span>
        </label>
    `).join('') + (batchedTabs.length
        ? `<div style="font-size:0.78rem;color:var(--amber);font-weight:700;margin:6px 0 2px;">+ ${batchedTabs.length} item(s) promoted from Open Tabs (${batchedTabs.reduce((s,t)=>s+t.mins,0)}m)</div>`
        : '');

    const bm = getBatchMetrics();
    $('fragDaysVal').textContent = `${bm.fragDays} separate day${bm.fragDays > 1 ? 's' : ''}/wk`;

    const maxM = Math.max(60, bm.fragTotalMins);
    const wWork = (bm.rawMins / maxM) * 260;
    const wFragTax = (bm.fragTax / maxM) * 260;
    const wBatchTax = (bm.batchedTax / maxM) * 260;

    $('switchSvgWrap').innerHTML = `
        <svg class="switch-svg" viewBox="0 0 360 112" role="img" aria-label="Comparison of fragmented errands versus one batched Power Block">
            <text x="12" y="20" font-size="10" font-weight="700" fill="#1C2228">Fragmented (${bm.fragDays} pings/wk): ${(bm.fragTotalMins/60).toFixed(1)}h total</text>
            <rect x="12" y="26" width="${wWork.toFixed(1)}" height="18" rx="4" fill="#334E68"/>
            <rect x="${(12 + wWork).toFixed(1)}" y="26" width="${wFragTax.toFixed(1)}" height="18" rx="4" fill="#B84A39"/>
            <text x="${(16 + wWork + wFragTax).toFixed(1)}" y="39" font-size="9" font-weight="700" fill="#B84A39">+${bm.fragTax}m tax</text>

            <text x="12" y="68" font-size="10" font-weight="700" fill="#2F6F5E">1 Batched Power Block: ${(bm.batchTotalMins/60).toFixed(1)}h total</text>
            <rect x="12" y="74" width="${wWork.toFixed(1)}" height="18" rx="4" fill="#2F6F5E"/>
            <rect x="${(12 + wWork).toFixed(1)}" y="74" width="${wBatchTax.toFixed(1)}" height="18" rx="4" fill="#C27D28"/>
            <text x="${(16 + wWork + wBatchTax).toFixed(1)}" y="87" font-size="9" font-weight="700" fill="#2F6F5E">Saves ${bm.savedPerWeekMins}m/wk</text>
        </svg>
    `;

    $('batchKpis').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Power Block Size</div>
            <div class="kpi-val">${bm.powerBlockHrs}h</div>
            <div class="kpi-sub">${bm.checklist.length} tasks bundled</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Switch Tax Saved</div>
            <div class="kpi-val" style="color:var(--sage)">+${bm.savedPerMonthHrs}h/mo</div>
            <div class="kpi-sub">${bm.savedPerWeekMins} min saved weekly</div>
        </div>
    `;

    const draft = buildPowerBlockDraft(bm);
    $('batchGcalBtn').href = buildGoogleCalendarUrl(draft, { recurring: true });
}

function buildPowerBlockDraft(bm) {
    return {
        id: 'power_block',
        title: 'Weekly Life-Admin Power Block',
        category: 'admin',
        day: Number($('batchDay').value),
        startHour: Number($('batchStart').value),
        duration: bm.powerBlockHrs,
        joy: 3,
        consequence: 5,
        notes: 'Batched checklist: ' + bm.checklist.join(' · ')
    };
}

function updateTimerDisplay() {
    const m = Math.floor(blitzSec / 60);
    const s = blitzSec % 60;
    $('blitzTimer').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Events
$('addTabForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('tabInput').value.trim();
    const mins = Math.max(2, Number($('tabMins').value) || 10);
    if (!text) return;
    tabs.unshift({ id: `t_${Date.now()}`, text, mins, tray: 'unsorted' });
    saveTabs();
    $('tabInput').value = '';
    renderTabs();
    renderBatcher();
});

$('unsortedList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sort-id]');
    if (!btn) return;
    const item = tabs.find(t => t.id === btn.dataset.sortId);
    if (!item) return;
    item.tray = btn.dataset.tray;
    saveTabs();
    renderTabs();
    renderBatcher();
});

$('trayGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-undo-id]');
    if (!btn) return;
    const item = tabs.find(t => t.id === btn.dataset.undoId);
    if (!item) return;
    item.tray = 'unsorted';
    saveTabs();
    renderTabs();
    renderBatcher();
});

$('resetTabsBtn').addEventListener('click', () => {
    tabs = DEFAULT_TABS.map(t => ({ ...t }));
    saveTabs();
    renderTabs();
    renderBatcher();
});

$('blitzStartBtn').addEventListener('click', () => {
    if (blitzRunning) {
        clearInterval(blitzInterval);
        blitzRunning = false;
        $('blitzStartBtn').textContent = 'Resume';
        return;
    }
    blitzRunning = true;
    $('blitzStartBtn').textContent = 'Pause';
    blitzInterval = setInterval(() => {
        if (blitzSec <= 0) {
            clearInterval(blitzInterval);
            blitzRunning = false;
            $('blitzStartBtn').textContent = 'Done!';
            showToast('10-Minute Blitz complete!');
            return;
        }
        blitzSec--;
        updateTimerDisplay();
    }, 1000);
});

$('blitzResetBtn').addEventListener('click', () => {
    clearInterval(blitzInterval);
    blitzRunning = false;
    blitzSec = 600;
    $('blitzStartBtn').textContent = 'Start';
    updateTimerDisplay();
});

$('errandList').addEventListener('change', (e) => {
    const cb = e.target.closest('[data-errand-id]');
    if (!cb) return;
    const err = errands.find(x => x.id === cb.dataset.errandId);
    if (err) err.active = cb.checked;
    renderBatcher();
});

['fragDaysSlider', 'batchDay', 'batchStart'].forEach(id => {
    $(id).addEventListener('input', renderBatcher);
    $(id).addEventListener('change', renderBatcher);
});

$('slotBatchBtn').addEventListener('click', () => {
    const bm = getBatchMetrics();
    const draft = buildPowerBlockDraft(bm);
    addBlock(draft);
    showToast(`Added ${bm.powerBlockHrs}h Power Block on ${DAYS[draft.day].full} at ${formatHour(draft.startHour)}`);
});

$('exportBatchIcsBtn').addEventListener('click', () => {
    const bm = getBatchMetrics();
    const draft = buildPowerBlockDraft(bm);
    downloadIcs([draft], '168-lab-admin-power-block.ics', { recurring: true, calendarName: 'The 168 Lab — Admin Power Block' });
    showToast('Downloaded recurring Admin Power Block (.ics)');
});

updateTimerDisplay();
renderTabs();
renderBatcher();
