import {
    DAYS, buildPreset, loadWeek, saveWeek, addBlock, updateBlock, deleteBlock,
    computeMetrics, formatHour, jumpToWorkbenchModule, showToast, initEmbedMode, subscribeWeekSync
} from '/projects/the-168-lab/shared/week-store.js';
import { generateExitScript } from '/projects/priority-joy-pruner/js/data/exitScripts.js';

initEmbedMode();

let weekState = loadWeek();
let duelScores = {};
let duelPairs = [];
let duelIdx = 0;
let reclaimedHrsSession = 0;
let lastPruned = null; // { title, action }
let activeTone = 'warm';

const $ = (id) => document.getElementById(id);

function getRankableBlocks() {
    // Include commitments, non-core work overflow, and admin items (skip sleep & coreWork)
    return weekState.blocks.filter(b =>
        b.category === 'commitment' ||
        (b.category === 'work' && !b.coreWork) ||
        b.category === 'admin'
    );
}

function buildDuelPairs() {
    const items = getRankableBlocks();
    duelScores = {};
    items.forEach(i => { duelScores[i.id] = 0; });
    const pairs = [];
    for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
            pairs.push([items[i].id, items[j].id]);
        }
    }
    // Keep duel brisk (cap at 10 balanced matchups)
    for (let i = pairs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    duelPairs = pairs.slice(0, Math.min(10, pairs.length));
    duelIdx = 0;
}

function classifyQuadrant(b) {
    const joy = Number(b.joy || 3);
    const cons = Number(b.consequence || 3);
    if (joy <= 2 && cons <= 2) return { key: 'zombie', label: 'Zombie Commitment' };
    if (joy >= 3 && cons >= 3) return { key: 'protect', label: 'Keep & Protect' };
    if (joy >= 3 && cons <= 2) return { key: 'fuel', label: 'Pure Fuel' };
    return { key: 'friction', label: 'Necessary Friction' };
}

function renderKpis() {
    const m = computeMetrics(weekState);
    const items = getRankableBlocks();
    const zombies = items.filter(b => classifyQuadrant(b).key === 'zombie');
    const zombieHrs = zombies.reduce((s, b) => s + (Number(b.duration) || 0), 0);

    $('pruneKpis').innerHTML = `
        <div class="kpi-card">
            <div class="kpi-label">Current Busyness</div>
            <div class="kpi-val" style="font-size:1.05rem;"><span class="status-pill ${m.zone}">${m.zoneLabel}</span></div>
            <div class="kpi-sub">${m.committedPct}% waking load · ${m.openMarginHrs}h open</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Zombie Commitments</div>
            <div class="kpi-val" style="color:${zombies.length ? 'var(--terra)' : 'var(--sage)'}">${zombies.length} (${zombieHrs.toFixed(1)}h)</div>
            <div class="kpi-sub">Low joy + low cost to drop</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Hours Reclaimed</div>
            <div class="kpi-val" style="color:var(--sage)">+${reclaimedHrsSession.toFixed(1)}h/wk</div>
            <div class="kpi-sub">${(reclaimedHrsSession * 52).toFixed(0)} hrs handed back / yr</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Rankable Blocks</div>
            <div class="kpi-val">${items.length}</div>
            <div class="kpi-sub">Excluding sleep &amp; core work</div>
        </div>
    `;
}

