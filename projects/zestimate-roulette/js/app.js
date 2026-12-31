(function () {
  'use strict';
  const ROUNDS = [
    {
      city: 'Houston, TX · The Heights',
      specs: '2 Bed · 1 Bath · 1,080 sq ft · Built 1938',
      headline: '“Historic bungalow brimming with vintage plumbing opportunities and abundant highway acoustics!”',
      quirks: ['Original clawfoot tub sitting mysteriously inside the utility porch', 'Backyard patio gets 102 degree August sun with no shade trees', 'Blocks from neighborhood tacos, though one wrong turn drops you onto a classic Texas strip mall'],
      decoder: [['“Vintage plumbing opportunities”', 'Galvanized 1930s pipes that will introduce themselves to your plumber early.'], ['“Abundant highway acoustics”', 'You can hear I 10 traffic humming through single pane windows.']],
      min: 250000, max: 850000, step: 10000, actual: 510000
    },
    {
      city: 'Chapel Hill, NC · Northside',
      specs: '3 Bed · 1.5 Bath · 1,420 sq ft · Built 1956',
      headline: '“Unforgettable cottage character featuring a bold mint carpeted kitchen and an heirloom carrot garden!”',
      quirks: ['Actual mint green carpet tiles wrapped right around the stove', 'Huge back deck under tall pines, 8 minutes from Franklin Street', 'Previous owner planted 40 feet of carrots (personally, I remain convinced carrots are a psyop)'],
      decoder: [['“Bold mint carpeted kitchen”', 'Soft underfoot right until someone drops a jar of marinara sauce.'], ['“Heirloom garden”', 'An overgrown raised bed you will mow around until October.']],
      min: 250000, max: 900000, step: 10000, actual: 560000
    },
    {
      city: 'Savannah, GA · Near Forsyth Park',
      specs: '2 Bed · 2 Bath · 1,290 sq ft · Built 1912',
      headline: '“Architectural gem with artisanal unfinished mezzanine and intimate porch harmony!”',
      quirks: ['Loft bedroom reachable only by a steep ship ladder', 'You can hand your neighbor a cup of iced tea straight out the kitchen window', 'Short morning walk to Forsyth Park under the Spanish moss'],
      decoder: [['“Artisanal unfinished mezzanine”', 'Exposed plywood platform with dramatic rafters.'], ['“Intimate porch harmony”', 'Houses sit 5 feet apart so you will know everyone’s favorite playlist.']],
      min: 280000, max: 920000, step: 10000, actual: 590000
    }
  ];
  const root = document.getElementById('gameRoot');
  let phase = 'intro', rIdx = 0, timeLeft = 60, timer = null, guess = 500000, results = [];
  const fmt = n => '$' + Number(n).toLocaleString();
  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
      timeLeft--; const tb = document.getElementById('clockBadge');
      if (tb) { tb.textContent = `00:${String(Math.max(0, timeLeft)).padStart(2, '0')}`; tb.classList.toggle('is-low', timeLeft <= 12); }
      if (timeLeft <= 0) { clearInterval(timer); if (phase === 'play') lockGuess(true); }
    }, 1000);
  }
  function startGame() { rIdx = 0; timeLeft = 60; results = []; guess = Math.round((ROUNDS[0].min + ROUNDS[0].max) / 2 / ROUNDS[0].step) * ROUNDS[0].step; phase = 'play'; render(); startTimer(); }
  function lockGuess(timedOut) {
    const r = ROUNDS[rIdx], pctDiff = Math.abs(guess - r.actual) / r.actual * 100, hit = !timedOut && pctDiff <= 10;
    results.push({ city: r.city, guess, actual: r.actual, pctDiff: pctDiff.toFixed(1), hit, timedOut });
    phase = 'reveal'; if (rIdx === ROUNDS.length - 1 || timedOut) clearInterval(timer); render();
  }
  function nextRound() {
    if (rIdx < ROUNDS.length - 1 && timeLeft > 0) { rIdx++; const r = ROUNDS[rIdx]; guess = Math.round((r.min + r.max) / 2 / r.step) * r.step; phase = 'play'; render(); }
    else { clearInterval(timer); phase = 'done'; render(); }
  }
  function render() {
    if (phase === 'intro') {
      root.innerHTML = `<div style="max-width:62ch;"><h2 style="margin-top:0;">Ready for the 60 Second Clock?</h2><p style="color:var(--ink-muted);">You get <strong>60 seconds total</strong> across 3 chaotic listings. Slide your guess within <strong>&plusmn;10% of the Zestimate</strong> to win each round.</p><button type="button" class="btn btn-z-blue" id="startBtn">Start 60 Second Clock</button></div>`;
      document.getElementById('startBtn').addEventListener('click', startGame); return;
    }
    if (phase === 'done') {
      const hits = results.filter(x => x.hit).length;
      const verdict = hits === 3 ? '3 for 3! You actually know local comps.' : hits === 2 ? '2 for 3. Pretty sharp comp eye.' : 'You survived the listing copy intact.';
      root.innerHTML = `<span class="badge badge-blue">Final Score: ${hits} / ${ROUNDS.length} Within &plusmn;10%</span><h2 style="margin:0.5rem 0 0.35rem;">${verdict}</h2><p style="color:var(--ink-muted); margin-top:0;">Time left: <strong>${timeLeft}s</strong></p><div class="grid-3" style="margin:1rem 0;">${results.map((res, i) => `<div class="card"><span class="badge ${res.hit ? 'badge-green' : 'badge-amber'}">Round ${i + 1}: ${res.hit ? 'Nailed It' : res.pctDiff + '% off'}</span><h4 style="margin-top:0.5rem;">${res.city}</h4><div style="font-size:0.86rem; color:var(--ink-muted);">Your Guess: <strong>${fmt(res.guess)}</strong><br>Sample Zestimate: <strong>${fmt(res.actual)}</strong></div></div>`).join('')}</div><div style="display:flex; gap:0.6rem; flex-wrap:wrap;"><button type="button" class="btn btn-z-blue" id="playAgainBtn">Play Again</button><a href="/projects/zillow-academy/" class="btn btn-dark">Back to Zillow Academy Workbench</a></div>`;
      document.getElementById('playAgainBtn').addEventListener('click', startGame); return;
    }
    const r = ROUNDS[rIdx], last = results[results.length - 1];
    root.innerHTML = `
      <div class="game-hud"><div><span class="badge badge-blue">Round ${rIdx + 1} of ${ROUNDS.length}</span><strong style="margin-left:0.5rem;">${r.city}</strong><span style="color:var(--ink-muted); font-size:0.86rem; margin-left:0.4rem;">${r.specs}</span></div><div class="timer-badge ${timeLeft <= 12 ? 'is-low' : ''}" id="clockBadge">00:${String(Math.max(0, timeLeft)).padStart(2, '0')}</div></div>
      <div class="card card-muted" style="margin-bottom:1rem; border-left:4px solid var(--z-blue);"><p style="font-size:1.1rem; font-weight:800; margin:0 0 0.6rem; color:var(--z-charcoal);">${r.headline}</p><ul style="margin:0; padding-left:1.2rem; font-size:0.9rem; color:var(--ink-muted); display:grid; gap:0.3rem;">${r.quirks.map(q => `<li>${q}</li>`).join('')}</ul></div>
      ${phase === 'play' ? `<div class="range-row"><div class="range-head"><span>Your Zestimate Guess:</span><span class="range-val" id="guessReadout" style="font-size:1.1rem;">${fmt(guess)}</span></div><input type="range" class="z-range" id="guessSlider" min="${r.min}" max="${r.max}" step="${r.step}" value="${guess}"><div style="display:flex; justify-content:space-between; font-size:0.78rem; color:var(--ink-soft);"><span>${fmt(r.min)}</span><span>${fmt(r.max)}</span></div></div><button type="button" class="btn btn-z-blue" id="lockBtn">Lock In Guess</button>` : `<div class="${last.hit ? 'alert-green' : 'alert-amber'}"><strong>${last.hit ? 'Bullseye! Within ±10%.' : `Close. You landed ${last.pctDiff}% away.`}</strong><br>Your Guess: <strong>${fmt(last.guess)}</strong> &middot; Sample Zestimate: <strong>${fmt(r.actual)}</strong></div><div class="card" style="margin-bottom:1rem;"><h4>What the Listing Actually Meant</h4><ul style="margin:0.4rem 0 0; padding-left:1.15rem; font-size:0.88rem; display:grid; gap:0.35rem;">${r.decoder.map(([k, v]) => `<li><strong>${k}:</strong> ${v}</li>`).join('')}</ul></div><button type="button" class="btn btn-z-blue" id="nextBtn">${rIdx < ROUNDS.length - 1 && timeLeft > 0 ? 'Next Listing' : 'See Final Score'}</button>`}`;
    document.getElementById('guessSlider')?.addEventListener('input', (e) => { guess = Number(e.target.value); document.getElementById('guessReadout').textContent = fmt(guess); });
    document.getElementById('lockBtn')?.addEventListener('click', () => lockGuess(false));
    document.getElementById('nextBtn')?.addEventListener('click', nextRound);
  }
  render();
})();
