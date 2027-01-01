(function () {
  const root = document.getElementById('gameRoot');
  if (!root) return;

  const FORMATS = [
    { id: 'slack', label: '1 Line Slack Update', sub: 'Fast reminder or etiquette nudge' },
    { id: 'jobaid', label: '1 Page Job Aid', sub: 'Screenshot or quick steps at the desk' },
    { id: 'video', label: '90 Second Captioned Video', sub: 'Visual walkthrough people replay fast' },
    { id: 'workshop', label: 'Live Manager Workshop', sub: 'Practice tough conversations aloud' },
    { id: 'rise', label: 'Full Articulate Rise Course', sub: 'Multi step policy or certification track' }
  ];

  const ROUNDS = [
    {
      sender: 'Pat O\'Donnell (Internal Comms)',
      urgency: 'URGENT SLACK DM',
      prompt: 'Someone hit Reply All on the monthly company newsletter and asked to be removed from the list. Can we build a mandatory 45 minute SCORM module on email etiquette by Friday?',
      correct: 'slack',
      points: 20,
      why: 'One accidental Reply All is a quick behavioral reminder, not a skill deficit. A friendly 1 line Slack note (plus locking the newsletter group permissions) solves it in two minutes.'
    },
    {
      sender: 'Greg Miller (HR Business Partner)',
      urgency: 'LEADERSHIP REQUEST',
      prompt: 'Newly promoted managers are avoiding tough performance conversations during 1 on 1s and waiting until quarterly reviews. They know the theory, they freeze when emotions rise.',
      correct: 'workshop',
      points: 20,
      why: 'Confidence in tough human conversations grows through live practice and peer role play, not clicking Next on static slides. Pair a short pre watch clip with a 30 minute live manager workshop.'
    },
    {
      sender: 'Finance Operations Desk',
      urgency: 'FRIDAY AFTERNOON TICKET',
      prompt: 'Our expense portal moved the Submit Receipt button from the top left corner to the bottom right corner. Please launch a required e learning module for all 600 employees.',
      correct: 'jobaid',
      points: 20,
      why: 'Nobody needs a quiz to find a moved button. A 1 page annotated screenshot pinned in the expense channel and inside the 360Learning FAQ fixes it on the spot.'
    },
    {
      sender: 'Keisha Grant (People Operations)',
      urgency: 'ONBOARDING FEEDBACK',
      prompt: 'Remote new hires keep forgetting where to request software, check team goals, and log PTO during Week 2 because Day 1 had 18 welcome links.',
      correct: 'video',
      points: 20,
      why: 'A calm 90 second captioned walkthrough delivered on Day 15 shows the three exact bookmarks right when new hires need them without dumping another long manual.'
    },
    {
      sender: 'Tanya Cho (People Compliance)',
      urgency: 'ANNUAL AUDIT REQUIREMENT',
      prompt: 'Global employees must complete our updated Annual Data Privacy and Respectful Workplace scenarios across 4 policy tracks with auditable SCORM completion logs for regulators.',
      correct: 'rise',
      points: 20,
      why: 'Multi track scenarios plus strict compliance audit records truly earn a clean, accessible Articulate Rise SCORM module inside 360Learning.'
    }
  ];

  let started = false;
  let roundIdx = 0;
  let secondsLeft = 60;
  let timerHandle = null;
  let score = 0;
  let picked = null;
  let history = [];
  let finished = false;

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function startGame() {
    stopTimer();
    started = true;
    roundIdx = 0;
    secondsLeft = 60;
    score = 0;
    picked = null;
    history = [];
    finished = false;
    timerHandle = setInterval(() => {
      if (finished) { stopTimer(); return; }
      secondsLeft -= 1;
      if (secondsLeft <= 0) {
        secondsLeft = 0;
        finished = true;
        stopTimer();
        render();
      } else {
        const el = document.getElementById('gameClock');
        if (el) el.textContent = secondsLeft + 's left';
      }
    }, 1000);
    render();
  }

  function chooseFormat(fmtId) {
    if (picked || finished) return;
    const round = ROUNDS[roundIdx];
    picked = fmtId;
    const right = fmtId === round.correct;
    if (right) score += round.points;
    history.push({ round, picked: fmtId, right });
    render();
  }

  function nextRound() {
    if (roundIdx < ROUNDS.length - 1) {
      roundIdx += 1;
      picked = null;
      render();
    } else {
      finished = true;
      stopTimer();
      render();
    }
  }

  function sanityBadge(pts) {
    if (pts >= 100) return { title: 'Protected Every Calendar on Earth', note: 'You stopped 4 unnecessary courses and saved the full Rise build for the one ask that earned it.' };
    if (pts >= 80) return { title: 'Sharp Instructional Designer', note: 'Strong adult learning judgment. You spotted the real problem behind almost every Slack panic.' };
    if (pts >= 60) return { title: 'Surviving Tuesday Triage', note: 'Solid instincts, though a couple of slide decks still snuck onto the backlog.' };
    return { title: 'Drowning in Mandatory SCORM', note: 'Employees now have 14 overdue courses about moved buttons. Hit Play Again to protect their afternoons!' };
  }

  function render() {
    if (!started) {
      root.innerHTML = `
        <div style="text-align:center; padding:1.25rem 0.5rem;">
          <span class="badge badge-red">60 Second Instructional Design Sprint</span>
          <h2 style="margin:0.65rem 0 0.45rem; font-size:1.45rem;">Can you protect employee calendars from unnecessary courses?</h2>
          <p style="max-width:56ch; margin:0 auto 1.15rem; color:var(--ink-muted);">You will see 5 real world internal training requests. Pick the leanest format that actually solves the underlying human problem before the 60 second clock hits zero.</p>
          <button type="button" class="btn btn-rw-crimson" id="startGameBtn">Start 60 Second Triage</button>
        </div>
      `;
      document.getElementById('startGameBtn')?.addEventListener('click', startGame);
      return;
    }

    if (finished) {
      const verdict = sanityBadge(score);
      root.innerHTML = `
        <div class="game-hud">
          <div class="hud-pill">L&amp;D Sanity Score: ${score} / 100</div>
          <div class="hud-pill">Clock Remaining: ${secondsLeft}s</div>
        </div>
        <div class="card card-accent" style="--card-accent:var(--rw-pine); margin-bottom:1rem;">
          <span class="badge badge-green">Final Verdict</span>
          <h2 style="margin:0.5rem 0 0.3rem;">${esc(verdict.title)}</h2>
          <p style="margin:0; color:var(--ink-muted);">${esc(verdict.note)}</p>
        </div>
        <h3 style="margin:0 0 0.6rem;">Round Recap</h3>
        ${history.map((h, i) => {
          const rightFmt = FORMATS.find(f => f.id === h.round.correct)?.label || '';
          return `
            <div style="padding:0.75rem; border:1px solid var(--border); border-radius:8px; margin-bottom:0.55rem; background:${h.right ? 'var(--green-soft)' : 'var(--crimson-soft)'};">
              <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                <strong>Round ${i + 1}: ${esc(h.round.sender)}</strong>
                <span class="badge ${h.right ? 'badge-green' : 'badge-red'}">${h.right ? 'Right Call' : 'Best Fit: ' + esc(rightFmt)}</span>
              </div>
              <p style="margin:0.35rem 0 0; font-size:0.86rem;">${esc(h.round.why)}</p>
            </div>
          `;
        }).join('')}
        <div style="display:flex; gap:0.65rem; flex-wrap:wrap; margin-top:1rem;">
          <button type="button" class="btn btn-rw-crimson" id="replayBtn">Play Again</button>
          <a href="/projects/redwood-talent/?view=team&amp;module=kanban" class="btn btn-rw-pine">See Real Format Triage in Tool 03</a>
          <a href="/projects/spot-the-ai-slop/" class="btn btn-dark">Try Game 2: Spot the AI Slop</a>
        </div>
      `;
      document.getElementById('replayBtn')?.addEventListener('click', startGame);
      return;
    }

    const r = ROUNDS[roundIdx];
    const rightFmtLabel = FORMATS.find(f => f.id === r.correct)?.label || '';

    root.innerHTML = `
      <div class="game-hud">
        <div class="hud-pill">Round ${roundIdx + 1} of ${ROUNDS.length}</div>
        <div class="hud-pill">Sanity Score: ${score}</div>
        <div class="hud-pill" id="gameClock" style="color:var(--rw-crimson);">${secondsLeft}s left</div>
      </div>

      <div class="card card-accent" style="--card-accent:var(--rw-crimson);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
          <span class="badge badge-red">${esc(r.urgency)}</span>
          <span style="font-size:0.84rem; color:var(--ink-soft);">From: <strong>${esc(r.sender)}</strong></span>
        </div>
        <p style="font-size:1.05rem; font-weight:600; margin:0.7rem 0 0; color:var(--rw-charcoal);">&ldquo;${esc(r.prompt)}&rdquo;</p>
      </div>

      <div class="choice-grid">
        ${FORMATS.map(fmt => {
          let cls = '';
          if (picked) {
            if (fmt.id === r.correct) cls = 'is-correct';
            else if (fmt.id === picked) cls = 'is-wrong';
          }
          return `
            <button type="button" class="choice-btn ${cls}" data-choose-fmt="${esc(fmt.id)}" ${picked ? 'disabled' : ''}>
              <strong style="display:block; margin-bottom:0.2rem;">${esc(fmt.label)}</strong>
              <span style="font-size:0.82rem; color:var(--ink-muted);">${esc(fmt.sub)}</span>
            </button>
          `;
        }).join('')}
      </div>

      ${picked ? `
        <div class="note-callout" style="margin-top:1rem; border-left-color:${picked === r.correct ? 'var(--rw-pine)' : 'var(--rw-crimson)'};">
          <strong>${picked === r.correct ? 'Nice call (+20 points): ' + esc(rightFmtLabel) : 'Close! Better fit: ' + esc(rightFmtLabel)}</strong>
          <div>${esc(r.why)}</div>
        </div>
        <div style="margin-top:0.85rem;">
          <button type="button" class="btn btn-rw-crimson" id="nextRoundBtn">${roundIdx === ROUNDS.length - 1 ? 'See Final L&D Sanity Score' : 'Next Request'}</button>
        </div>
      ` : ''}
    `;

    root.querySelectorAll('[data-choose-fmt]').forEach(btn => {
      btn.addEventListener('click', () => chooseFormat(btn.dataset.chooseFmt));
    });
    document.getElementById('nextRoundBtn')?.addEventListener('click', nextRound);
  }

  render();
})();