function renderDuel() {
    const items = getRankableBlocks();
    if (items.length < 2) {
        $('duelProgress').textContent = 'Add at least 2 commitments below to run head-to-head priority duels.';
        $('duelStage').innerHTML = `<div style="padding:14px;background:var(--paper);border-radius:8px;font-size:0.86rem;color:var(--ink-muted);">You have fewer than 2 non-core commitments logged. Load the Over-Packed preset or add commitments below to practice pruning.</div>`;
        return;
    }

    // Skip pairs where one block was deleted
    while (duelIdx < duelPairs.length) {
        const [aId, bId] = duelPairs[duelIdx];
        if (items.some(x => x.id === aId) && items.some(x => x.id === bId)) break;
        duelIdx++;
    }

    if (duelIdx >= duelPairs.length) {
        $('duelProgress').textContent = `Tournament complete (${duelPairs.length} matchups). Rankings locked into Step 3 below!`;
        $('duelStage').innerHTML = `
            <div style="padding:14px;background:var(--sage-bg);border:1px solid #C2DCD3;border-radius:8px;font-size:0.88rem;color:var(--sage);font-weight:600;">
                Honest priority order calculated! Check the bottom-ranked &amp; Zombie items in Step 3 below to shrink, pause, or drop them.
            </div>
        `;
        return;
    }

    const [aId, bId] = duelPairs[duelIdx];
    const a = items.find(x => x.id === aId);
    const b = items.find(x => x.id === bId);
    $('duelProgress').textContent = `Matchup ${duelIdx + 1} of ${duelPairs.length} — If you could only keep ONE next month, pick the winner:`;
    $('duelStage').innerHTML = `
        <div class="duel-box">
            <button type="button" class="duel-card" data-duel-win="${a.id}">
                <strong>${escapeHtml(a.title)}</strong>
                <span>${DAYS[a.day].short} · ${formatHour(a.startHour)} · ${a.duration}h/wk</span>
                <span>Joy ${a.joy}/5 · Cost of Dropping ${a.consequence}/5</span>
            </button>
            <div class="duel-vs">VS</div>
            <button type="button" class="duel-card" data-duel-win="${b.id}">
                <strong>${escapeHtml(b.title)}</strong>
                <span>${DAYS[b.day].short} · ${formatHour(b.startHour)} · ${b.duration}h/wk</span>
                <span>Joy ${b.joy}/5 · Cost of Dropping ${b.consequence}/5</span>
            </button>
        </div>
    `;
}

function renderMatrix() {
    const items = getRankableBlocks();
    const w = 360, h = 250, pad = 34;
    const innerW = w - pad * 2;
    const innerH = h - pad * 2;

    const dots = items.map((b, idx) => {
        const joy = Number(b.joy || 3);
        const cons = Number(b.consequence || 3);
        const q = classifyQuadrant(b);
        // deterministic slight jitter so overlapping ratings stay visible
        const jx = ((idx % 3) - 1) * 7;
        const jy = ((Math.floor(idx / 3) % 3) - 1) * 7;
        const cx = pad + ((cons - 1) / 4) * innerW + jx;
        const cy = h - pad - ((joy - 1) / 4) * innerH + jy;
        const fill = q.key === 'zombie' ? '#B84A39' : q.key === 'protect' ? '#2F6F5E' : q.key === 'fuel' ? '#334E68' : '#C27D28';
        const r = Math.min(13, 6 + (Number(b.duration) || 1) * 1.4);
        const shortLbl = b.title.length > 14 ? b.title.slice(0, 13) + '…' : b.title;
        return `
            <g>
                <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" fill-opacity="0.86" stroke="#FFFDF9" stroke-width="1.5">
                    <title>${escapeHtml(b.title)} (${b.duration}h) — Joy ${joy}/5, Cost ${cons}/5</title>
                </circle>
                <text x="${cx.toFixed(1)}" y="${(cy - r - 3).toFixed(1)}" text-anchor="middle" font-size="8.5" font-family="Plus Jakarta Sans, sans-serif" fill="#1C2228">${escapeHtml(shortLbl)}</text>
            </g>
        `;
    }).join('');

    $('matrixWrap').innerHTML = `
        <svg class="matrix-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="2 by 2 matrix plotting Joy versus Cost of Dropping">
            <!-- Quadrant backgrounds -->
            <rect x="${pad}" y="${pad}" width="${innerW/2}" height="${innerH/2}" fill="#E8EEF4" fill-opacity="0.45"/>
            <rect x="${pad + innerW/2}" y="${pad}" width="${innerW/2}" height="${innerH/2}" fill="#E7F2EE" fill-opacity="0.55"/>
            <rect x="${pad}" y="${pad + innerH/2}" width="${innerW/2}" height="${innerH/2}" fill="#FBEAE7" fill-opacity="0.65"/>
            <rect x="${pad + innerW/2}" y="${pad + innerH/2}" width="${innerW/2}" height="${innerH/2}" fill="#FBF1E3" fill-opacity="0.5"/>
            <!-- Midlines -->
            <line x1="${pad + innerW/2}" y1="${pad}" x2="${pad + innerW/2}" y2="${h - pad}" stroke="#CFC5B4" stroke-dasharray="4 3"/>
            <line x1="${pad}" y1="${pad + innerH/2}" x2="${w - pad}" y2="${pad + innerH/2}" stroke="#CFC5B4" stroke-dasharray="4 3"/>
            <!-- Quadrant labels -->
            <text x="${pad + 6}" y="${pad + 13}" font-size="9" font-weight="700" fill="#334E68">PURE FUEL</text>
            <text x="${w - pad - 6}" y="${pad + 13}" text-anchor="end" font-size="9" font-weight="700" fill="#2F6F5E">KEEP &amp; PROTECT</text>
            <text x="${pad + 6}" y="${h - pad - 6}" font-size="9" font-weight="700" fill="#B84A39">ZOMBIE CUT TARGETS</text>
            <text x="${w - pad - 6}" y="${h - pad - 6}" text-anchor="end" font-size="9" font-weight="700" fill="#965B13">NECESSARY FRICTION</text>
            <!-- Axes -->
            <text x="${w/2}" y="${h - 8}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#525C66">Real Cost of Dropping It (1 → 5) &rarr;</text>
            <text x="12" y="${h/2}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#525C66" transform="rotate(-90 12 ${h/2})">Joy / Energy Return (1 → 5) &rarr;</text>
            ${dots}
        </svg>
    `;
}

