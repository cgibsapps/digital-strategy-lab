(function () {
  'use strict';
  const ROUNDS = [
    { city: 'Seattle, WA · Ballard', specs: '2 Bed · 1 Bath · 940 sq ft · Built 1924', headline: '“Charming craftsman brimming with vintage plumbing opportunities and abundant highway acoustics!”',
      quirks: ['Original clawfoot tub perched mysteriously inside the laundry alcove', 'Backyard slopes at a sporty 32-degree angle', 'Walk Score 91 — 4 minutes from coffee & pastries'],
      decoder: [['“Vintage plumbing opportunities”', 'Galvanized 1920s pipes that will introduce themselves to your contractor.'], ['“Abundant highway acoustics”', 'You can hear I-5 traffic like white noise through single-pane windows.']],
      min: 350000, max: 1100000, step: 10000, actual: 690000 },
    { city: 'Columbus, OH · Clintonville', specs: '3 Bed · 1.5 Bath · 1,480 sq ft · Built 1951', headline: '“Unforgettable mid-century character featuring a bold turquoise carpeted kitchen and bespoke basement sauna mood.”',
      quirks: ['Actual mint-green carpet tiles around the stove', 'Detached 2-car garage with workshop wiring', 'Quiet tree-lined street 2 blocks from a neighborhood park'],
      decoder: [['“Bold carpeted kitchen”', 'Soft underfoot until you drop a jar of marinara sauce.'], ['“Bespoke basement sauna mood”', 'Bring a dehumidifier on closing day.']],
      min: 150000, max: 650000, step: 5000, actual: 365000 },
    { city: 'Austin, TX · East Cesar Chavez', specs: '3 Bed · 2.5 Bath · 1,620 sq ft · Built 2021', headline: '“Architectural micro-compound with artisanal unfinished mezzanine and intimate zero-lot-line neighbor harmony.”',
      quirks: ['Second-story loft reachable only by a ship’s ladder', 'You can hand your neighbor a cup of sugar out the kitchen window', 'Rooftop deck with skyline sunset view'],
      decoder: [['“Artisanal unfinished mezzanine”', 'Exposed plywood platform with dramatic ceiling beams.'], ['“Intimate neighbor harmony”', 'Houses are 5 feet apart; you will know their favorite podcast.']],
      min: 350000, max: 1200000, step: 10000, actual: 780000 }
  ];
  const root = document.getElementById('gameRoot');
  let phase = 'intro', rIdx = 0, timeLeft = 60, timer = null, guess = 550000, results = [];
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
      root.innerHTML = `<div style="max-width:62ch;"><h2 style="margin-top:0;">Ready for the 60-Second Open House Clock?</h2><p style="color:var(--ink-muted);">You get <strong>60 seconds total</strong> for 3 wildly honest listing cards. Slide your price estimate within <strong>&plusmn;10% of the Zestimate</strong> to score each round.</p><button type="button" class="btn btn-z-blue" id="startBtn">Start 60-Second Clock &rarr;</button></div>`;
      document.getElementById('startBtn').addEventListener('click', startGame); return;
    }
    if (phase === 'done') {
      const hits = results.filter(x => x.hit).length;
      const verdict = hits === 3 ? 'Certified Pricing Whisperer!' : hits === 2 ? 'Sharp Local Comp Eye!' : 'You Survived the Listing Copy!';
      root.innerHTML = `<span class="badge badge-blue">Final Score: ${hits} / ${ROUNDS.length} Within &plusmn;10%</span><h2 style="margin:0.5rem 0 0.35rem;">${verdict}</h2><p style="color:var(--ink-muted); margin-top:0;">Time remaining: <strong>${timeLeft}s</strong></p><div class="grid-3" style="margin:1rem 0;">${results.map((res, i) => `<div class="card"><span class="badge ${res.hit ? 'badge-green' : 'badge-amber'}">Round ${i + 1}: ${res.hit ? 'Nailed It!' : res.pctDiff + '% off'}</span><h4 style="margin-top:0.5rem;">${res.city}</h4><div style="font-size:0.86rem; color:var(--ink-muted);">Your Guess: <strong>${fmt(res.guess)}</strong><br>Zestimate: <strong>${fmt(res.actual)}</strong></div></div>`).join('')}</div><div style="display:flex; gap:0.6rem; flex-wrap:wrap;"><button type="button" class="btn btn-z-blue" id="playAgainBtn">Play Again</button><a href="/projects/zillow-academy/" class="btn btn-dark">Back to Zillow Academy Workbench</a></div>`;
      document.getElementById('playAgainBtn').addEventListener('click', startGame); return;
    }
    const r = ROUNDS[rIdx], last = results[results.length - 1];
    root.innerHTML = `
      <div class="game-hud"><div><span class="badge badge-blue">Round ${rIdx + 1} of ${ROUNDS.length}</span><strong style="margin-left:0.5rem;">${r.city}</strong><span style="color:var(--ink-muted); font-size:0.86rem; margin-left:0.4rem;">${r.specs}</span></div><div class="timer-badge ${timeLeft <= 12 ? 'is-low' : ''}" id="clockBadge">00:${String(Math.max(0, timeLeft)).padStart(2, '0')}</div></div>
      <div class="card card-muted" style="margin-bottom:1rem; border-left:4px solid var(--z-blue);"><p style="font-size:1.1rem; font-weight:800; margin:0 0 0.6rem; color:var(--z-charcoal);">${r.headline}</p><ul style="margin:0; padding-left:1.2rem; font-size:0.9rem; color:var(--ink-muted); display:grid; gap:0.3rem;">${r.quirks.map(q => `<li>${q}</li>`).join('')}</ul></div>
      ${phase === 'play' ? `<div class="range-row"><div class="range-head"><span>Your Zestimate Guess:</span><span class="range-val" id="guessReadout" style="font-size:1.1rem;">${fmt(guess)}</span></div><input type="range" class="z-range" id="guessSlider" min="${r.min}" max="${r.max}" step="${r.step}" value="${guess}"><div style="display:flex; justify-content:space-between; font-size:0.78rem; color:var(--ink-soft);"><span>${fmt(r.min)}</span><span>${fmt(r.max)}</span></div></div><button type="button" class="btn btn-z-blue" id="lockBtn">Lock In Zestimate Guess</button>` : `<div class="${last.hit ? 'alert-green' : 'alert-amber'}"><strong>${last.hit ? 'BULLSEYE! Within ±10%!' : `Close! You were ${last.pctDiff}% away.`}</strong><br>Your Guess: <strong>${fmt(last.guess)}</strong> &middot; Synthetic Zestimate: <strong>${fmt(r.actual)}</strong></div><div class="card" style="margin-bottom:1rem;"><h4>Plain-English Listing Decoder</h4><ul style="margin:0.4rem 0 0; padding-left:1.15rem; font-size:0.88rem; display:grid; gap:0.35rem;">${r.decoder.map(([k, v]) => `<li><strong>${k}:</strong> ${v}</li>`).join('')}</ul></div><button type="button" class="btn btn-z-blue" id="nextBtn">${rIdx < ROUNDS.length - 1 && timeLeft > 0 ? 'Next Listing →' : 'See Final Score →'}</button>`}`;
    document.getElementById('guessSlider')?.addEventListener('input', (e) => { guess = Number(e.target.value); document.getElementById('guessReadout').textContent = fmt(guess); });
    document.getElementById('lockBtn')?.addEventListener('click', () => lockGuess(false));
    document.getElementById('nextBtn')?.addEventListener('click', nextRound);
  }
  render();
})();
