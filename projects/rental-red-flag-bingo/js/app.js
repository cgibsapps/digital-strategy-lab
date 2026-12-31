(function () {
  'use strict';
  const TILES = [
    ['“Sun-drenched garden unit”', 'Basement apartment with one tiny window facing a brick alley.'],
    ['“Cozy European kitchen”', 'Mini-fridge next to a two-burner hot plate; oven sold separately.'],
    ['“Steps from vibrant nightlife”', 'Your bedroom window vibrates to bass drops until 2:30 AM.'],
    ['“Charming pre-war character”', 'Radiator clanks like a steamship and there are 3 electrical outlets total.'],
    ['“Junior 1-bedroom”', 'Studio with a half-wall and an ambitious sliding curtain.'],
    ['“Abundant street parking”', 'Good luck after 5:15 PM on Tuesdays.'],
    ['“Up-and-coming transit corridor”', '22-minute brisk walk to the train—uphill both ways somehow.'],
    ['“Bespoke exposed brick”', 'It sheds gentle red dust onto your pillow every morning.'],
    ['“Efficient galley bath”', 'You can wash your hands while sitting anywhere in the room.'],
    ['“Flexible lease-start window”', 'Current tenant hasn’t actually moved out yet.'],
    ['“Convenient 5th-floor walk-up”', 'Free leg day every time you buy groceries or a couch.'],
    ['“Laundry in building*”', 'One coin-op washer in a mysterious dungeon shared by 24 units.'],
    ['“Minimalist closet design”', 'A single metal tension rod inside a 14-inch nook.'],
    ['“Artisanal concrete floors”', 'Wear thick socks from October through April.'],
    ['“Pet-friendly community*”', '*Subject to $500 fee, $65/mo pet rent, and a 12-lb weight cap.'],
    ['“Utilities package available”', 'Surprise $150/mo mandatory trash, portal, and amenity bundle.']
  ];
  const LINES = [
    [0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15],
    [0,4,8,12],[1,5,9,13],[2,6,10,14],[3,7,11,15],
    [0,5,10,15],[3,6,9,12]
  ];
  const root = document.getElementById('bingoRoot');
  let marked = new Set([0, 1, 2]);
  function toast(msg) { const t = document.getElementById('bingoToast'); if (!t) return; t.textContent = msg; t.classList.add('is-visible'); setTimeout(() => t.classList.remove('is-visible'), 2200); }

  function render() {
    const winningCells = new Set();
    let bingos = 0;
    LINES.forEach(line => { if (line.every(i => marked.has(i))) { bingos++; line.forEach(i => winningCells.add(i)); } });
    const score = Math.min(100, marked.size * 5 + bingos * 15);
    const rank = bingos >= 2 ? 'Battle-Hardened Lease Legend' : bingos === 1 ? 'Certified Bingo Survivor!' : marked.size >= 6 ? 'Seasoned Apartment Detective' : 'Fresh Renter Eyes';

    root.innerHTML = `
      <div class="game-hud">
        <div>
          <span class="badge ${bingos > 0 ? 'badge-green' : 'badge-blue'}">Bingos: ${bingos} &middot; Marked: ${marked.size}/16</span>
          <strong style="margin-left:0.5rem;">Renter Survival Score: ${score}/100 (${rank})</strong>
        </div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-z-blue" id="shareBingoBtn">Copy Survival Score</button>
          <button type="button" class="btn btn-sm" id="clearBingoBtn">Clear Board</button>
        </div>
      </div>
      <div class="bingo-grid">
        ${TILES.map(([euph, blunt], i) => {
          const isM = marked.has(i), isW = winningCells.has(i);
          return `<button type="button" class="bingo-cell ${isM ? 'is-marked' : ''} ${isW ? 'is-bingo-line' : ''}" data-tile="${i}" aria-pressed="${isM}">
            <span class="bingo-euph">${euph}</span>
            <span class="bingo-blunt">${isM ? '→ ' + blunt : 'Tap to decode & mark'}</span>
          </button>`;
        }).join('')}
      </div>`;

    root.querySelectorAll('[data-tile]').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.tile);
      if (marked.has(i)) marked.delete(i); else marked.add(i);
      render();
    }));
    document.getElementById('clearBingoBtn').addEventListener('click', () => { marked = new Set(); render(); });
    document.getElementById('shareBingoBtn').addEventListener('click', () => {
      const txt = `Rental Listing Red-Flag Bingo: ${score}/100 (${rank}) — ${marked.size}/16 euphemisms survived, ${bingos} Bingo(s)!`;
      navigator.clipboard?.writeText(txt).then(() => toast('Renter Survival Score copied ✓'));
    });
  }
  render();
})();
