import {
    loadWeek, saveWeek, addBlock, computeMetrics,
    showToast, initEmbedMode, subscribeWeekSync
} from '/projects/the-168-lab/shared/week-store.js';
import { downloadIcs } from '/projects/the-168-lab/shared/calendar-export.js';
import { YES_PRESETS } from '/projects/yes-tradeoff-sim/js/data/yesPresets.js';

initEmbedMode();

let weekState = loadWeek();
let activePresetId = YES_PRESETS[0].id;
const cuts = { screen: 0, open: 0, commitment: 0, analog: 0, sleep: 0 };

const $ = (id) => document.getElementById(id);

function getTrueCost() {
    const stated = Number($('yesStated').value) || 0;
    const pct = Number($('yesOverhead').value) || 0;
    return Number((Math.round(stated * (1 + pct / 100) * 2) / 2).toFixed(1));
}

function renderPresets() {
    $('yesPresetChips').innerHTML = YES_PRESETS.map(p => `
        <button type="button" class="chip ${p.id === activePresetId ? 'active' : ''}" data-yes-preset="${p.id}">${p.title}</button>
    `).join('');
}

function renderBar(el, segs) {
    const total = Math.max(168, segs.reduce((s, x) => s + x.hrs, 0));
    el.innerHTML = segs
        .filter(s => s.hrs > 0)
        .map(s => `<div style="width:${((s.hrs / total) * 100).toFixed(2)}%;background:${s.color};" title="${s.label}: ${s.hrs.toFixed(1)}h"></div>`)
        .join('');
}

