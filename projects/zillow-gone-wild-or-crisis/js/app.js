(function () {
  'use strict';
  const CARDS = [
    { tag: 'Viral Listing Feed', headline: '“Full shag-carpeted primary bathroom featuring an active indoor koi pond next to the sink.”', detail: '380K likes in 4 hours. Comments are pure comedic disbelief and joy.', correct: 'AMPLIFY', why: 'Harmless architectural gold—zero legal or Fair Housing risk. Hand it straight to Social for playful engagement.' },
    { tag: 'Viral Video Alert', headline: '“Creator with 900K followers claims Zestimates secretly trigger county tax reassessments.”', detail: 'Video is gaining 45K views/hour and local TV reporters are starting to quote-tweet it.', correct: 'POLICY', why: 'Touches core consumer trust and public policy misconceptions—loop in Policy, Research & PR for a calm fact check.' },
    { tag: 'Minor Forum Post', headline: '“Random 14-like post complains Zillow’s map pin color looks ‘too energetic on Mondays.’”', detail: 'Zero journalist engagement, tiny reach, zero factual dispute.', correct: 'PASS', why: 'Pure background noise. Responding gives it oxygen it never had—let it pass cleanly.' },
    { tag: 'Architectural Curio', headline: '“Suburban split-level includes a medieval drawbridge inside the living room over a dry indoor moat.”', detail: 'Listing agent already leaned into the joke in the description.', correct: 'AMPLIFY', why: 'Classic Zillow Gone Wild magic—builds brand affection effortlessly when Social joins the fun lightly.' },
    { tag: 'Trade & Regulatory Beat', headline: '“Regional brokerage coalition publishes open letter questioning digital listing display rules.”', detail: 'Picked up by two national housing reporters asking for comment by 3:00 PM ET.', correct: 'POLICY', why: 'High industry & regulatory exposure—requires immediate cross-functional alignment across PR, Policy, and Legal.' },
    { tag: 'Local Comment Thread', headline: '“Three neighbors argue in a Facebook group over whether a flipped bungalow’s paint is ‘greige’ or ‘taupe.’”', detail: 'Heated paint-color debate, zero mention of platform functionality or policy.', correct: 'PASS', why: 'Never step between neighbors debating greige vs. taupe. Smile and scroll on.' }
  ];
  const LABELS = { AMPLIFY: 'Amplify on Social', PASS: 'Let It Pass', POLICY: 'Loop In Policy & Legal' };
  const root = document.getElementById('wildRoot');
  let phase = 'intro', idx = 0, sec = 10, timer = null, score = 0, lastPick = null;
  function startCardTimer() {
    clearInterval(timer); sec = 10;
    timer = setInterval(() => {
      sec--; const el = document.getElementById('cardTimer');
      if (el) { el.textContent = `${Math.max(0, sec)}s`; el.classList.toggle('is-low', sec <= 3); }
      if (sec <= 0) { clearInterval(timer); if (phase === 'play') choose('TIMEOUT'); }
    }, 1000);
  }
  function start() { idx = 0; score = 0; lastPick = null; phase = 'play'; render(); startCardTimer(); }
  function choose(pick) { clearInterval(timer); const c = CARDS[idx], ok = pick === c.correct; if (ok) score++; lastPick = { pick, ok }; phase = 'reveal'; render(); }
  function next() { idx++; if (idx >= CARDS.length) { phase = 'done'; render(); } else { phase = 'play'; render(); startCardTimer(); } }
  function render() {
    if (phase === 'intro') {
      root.innerHTML = `<h2 style="margin-top:0;">6 Cards &middot; 10 Seconds Each</h2><p style="color:var(--ink-muted); max-width:60ch;">Good Corporate Affairs instinct is knowing in seconds what deserves a playful social reply, what to ignore, and what needs Policy &amp; Legal in the room.</p><button type="button" class="btn btn-z-blue" id="wildStartBtn">Start 6-Card Desk Sorter &rarr;</button>`;
      document.getElementById('wildStartBtn').addEventListener('click', start); return;
    }
    if (phase === 'done') {
      const verdict = score >= 5 ? 'VP-Ready Crisis Instinct!' : score >= 3 ? 'Solid Comms Radar!' : 'Keep the Policy Speed-Dial Handy!';
      root.innerHTML = `<span class="badge badge-blue">Final Score: ${score} / ${CARDS.length}</span><h2 style="margin:0.5rem 0 0.35rem;">${verdict}</h2><p style="color:var(--ink-muted);">Want the structured version of this instinct? Try Tool 05 (Reactive Moment Triage Calculator) inside the Comms Workbench.</p><div style="display:flex; gap:0.6rem; flex-wrap:wrap; margin-top:1rem;"><button type="button" class="btn btn-z-blue" id="wildReplayBtn">Play Again</button><a href="/projects/zillow-comms/?module=reactive-triage" class="btn btn-dark">Open Reactive Triage Tool &rarr;</a></div>`;
      document.getElementById('wildReplayBtn').addEventListener('click', start); return;
    }
    const c = CARDS[idx];
    root.innerHTML = `<div class="game-hud"><div><span class="badge badge-blue">Card ${idx + 1} of ${CARDS.length}</span><strong style="margin-left:0.5rem;">Score: ${score}</strong></div><div class="timer-badge ${sec <= 3 ? 'is-low' : ''}" id="cardTimer">${sec}s</div></div><div class="card card-muted" style="margin-bottom:1rem; border-left:4px solid var(--z-blue);"><span class="badge badge-neutral" style="margin-bottom:0.45rem;">${c.tag}</span><h2 style="margin:0 0 0.45rem; font-size:1.25rem;">${c.headline}</h2><p style="margin:0; color:var(--ink-muted); font-size:0.92rem;">${c.detail}</p></div>${phase === 'play' ? `<div class="grid-3"><button type="button" class="btn btn-z-blue" data-call="AMPLIFY">Amplify on Social</button><button type="button" class="btn btn-dark" data-call="PASS">Let It Pass</button><button type="button" class="btn btn-crimson" data-call="POLICY">Loop In Policy &amp; Legal</button></div>` : `<div class="${lastPick.ok ? 'alert-green' : 'alert-amber'}"><strong>${lastPick.ok ? 'Right Call!' : (lastPick.pick === 'TIMEOUT' ? 'Time Expired!' : 'Not Quite — Best Call: ' + LABELS[c.correct])}</strong><br>${c.why}</div><button type="button" class="btn btn-z-blue" id="wildNextBtn">${idx < CARDS.length - 1 ? 'Next Card →' : 'See Final Score →'}</button>`}`;
    root.querySelectorAll('[data-call]').forEach(b => b.addEventListener('click', () => choose(b.dataset.call)));
    document.getElementById('wildNextBtn')?.addEventListener('click', next);
  }
  render();
})();
