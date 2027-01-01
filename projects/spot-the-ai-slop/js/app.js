(function () {
  const root = document.getElementById('slopRoot');
  if (!root) return;

  const DEFECTS = [
    { id: 'buzzwords', label: 'Corporate Buzzword Filler' },
    { id: 'patronizing', label: 'Patronizing Tone for Veteran Managers' },
    { id: 'hallucination', label: 'Hallucinated HR Policy Rule' },
    { id: 'overload', label: 'Wall of Text Cognitive Overload' },
    { id: 'accessibility', label: 'Missing Captions & Accessibility Blocker' }
  ];

  const ROUNDS = [
    {
      moduleName: 'New Hire Welcome Card (Draft)',
      author: 'Raw Paste (Skipped Shared Skill)',
      rawSnippet: 'In today\'s fast paced global ecosystem, we must synergistically leverage cross functional alignment and circle back around the bend to unlock transformative excellence across every touchpoint of your onboarding journey.',
      correct: 'buzzwords',
      why: 'Forty words and not a single concrete instruction. Busy new hires tune out immediately when training reads like a buzzword generator.',
      cleanedSnippet: 'Welcome to Redwood! In your first week, bookmark three places: HRIS for time off, IT Desk for app access, and 360Learning for your team checklist. Ask any question out loud in your team channel.'
    },
    {
      moduleName: 'People Leader Lab: Delegation Tip',
      author: 'Raw Paste (Skipped Shared Skill)',
      rawSnippet: 'Great job deciding to become a manager! Remember: listening is super important! When your direct report talks, nod your head nicely and write down words on paper so they feel heard. You got this, superstar!',
      correct: 'patronizing',
      why: 'Experienced engineers and sales leads find childish cheerleading insulting. Adult learners respect direct peer examples over pep talk fluff.',
      cleanedSnippet: 'When delegating a high stakes project, agree on two check in dates up front and clarify which decisions your teammate owns outright versus which ones need a quick review.'
    },
    {
      moduleName: 'HR & Benefits Quick Guide (Draft)',
      author: 'Raw Paste (Skipped Shared Skill)',
      rawSnippet: 'All Redwood employees automatically receive 45 paid sabbatical days after 6 months and may roll over up to 200 unused PTO hours into cash every December 15 without manager approval.',
      correct: 'hallucination',
      why: 'The model invented generous policy numbers out of thin air. Publishing unverified HR or payroll figures creates instant confusion and legal headaches.',
      cleanedSnippet: '[HUMAN REVIEW REQUIRED: Confirm current US and global PTO accrual and carryover limits with People Ops.] View your live time off balance and regional policy summary directly inside the HRIS portal.'
    },
    {
      moduleName: 'Quarterly Performance Prep Slide 2',
      author: 'Raw Paste (Skipped Shared Skill)',
      rawSnippet: 'Before opening the calibration sheet ensure you review every quarterly goal, Slack thread, project retrospective, Jira ticket, peer review comment, customer escalation log, attendance calendar, and career ladder rubric across all 9 competencies in one sitting so you can synthesize a comprehensive 1,200 word narrative covering past performance, behavioral growth, team contribution, future stretch milestones, and cross team dependencies before Tuesday at noon.',
      correct: 'overload',
      why: 'A 70 word single sentence wall of text overwhelms busy managers. Chunking it into 3 short steps makes people actually follow the process.',
      cleanedSnippet: 'Prep each review in 15 minutes:\n1. Pick 2 specific project wins from your 1 on 1 notes.\n2. Note 1 observable habit worth repeating.\n3. Draft 2 realistic Q3 growth goals to discuss together.'
    },
    {
      moduleName: 'Remote Setup 60s Video Export',
      author: 'Raw Paste (Skipped Shared Skill)',
      rawSnippet: 'Video clip uploaded as final_v2.mp4. On screen text uses light grey 11px font over a bright white screenshot. Caption file: None attached ("people can just turn their speakers up").',
      correct: 'accessibility',
      why: 'Missing WebVTT captions and low contrast text fail WCAG AA accessibility standards and block deaf colleagues or anyone watching quietly.',
      cleanedSnippet: 'Video passes WCAG AA contrast (dark bar behind bold white type), includes descriptive image alt text, and ships with a validated WebVTT (.vtt) caption track tested on desktop and mobile.'
    }
  ];

  let idx = 0;
  let score = 0;
  let picked = null;
  let skillApplied = false;
  let finished = false;

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function restart() {
    idx = 0;
    score = 0;
    picked = null;
    skillApplied = false;
    finished = false;
    render();
  }

  function render() {
    if (finished) {
      root.innerHTML = `
        <div class="game-hud">
          <div class="hud-pill">Red Pen Editor Score: ${score} / 100</div>
          <div class="hud-pill">5 of 5 Drafts Cleaned</div>
        </div>
        <div class="card card-accent" style="--card-accent:var(--rw-pine); margin-bottom:1rem;">
          <span class="badge badge-green">360Learning Catalog Protected</span>
          <h2 style="margin:0.45rem 0 0.35rem;">${score >= 80 ? 'Sharp Quality Eye! Nothing sloppy gets past your review desk.' : 'Good Practice Run! Shared Claude Skills catch these habits early.'}</h2>
          <p style="margin:0; color:var(--ink-muted);">AI drafts speed up first passes, while human judgment and tested shared skills protect tone, policy accuracy, and accessibility before anything reaches employees.</p>
        </div>
        <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-rw-pine" id="replaySlopBtn">Play Again</button>
          <a href="/projects/redwood-talent/?view=team&amp;module=skill-lab" class="btn btn-rw-crimson">Inspect Shared Claude Skills (Tool 01)</a>
          <a href="/projects/need-a-course-or-not/" class="btn btn-dark">Try Game 1: Need a 45 Min Course?</a>
        </div>
      `;
      document.getElementById('replaySlopBtn')?.addEventListener('click', restart);
      return;
    }

    const r = ROUNDS[idx];
    const rightLabel = DEFECTS.find(d => d.id === r.correct)?.label || '';

    root.innerHTML = `
      <div class="game-hud">
        <div class="hud-pill">Draft ${idx + 1} of ${ROUNDS.length}</div>
        <div class="hud-pill">Editor Score: ${score} / 100</div>
      </div>

      <div class="slop-compare">
        <div class="slop-pane is-raw">
          <span class="badge badge-red">${esc(r.author)}</span>
          <h3 style="margin:0.45rem 0 0.35rem; font-size:1.05rem;">${esc(r.moduleName)}</h3>
          <p style="margin:0; font-size:0.94rem; color:#2B2523; white-space:pre-line;">${esc(r.rawSnippet)}</p>
        </div>
        <div class="slop-pane ${skillApplied ? 'is-clean' : ''}" style="${skillApplied ? '' : 'background:var(--surface-tint); display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center;'}">
          ${skillApplied ? `
            <span class="badge badge-green">Shared Claude Skill Applied + Human Checked</span>
            <h3 style="margin:0.45rem 0 0.35rem; font-size:1.05rem;">Ready for 360Learning</h3>
            <p style="margin:0; font-size:0.93rem; color:#134234; white-space:pre-line;">${esc(r.cleanedSnippet)}</p>
          ` : `
            <strong style="margin-bottom:0.35rem;">Spot the defect first</strong>
            <p style="margin:0; font-size:0.86rem; color:var(--ink-muted); max-width:34ch;">Pick the main problem below, then click <strong>Run Shared Skill</strong> to watch the cleaned, human verified draft snap into place.</p>
          `}
        </div>
      </div>

      <h4 style="margin:1rem 0 0.35rem;">What is the biggest blocker before clicking Publish?</h4>
      <div class="choice-grid">
        ${DEFECTS.map(d => {
          let cls = '';
          if (picked) {
            if (d.id === r.correct) cls = 'is-correct';
            else if (d.id === picked) cls = 'is-wrong';
          }
          return `<button type="button" class="choice-btn ${cls}" data-pick-defect="${esc(d.id)}" ${picked ? 'disabled' : ''}><strong>${esc(d.label)}</strong></button>`;
        }).join('')}
      </div>

      ${picked ? `
        <div class="note-callout" style="margin-top:0.95rem; border-left-color:${picked === r.correct ? 'var(--rw-pine)' : 'var(--rw-crimson)'};">
          <strong>${picked === r.correct ? 'Good catch (+20 points): ' + esc(rightLabel) : 'Look closely: main blocker is ' + esc(rightLabel)}</strong>
          <div>${esc(r.why)}</div>
        </div>
        <div style="display:flex; gap:0.6rem; flex-wrap:wrap; margin-top:0.85rem;">
          ${!skillApplied ? `<button type="button" class="btn btn-rw-pine" id="applySkillFixBtn">Run Shared Skill</button>` : ''}
          <button type="button" class="btn btn-rw-crimson" id="nextSlopBtn">${idx === ROUNDS.length - 1 ? 'See Final Editor Score' : 'Next Draft'}</button>
        </div>
      ` : ''}
    `;

    root.querySelectorAll('[data-pick-defect]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (picked) return;
        picked = btn.dataset.pickDefect;
        if (picked === r.correct) score += 20;
        render();
      });
    });

    document.getElementById('applySkillFixBtn')?.addEventListener('click', () => {
      skillApplied = true;
      render();
    });

    document.getElementById('nextSlopBtn')?.addEventListener('click', () => {
      if (idx < ROUNDS.length - 1) {
        idx += 1;
        picked = null;
        skillApplied = false;
        render();
      } else {
        finished = true;
        render();
      }
    });
  }

  render();
})();