function renderAll() {
    const m = computeMetrics(weekState);
    const stated = Number($('yesStated').value);
    const pct = Number($('yesOverhead').value);
    const trueCost = getTrueCost();

    $('yesStatedVal').textContent = `${stated.toFixed(1)}h`;
    $('yesOverheadVal').textContent = `+${pct}%`;
    $('trueCostLabel').textContent = `${trueCost.toFixed(1)}h (${stated.toFixed(1)}h + ${(trueCost - stated).toFixed(1)}h friction)`;

    // Clamp cuts to real available hours
    const caps = {
        screen: m.totals.screen,
        open: m.openMarginHrs,
        commitment: m.totals.commitment,
        analog: m.totals.analog,
        sleep: Math.min(10.5, Math.max(0, m.sleepHrs - 38.5))
    };
    Object.keys(cuts).forEach(k => {
        if (cuts[k] > caps[k]) cuts[k] = Number(caps[k].toFixed(1));
    });

    const funded = Number((cuts.screen + cuts.open + cuts.commitment + cuts.analog + cuts.sleep).toFixed(1));
    const remaining = Number(Math.max(0, trueCost - funded).toFixed(1));
    const pctFunded = trueCost > 0 ? Math.min(100, Math.round((funded / trueCost) * 100)) : 100;

    $('fundedStatus').textContent = remaining === 0
        ? `100% Funded (${funded.toFixed(1)}h / ${trueCost.toFixed(1)}h)`
        : `${remaining.toFixed(1)}h Still Unfunded`;
    $('fundedStatus').style.color = remaining === 0 ? 'var(--sage)' : 'var(--terra)';

    const fill = $('meterFill');
    fill.style.width = `${pctFunded}%`;
    fill.style.background = cuts.sleep > 0 ? 'var(--terra)' : (remaining === 0 ? 'var(--sage)' : 'var(--amber)');

    const afterOpen = Number((m.openMarginHrs - cuts.open).toFixed(1));
    let verdict = '';
    if (remaining > 0) {
        verdict = `Drag ${remaining.toFixed(1)} more hours from the buckets below so you aren't pretending a week has 175 hours.`;
    } else if (cuts.sleep > 0) {
        verdict = `Warning: You're funding this by cutting ${cuts.sleep.toFixed(1)}h/wk of sleep (down to ${((m.sleepHrs - cuts.sleep)/7).toFixed(1)}h/night). That usually triggers burnout within 3 weeks.`;
    } else if (afterOpen < 12 && cuts.open > 0) {
        verdict = `Tight Squeeze: Your open breathing room drops to ${afterOpen}h/wk. Consider taking more from Screen Time or existing Commitments instead.`;
    } else {
        verdict = `Clean Trade! You funded ${trueCost.toFixed(1)}h honestly without touching sleep or starving your open margin.`;
    }
    $('tradeVerdict').textContent = verdict;

    const bucketDefs = [
        { key: 'screen', label: 'Trim Passive Screen Time (Cleanest Trade)', avail: caps.screen, warn: false },
        { key: 'open', label: 'Spend Unscheduled Open Margin', avail: caps.open, warn: afterOpen < 12 && cuts.open > 0 },
        { key: 'commitment', label: 'Drop / Shrink Existing Commitments', avail: caps.commitment, warn: false },
        { key: 'analog', label: 'Give Up Intentional Analog Time', avail: caps.analog, warn: cuts.analog > 0 },
        { key: 'sleep', label: 'Steal From Sleep (Burnout Risk!)', avail: caps.sleep, warn: cuts.sleep > 0 }
    ];

    $('fundingSliders').innerHTML = bucketDefs.map(b => `
        <div class="bucket-slider-row ${b.warn ? 'warn' : ''}">
            <div class="bucket-slider-head">
                <span>${b.label}</span>
                <span class="mono">−${cuts[b.key].toFixed(1)}h <span style="color:var(--ink-soft);font-weight:400;">/ ${b.avail.toFixed(1)}h avail</span></span>
            </div>
            <input type="range" min="0" max="${b.avail.toFixed(1)}" step="0.5" value="${cuts[b.key]}" data-cut-key="${b.key}" ${b.avail === 0 ? 'disabled' : ''}>
        </div>
    `).join('');

    $('commitYesBtn').disabled = remaining > 0;

    // Render Before & After Bars
    $('beforeSummary').textContent = `Open Margin: ${m.openMarginHrs}h · Screen: ${m.totals.screen}h`;
    renderBar($('beforeBar'), [
        { label: 'Sleep', hrs: m.sleepHrs, color: '#64748B' },
        { label: 'Work+Admin', hrs: m.totals.work + m.totals.admin, color: '#334E68' },
        { label: 'Commitments', hrs: m.totals.commitment, color: '#B84A39' },
        { label: 'Screen', hrs: m.totals.screen, color: '#C27D28' },
        { label: 'Analog', hrs: m.totals.analog, color: '#2F6F5E' },
        { label: 'Open', hrs: m.openMarginHrs, color: '#E4DDD0' }
    ]);

    $('afterSummary').textContent = `Open Margin: ${afterOpen}h · New Yes: +${trueCost}h`;
    renderBar($('afterBar'), [
        { label: 'Sleep', hrs: Math.max(0, m.sleepHrs - cuts.sleep), color: '#64748B' },
        { label: 'Work+Admin', hrs: m.totals.work + m.totals.admin, color: '#334E68' },
        { label: 'Commitments', hrs: Math.max(0, m.totals.commitment - cuts.commitment), color: '#B84A39' },
        { label: 'New Yes', hrs: trueCost, color: '#6B4E71' },
        { label: 'Screen', hrs: Math.max(0, m.totals.screen - cuts.screen), color: '#C27D28' },
        { label: 'Analog', hrs: Math.max(0, m.totals.analog - cuts.analog), color: '#2F6F5E' },
        { label: 'Open', hrs: afterOpen, color: '#E4DDD0' }
    ]);

    const title = $('yesTitle').value.trim() || 'this';
    $('noScriptBox').innerHTML = `<strong>If the trade-off isn&rsquo;t worth it — ready-to-send &ldquo;No&rdquo;:</strong><br>&ldquo;Thank you so much for thinking of me for ${escapeHtml(title)}. I checked my actual weekly hours honestly and I don&rsquo;t have the ~${trueCost.toFixed(1)} hrs/week it deserves without dropping balls elsewhere, so I&rsquo;m going to pass for now.&rdquo;`;
}

function escapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function trimBlocksByCategory(state, category, hoursToTrim) {
    let left = hoursToTrim;
    if (left <= 0) return state;
    const targets = state.blocks
        .filter(b => b.category === category)
        .sort((a, b) => (a.joy || 3) - (b.joy || 3)); // trim lowest joy first
    for (const blk of targets) {
        if (left <= 0) break;
        if (blk.duration <= left) {
            left = Number((left - blk.duration).toFixed(1));
            state.blocks = state.blocks.filter(x => x.id !== blk.id);
        } else {
            blk.duration = Number((blk.duration - left).toFixed(1));
            left = 0;
        }
    }
    return state;
}

