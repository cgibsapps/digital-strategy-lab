(function () {
  'use strict';
  const ROUNDS = [
    { time: 'Round 1 of 3 · 1:12 PM · Kitchen Island', title: 'The Awkward HOA & Neighborhood Curveball',
      story: 'A first-time buyer leans in quietly: “Love the kitchen, but honestly—are the HOA reserves a mess, and is this a good block for young families?”',
      choices: [
        { label: 'Use the ZPR-109 Fair Housing + Fact Check habit: promise to pull the official HOA reserve study tonight and share objective local amenities/links so they decide what fits.', tip: 'Zillow Academy Tip: ZPR-109 Fair Housing Refresher (2 min)', delta: { trust: +15, calm: +10, momentum: +10 }, outcome: 'You stay 100% Fair Housing compliant and build instant credibility by offering verified HOA documents instead of guessing.' },
        { label: 'Wing it: “Oh totally, tons of great families here and the HOA looks super solid to me!”', tip: 'Risky Habit: Steering + unverified HOA claim', delta: { trust: -15, calm: -5, momentum: -10 }, outcome: 'Red flag! Steering language violates Fair Housing standards, and when the buyer finds a $12k roof assessment later, trust craters.' },
        { label: 'Tell them you’ll ask the listing agent next week after the offer deadline.', tip: 'Missed Opportunity: Slow follow-through', delta: { trust: -5, calm: 0, momentum: -15 }, outcome: 'They smile politely, walk out to their car, and book a tour with another agent before dinner.' }
      ] },
    { time: 'Round 2 of 3 · 1:26 PM · Back Patio', title: 'The Hot Follow Up Boss Lead Texts Mid-Tour',
      story: 'Your phone buzzes in your pocket: a brand-new Zillow Preferred buyer just texted through Follow Up Boss asking to see a listing 10 minutes away at 3:00 PM—while your current buyers are mid-sentence.',
      choices: [
        { label: 'Stay present for 60 seconds, then between rooms tap your 1-tap FUB Smart Message (“In a showing now—I’ll call you at 1:45 PM and check 3:00 PM availability!”).', tip: 'Zillow Academy Tip: FUB-204 Smart Messages Between Showings (2 min)', delta: { trust: +10, calm: +15, momentum: +15 }, outcome: 'Both buyers feel respected! Your current tour stays focused, and your Follow Up Boss speed-to-lead clock stays under 2 minutes.' },
        { label: 'Step onto the lawn right now and take a 7-minute phone call while your current buyers wander awkwardly.', tip: 'Split Attention Trap', delta: { trust: -20, calm: -10, momentum: 0 }, outcome: 'Your current buyers wrap the tour early—nobody likes feeling like second priority.' },
        { label: 'Ignore the phone until 6:30 PM when you’re back at your desk.', tip: 'Speed-to-Lead Drop', delta: { trust: +5, calm: +5, momentum: -20 }, outcome: 'By 6:30 PM, that 3:00 PM lead already toured the home with someone else.' }
      ] },
    { time: 'Round 3 of 3 · 1:41 PM · Front Porch (Light Drizzle)', title: 'The Electronic Lockbox Jams on Your Next Showing',
      story: 'You arrive at Stop #2 with umbrella in hand. The smart lockbox blinks red twice and refuses to release the key while your buyers watch from the walkway.',
      choices: [
        { label: 'Use the 90-second ShowingTime backup card: reset Bluetooth, message the listing agent via the in-app thread, and walk the exterior lot & roofline with buyers for 3 minutes.', tip: 'Zillow Academy Tip: Quick-Access Lockbox Protocol (90 sec)', delta: { trust: +15, calm: +15, momentum: +10 }, outcome: 'The listing agent sends the backup code in 90 seconds, and your buyers praise how thoroughly you inspected the grading and gutters.' },
        { label: 'Aggressively rattle the lockbox for four solid minutes while muttering at your phone.', tip: 'Panic Spiral', delta: { trust: -10, calm: -20, momentum: -5 }, outcome: 'Rain drips down everyone’s collars and the mood turns tense before you even open the door.' },
        { label: 'Cancel the showing on the spot and tell them to look at the photos online instead.', tip: 'Premature Bailout', delta: { trust: -15, calm: 0, momentum: -20 }, outcome: 'They drove 25 minutes across town for this house—canceling without trying the backup code kills the afternoon.' }
      ] }
  ];
  const root = document.getElementById('ohRoot');
  let rIdx = 0, stats = { trust: 70, calm: 75, momentum: 70 }, picked = null;
  const clamp = v => Math.max(0, Math.min(100, v));
  function reset() { rIdx = 0; stats = { trust: 70, calm: 75, momentum: 70 }; picked = null; render(); }
  function renderMeters() {
    return `<div class="grid-3" style="margin-bottom:1.1rem;"><div class="kpi-tile"><div class="kpi-label">Client Trust</div><div class="kpi-value">${stats.trust}%</div><div class="bar-track"><div class="bar-fill bar-fill-blue" style="width:${stats.trust}%"></div></div></div><div class="kpi-tile"><div class="kpi-label">Agent Calm</div><div class="kpi-value">${stats.calm}%</div><div class="bar-track"><div class="bar-fill bar-fill-green" style="width:${stats.calm}%"></div></div></div><div class="kpi-tile"><div class="kpi-label">Deal Momentum</div><div class="kpi-value">${stats.momentum}%</div><div class="bar-track"><div class="bar-fill bar-fill-deep" style="width:${stats.momentum}%"></div></div></div></div>`;
  }
  function render() {
    if (rIdx >= ROUNDS.length) {
      const avg = Math.round((stats.trust + stats.calm + stats.momentum) / 3);
      const badge = avg >= 88 ? 'Zillow Preferred Pro — Effortless Showing!' : avg >= 70 ? 'Solid Save — Clients Are Still Smiling!' : 'Rough Saturday — Time for a 5-Min Academy Refresher!';
      root.innerHTML = `${renderMeters()}<span class="badge badge-green">Open House Complete &middot; Score ${avg}/100</span><h2 style="margin:0.55rem 0 0.4rem;">${badge}</h2><p style="color:var(--ink-muted);">Notice why short 2-minute Zillow Academy refreshers beat 45-minute courses: agents use them right in the driveway before walking inside.</p><div style="display:flex; gap:0.6rem; flex-wrap:wrap; margin-top:1rem;"><button type="button" class="btn btn-z-blue" id="ohReplayBtn">Play Again</button><a href="/projects/zillow-academy/?view=agent&amp;module=guide-finder" class="btn btn-dark">Try 5-Minute Agent Guide Finder &rarr;</a></div>`;
      document.getElementById('ohReplayBtn').addEventListener('click', reset); return;
    }
    const r = ROUNDS[rIdx];
    root.innerHTML = `${renderMeters()}<span class="badge badge-blue">${r.time}</span><h2 style="margin:0.5rem 0 0.35rem;">${r.title}</h2><p style="font-size:0.98rem; color:var(--ink); margin:0 0 1rem;">${r.story}</p>${picked === null ? `<div style="display:flex; flex-direction:column; gap:0.6rem;">${r.choices.map((c, i) => `<button type="button" class="gate-option-btn" data-pick="${i}"><div class="gate-opt-head"><span class="gate-opt-cat">Option ${i + 1}</span></div><div class="gate-opt-title">${c.label}</div></button>`).join('')}</div>` : `<div class="${picked.delta.trust > 0 ? 'alert-green' : 'alert-amber'}"><strong>${picked.tip}</strong><br>${picked.outcome}</div><button type="button" class="btn btn-z-blue" id="ohNextBtn">${rIdx < ROUNDS.length - 1 ? 'Next Showing Curveball →' : 'See Showing Recap →'}</button>`}`;
    root.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => { picked = r.choices[Number(b.dataset.pick)]; stats.trust = clamp(stats.trust + picked.delta.trust); stats.calm = clamp(stats.calm + picked.delta.calm); stats.momentum = clamp(stats.momentum + picked.delta.momentum); render(); }));
    document.getElementById('ohNextBtn')?.addEventListener('click', () => { picked = null; rIdx++; render(); });
  }
  render();
})();
