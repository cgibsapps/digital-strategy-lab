(function () {
  'use strict';
  // 10 cols x 8 rows oddly shaped urban studio (each cell = ~2ft x 2ft)
  // Layout codes: '.' open, '#' wall/kitchenette notch, 'D' entry door swing, 'C' closet swing, 'R' steam radiator
  const LAYOUT = [
    '..RR....##',
    '........##',
    '........##',
    '.........C',
    '.........C',
    'D.........',
    'D.........',
    '###.......'
  ];
  const ITEMS = [
    { id: 'bed', name: 'Queen Bed (3×3)', short: 'BED', w: 3, h: 3, color: '#006AFF' },
    { id: 'couch', name: '3-Seat Couch (3×2)', short: 'SOFA', w: 3, h: 2, color: '#0D4599' },
    { id: 'desk', name: 'WFH Desk + Chair (2×2)', short: 'DESK', w: 2, h: 2, color: '#147A4F' },
    { id: 'crate', name: 'Dog Crate (2×1)', short: 'DOG', w: 2, h: 1, color: '#D97706' },
    { id: 'nook', name: 'Bistro Table (2×1)', short: 'EAT', w: 2, h: 1, color: '#6D28D9' }
  ];

  const root = document.getElementById('tetrisRoot');
  let selectedId = 'bed';
  let rotated = false;
  let placed = {}; // id -> { r, c, w, h }
  let msg = 'Pick a piece on the right, rotate if needed, and click any open white square to place it!';

  function dims(item) { return rotated ? { w: item.h, h: item.w } : { w: item.w, h: item.h }; }
  function cellOwner(r, c) {
    for (const [id, p] of Object.entries(placed)) {
      if (r >= p.r && r < p.r + p.h && c >= p.c && c < p.c + p.w) return id;
    }
    return null;
  }

  function tryPlace(r, c) {
    const existing = cellOwner(r, c);
    if (existing) {
      delete placed[existing];
      selectedId = existing;
      msg = `Picked up ${ITEMS.find(x => x.id === existing).name} — click a new spot to move it.`;
      render(); return;
    }
    const item = ITEMS.find(x => x.id === selectedId);
    if (!item) return;
    const { w, h } = dims(item);
    for (let dr = 0; dr < h; dr++) {
      for (let dc = 0; dc < w; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= 8 || nc < 0 || nc >= 10) { msg = 'Oops — that sticks outside the apartment walls! Try rotating or shifting inward.'; render(); return; }
        const code = LAYOUT[nr][nc];
        if (code === '#') { msg = 'Blocked by the kitchenette / structural pillar!'; render(); return; }
        if (code === 'D') { msg = 'Cannot block the front entry door swing!'; render(); return; }
        if (code === 'C') { msg = 'Watch out — that blocks the closet door!'; render(); return; }
        if (code === 'R') { msg = 'Fire hazard! Leave clearance in front of the steam radiator.'; render(); return; }
        const occ = cellOwner(nr, nc);
        if (occ && occ !== item.id) { msg = 'Overlaps another piece of furniture — try rotating or clearing space.'; render(); return; }
      }
    }
    placed[item.id] = { r, c, w, h };
    const nextUnplaced = ITEMS.find(x => !placed[x.id]);
    if (nextUnplaced) { selectedId = nextUnplaced.id; rotated = false; msg = `Placed ${item.name}! Next up: ${nextUnplaced.name}.`; }
    else { msg = 'LEASE SIGNED! Every piece fits with closet, entry door, and radiator clear!'; }
    render();
  }

  function render() {
    const placedCount = Object.keys(placed).length;
    const won = placedCount === ITEMS.length;
    const curItem = ITEMS.find(x => x.id === selectedId);

    let cellsHtml = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 10; c++) {
        const code = LAYOUT[r][c];
        const own = cellOwner(r, c);
        if (own) {
          const it = ITEMS.find(x => x.id === own);
          cellsHtml += `<button type="button" class="studio-cell is-item" style="background:${it.color};" data-rc="${r},${c}" title="Click to pick up ${it.name}">${it.short}</button>`;
        } else if (code === '#') {
          cellsHtml += `<div class="studio-cell is-wall" title="Kitchenette / Structural Wall">▪</div>`;
        } else if (code === 'D') {
          cellsHtml += `<div class="studio-cell is-door" title="Entry Door Swing — Keep Clear">DOOR</div>`;
        } else if (code === 'C') {
          cellsHtml += `<div class="studio-cell is-closet" title="Closet Swing — Keep Clear">CLST</div>`;
        } else if (code === 'R') {
          cellsHtml += `<div class="studio-cell is-radiator" title="Radiator Clearance">RAD</div>`;
        } else {
          cellsHtml += `<button type="button" class="studio-cell" data-rc="${r},${c}" aria-label="Row ${r + 1} Col ${c + 1}"></button>`;
        }
      }
    }

    root.innerHTML = `
      <div class="game-hud">
        <div><span class="badge ${won ? 'badge-green' : 'badge-blue'}">Fitted: ${placedCount} / ${ITEMS.length} Pieces</span></div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-z-deep" id="rotateBtn">Rotate Piece (${curItem ? dims(curItem).w + '×' + dims(curItem).h : ''}) ↻</button>
          <button type="button" class="btn btn-sm" id="clearStudioBtn">Reset Floorplan</button>
        </div>
      </div>

      <div class="${won ? 'alert-green' : 'howto-strip'}" style="margin-top:0;">${msg}</div>

      <div class="split-layout">
        <div>
          <div class="studio-board">${cellsHtml}</div>
          <div style="display:flex; gap:0.65rem; flex-wrap:wrap; margin-top:0.65rem; font-size:0.78rem; color:var(--ink-muted);">
            <span><strong>▪</strong> Kitchenette/Wall</span>
            <span style="color:var(--crimson);"><strong>DOOR</strong> Entry Swing</span>
            <span style="color:var(--amber);"><strong>CLST</strong> Closet Swing</span>
            <span><strong>RAD</strong> Steam Radiator</span>
          </div>
        </div>
        <div class="card">
          <h3>Furniture Checklist</h3>
          <p style="font-size:0.83rem; color:var(--ink-muted); margin:0 0 0.7rem;">Select an item below, click Rotate if needed, then click the top-left white square where you want it. Click any placed piece to pick it back up.</p>
          <div style="display:flex; flex-direction:column; gap:0.45rem;">
            ${ITEMS.map(it => {
              const isP = Boolean(placed[it.id]);
              return `<button type="button" class="gate-option-btn ${selectedId === it.id ? 'is-active' : ''}" data-item="${it.id}">
                <div class="gate-opt-head">
                  <span style="display:inline-flex; align-items:center; gap:0.4rem;"><span style="width:12px; height:12px; border-radius:3px; background:${it.color}; display:inline-block;"></span><strong>${it.name}</strong></span>
                  <span class="badge ${isP ? 'badge-green' : 'badge-neutral'}">${isP ? 'Placed ✓' : 'Waiting'}</span>
                </div>
              </button>`;
            }).join('')}
          </div>
        </div>
      </div>`;

    root.querySelectorAll('[data-rc]').forEach(b => b.addEventListener('click', () => {
      const [r, c] = b.dataset.rc.split(',').map(Number);
      tryPlace(r, c);
    }));
    root.querySelectorAll('[data-item]').forEach(b => b.addEventListener('click', () => { selectedId = b.dataset.item; rotated = false; render(); }));
    document.getElementById('rotateBtn').addEventListener('click', () => { rotated = !rotated; render(); });
    document.getElementById('clearStudioBtn').addEventListener('click', () => { placed = {}; selectedId = 'bed'; rotated = false; msg = 'Floorplan cleared — start placing your furniture!'; render(); });
  }
  render();
})();