$('yesPresetChips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-yes-preset]');
    if (!btn) return;
    const p = YES_PRESETS.find(x => x.id === btn.dataset.yesPreset);
    if (!p) return;
    activePresetId = p.id;
    $('yesTitle').value = p.title;
    $('yesStated').value = String(p.statedHrs);
    $('yesOverhead').value = String(p.overheadPct);
    $('yesDay').value = String(p.day);
    Object.keys(cuts).forEach(k => { cuts[k] = 0; });
    renderPresets();
    renderAll();
});

['yesTitle', 'yesStated', 'yesOverhead', 'yesDay', 'yesCategory'].forEach(id => {
    $(id).addEventListener('input', renderAll);
    $(id).addEventListener('change', renderAll);
});

$('fundingSliders').addEventListener('input', (e) => {
    const sl = e.target.closest('[data-cut-key]');
    if (!sl) return;
    cuts[sl.dataset.cutKey] = Number(sl.value);
    renderAll();
});

$('autoFundSmartBtn').addEventListener('click', () => {
    const m = computeMetrics(weekState);
    let need = getTrueCost();
    Object.keys(cuts).forEach(k => { cuts[k] = 0; });

    // Priority order: Screen -> Open Margin (keeping >=14h floor) -> Commitments -> Analog -> remaining Open
    const takeFrom = (key, maxAvail) => {
        const take = Math.min(need, Math.max(0, maxAvail));
        cuts[key] = Number((Math.round(take * 2) / 2).toFixed(1));
        need = Number(Math.max(0, need - cuts[key]).toFixed(1));
    };

    takeFrom('screen', m.totals.screen);
    takeFrom('open', Math.max(0, m.openMarginHrs - 14));
    takeFrom('commitment', m.totals.commitment);
    takeFrom('analog', m.totals.analog);
    takeFrom('open', Math.max(0, m.openMarginHrs - cuts.open));
    renderAll();
});

$('commitYesBtn').addEventListener('click', () => {
    const trueCost = getTrueCost();
    const title = $('yesTitle').value.trim() || 'New Commitment';
    const day = Number($('yesDay').value);
    const category = $('yesCategory').value;

    // Apply trims honestly to WeekStore
    weekState = loadWeek();
    trimBlocksByCategory(weekState, 'screen', cuts.screen);
    trimBlocksByCategory(weekState, 'commitment', cuts.commitment);
    trimBlocksByCategory(weekState, 'analog', cuts.analog);
    if (cuts.sleep > 0) {
        weekState.sleepHoursPerNight = Number(Math.max(5, weekState.sleepHoursPerNight - cuts.sleep / 7).toFixed(1));
    }
    weekState.presetId = 'custom';
    saveWeek(weekState);

    const added = addBlock({
        title,
        category,
        day,
        startHour: 18.5,
        duration: trueCost,
        joy: 4,
        consequence: 3,
        notes: `Funded honestly in The 168 Lab Yes Simulator (${trueCost}h true weekly cost).`
    });
    weekState = added.state;
    downloadIcs([added.block], `168-lab-yes-${day}.ics`, { recurring: true });
    Object.keys(cuts).forEach(k => { cuts[k] = 0; });
    renderAll();
    showToast(`Locked in "${title}" (${trueCost}h) & exported .ics!`);
});

$('copyNoBtn').addEventListener('click', async () => {
    const title = $('yesTitle').value.trim() || 'this';
    const trueCost = getTrueCost();
    const msg = `Thank you so much for thinking of me for ${title}. I checked my actual weekly hours honestly and I don't have the ~${trueCost.toFixed(1)} hrs/week it deserves without dropping balls elsewhere, so I'm going to pass for now.`;
    try {
        await navigator.clipboard.writeText(msg);
        showToast('Polite "No" copied to clipboard');
    } catch {
        showToast('Copied text ready in the box below');
    }
});

subscribeWeekSync((fresh) => {
    weekState = fresh;
    renderAll();
});

renderPresets();
renderAll();