function renderPruneList() {
    const items = getRankableBlocks().sort((a, b) => {
        const qa = classifyQuadrant(a).key === 'zombie' ? 0 : 1;
        const qb = classifyQuadrant(b).key === 'zombie' ? 0 : 1;
        if (qa !== qb) return qa - qb;
        const sa = (duelScores[a.id] || 0) * 2 + (Number(a.joy) || 3);
        const sb = (duelScores[b.id] || 0) * 2 + (Number(b.joy) || 3);
        return sa - sb; // lowest priority first so cut candidates surface at the top!
    });

    if (!items.length) {
        $('pruneList').innerHTML = `<div style="padding:14px;background:var(--paper);border-radius:8px;font-size:0.86rem;color:var(--ink-muted);">All optional commitments have been cleared! Check Tab 01 to inspect your new open margin.</div>`;
        return;
    }

    $('pruneList').innerHTML = items.map(b => {
        const q = classifyQuadrant(b);
        const wins = duelScores[b.id] || 0;
        return `
            <div class="prune-row ${q.key}">
                <div>
                    <span class="quad-tag ${q.key}">${q.label}</span>
                    <div style="font-weight:700;font-size:0.94rem;">${escapeHtml(b.title)}</div>
                    <div class="mono" style="font-size:0.75rem;color:var(--ink-muted);">${DAYS[b.day].full} · ${formatHour(b.startHour)} · <strong>${b.duration}h/wk</strong> · Duel Wins: ${wins}</div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                    <div class="slider-mini">
                        <label><span>Joy</span><span class="mono">${b.joy}/5</span></label>
                        <input type="range" min="1" max="5" step="1" value="${b.joy || 3}" data-rate-joy="${b.id}">
                    </div>
                    <div class="slider-mini">
                        <label><span>Drop Cost</span><span class="mono">${b.consequence}/5</span></label>
                        <input type="range" min="1" max="5" step="1" value="${b.consequence || 3}" data-rate-cons="${b.id}">
                    </div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn sm" data-prune-action="shrink" data-id="${b.id}">Shrink 50%</button>
                    <button type="button" class="btn amber sm" data-prune-action="pause" data-id="${b.id}">Pause 30d</button>
                    <button type="button" class="btn terra sm" data-prune-action="drop" data-id="${b.id}">Drop</button>
                </div>
            </div>
        `;
    }).join('');
}

function renderScriptBox() {
    if (!lastPruned) {
        $('scriptBox').hidden = true;
        return;
    }
    $('scriptBox').hidden = false;
    $('scriptText').textContent = generateExitScript(lastPruned.title, lastPruned.action, activeTone);
    $('scriptContext').textContent = `Drafted for: "${lastPruned.title}" (${lastPruned.action})`;
}

function escapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderAll() {
    renderKpis();
    renderDuel();
    renderMatrix();
    renderPruneList();
    renderScriptBox();
}

// Listeners
$('duelStage').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-duel-win]');
    if (!btn) return;
    const winId = btn.dataset.duelWin;
    duelScores[winId] = (duelScores[winId] || 0) + 1;
    duelIdx++;
    renderAll();
});

$('resetDuelBtn').addEventListener('click', () => {
    buildDuelPairs();
    renderAll();
});

$('addCommitBtn').addEventListener('click', () => {
    const title = $('newCommitTitle').value.trim();
    const hrs = Math.max(0.5, Number($('newCommitHrs').value) || 1.5);
    if (!title) return;
    weekState = addBlock({
        title,
        category: 'commitment',
        day: 2,
        startHour: 19,
        duration: hrs,
        joy: 2,
        consequence: 2
    }).state;
    $('newCommitTitle').value = '';
    buildDuelPairs();
    renderAll();
    showToast(`Added "${title}" (${hrs}h/wk) to rank`);
});

$('pruneList').addEventListener('input', (e) => {
    const joyEl = e.target.closest('[data-rate-joy]');
    if (joyEl) {
        weekState = updateBlock(joyEl.dataset.rateJoy, { joy: Number(joyEl.value) });
        renderKpis();
        renderMatrix();
        renderPruneList();
        return;
    }
    const consEl = e.target.closest('[data-rate-cons]');
    if (consEl) {
        weekState = updateBlock(consEl.dataset.rateCons, { consequence: Number(consEl.value) });
        renderKpis();
        renderMatrix();
        renderPruneList();
    }
});

$('pruneList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-prune-action]');
    if (!btn) return;
    const action = btn.dataset.pruneAction;
    const id = btn.dataset.id;
    const blk = weekState.blocks.find(b => b.id === id);
    if (!blk) return;

    if (action === 'shrink') {
        const newDur = Math.max(0.5, Number((blk.duration * 0.5).toFixed(1)));
        const saved = Number((blk.duration - newDur).toFixed(1));
        reclaimedHrsSession += saved;
        weekState = updateBlock(id, { duration: newDur });
        showToast(`Shrunk "${blk.title}" to ${newDur}h (+${saved}h reclaimed)`);
    } else {
        reclaimedHrsSession += Number(blk.duration) || 0;
        weekState = deleteBlock(id);
        showToast(`${action === 'pause' ? 'Paused' : 'Dropped'} "${blk.title}" (+${blk.duration}h reclaimed)`);
    }
    weekState.presetId = 'custom';
    saveWeek(weekState);
    lastPruned = { title: blk.title, action };
    renderAll();
});

$('toneChips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tone]');
    if (!btn) return;
    activeTone = btn.dataset.tone;
    document.querySelectorAll('#toneChips .chip').forEach(c => c.classList.toggle('active', c === btn));
    renderScriptBox();
});

$('copyScriptBtn').addEventListener('click', async () => {
    const txt = $('scriptText').textContent;
    try {
        await navigator.clipboard.writeText(txt);
        showToast('Exit script copied to clipboard');
    } catch {
        showToast('Select and copy the script text above');
    }
});

$('loadOverpackedBtn').addEventListener('click', () => {
    weekState = saveWeek(buildPreset('over-packed'));
    reclaimedHrsSession = 0;
    buildDuelPairs();
    renderAll();
    showToast('Loaded Over-Packed example week');
});

$('backToCanvasBtn').addEventListener('click', () => jumpToWorkbenchModule('week-168-canvas'));

subscribeWeekSync((fresh) => {
    weekState = fresh;
    renderAll();
});

buildDuelPairs();
renderAll();
