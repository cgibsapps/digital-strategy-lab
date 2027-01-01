(function () {
  const DATA = window.REDWOOD_TALENT_DATA;
  if (!DATA) return;

  const STORAGE_KEY = 'cgibsonlab_redwood_talent_v1';
  const WIP_CAP = 3;

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function defaultState() {
    return {
      activeModule: 'skill-lab',
      viewMode: 'team',
      selectedSkillId: 'manager-coaching-scenario',
      selectedRawId: 'raw-feedback',
      skillRunResultId: null,
      pushedToQa: false,
      selectedStoryboardId: 'sb-feedback',
      videoSec: 0,
      captionsOn: true,
      kanban: JSON.parse(JSON.stringify(DATA.initialKanban)),
      qaCourses: JSON.parse(JSON.stringify(DATA.initialQaCourses)),
      selectedQaId: 'qa-feedback',
      selectedTicketId: 'TK 401',
      ticketPicks: {},
      selectedSmeId: 'sme-2',
      coachedSmes: {}
    };
  }

  let state = loadState();
  let videoPlaying = false;
  let videoTimer = null;
  let tourStep = 0;

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const base = defaultState();
      const merged = saved ? { ...base, ...JSON.parse(saved) } : base;
      const params = new URLSearchParams(window.location.search);
      const mod = params.get('module');
      const vw = params.get('view');
      if (mod && DATA.modules.some(m => m.id === mod)) merged.activeModule = mod;
      if (vw === 'team' || vw === 'sme') merged.viewMode = vw;
      return merged;
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function stopVideo() {
    videoPlaying = false;
    if (videoTimer) {
      clearInterval(videoTimer);
      videoTimer = null;
    }
  }

  function toast(msg) {
    const el = document.getElementById('portalToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('is-visible'), 2800);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => toast(label + ' copied to clipboard'))
        .catch(() => toast(label + ' ready to copy from the preview'));
    } else {
      toast(label + ' ready to copy from the preview');
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 500);
    toast('Downloaded ' + filename);
  }

  function formatVttTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return '00:' + m + ':' + s + '.000';
  }

  function buildWebVtt(sb) {
    const lines = ['WEBVTT', ''];
    sb.scenes.forEach((sc, idx) => {
      lines.push(String(idx + 1));
      lines.push(formatVttTime(sc.start) + ' --> ' + formatVttTime(sc.end));
      lines.push(sc.caption);
      lines.push('');
    });
    return lines.join('\n');
  }

  function getActiveModuleMeta() {
    return DATA.modules.find(m => m.id === state.activeModule) || DATA.modules[0];
  }

  function effectiveView() {
    const meta = getActiveModuleMeta();
    return meta.viewScope === 'both' ? state.viewMode : 'team';
  }

  function getPublishReadiness() {
    const total = state.qaCourses.length;
    const ready = state.qaCourses.filter(c => c.published).length;
    return { ready, total, pct: Math.round((ready / total) * 100) };
  }

  function renderPulseStrip() {
    const strip = document.getElementById('livePulseStrip');
    if (!strip) return;
    const wipCount = state.kanban.filter(k => k.column === 'in-progress').length;
    const pub = getPublishReadiness();
    const skillChamps = DATA.smeAuthors.filter(a => a.usesSharedSkill || state.coachedSmes[a.id]).length;
    const wipWarn = wipCount > WIP_CAP;

    strip.innerHTML = `
      <div class="pulse-tile">
        <span class="pulse-label">Shared Claude Skills</span>
        <strong class="pulse-value">${DATA.skills.length} Tested</strong>
        <span class="pulse-sub">Versioned Markdown cards</span>
      </div>
      <div class="pulse-tile ${wipWarn ? 'is-alert' : ''}">
        <span class="pulse-label">Kanban Active WIP</span>
        <strong class="pulse-value">${wipCount} / ${WIP_CAP} Cap</strong>
        <span class="pulse-sub">${wipWarn ? 'Over WIP cap: pause new pulls' : 'Pull flow healthy'}</span>
      </div>
      <div class="pulse-tile ${pub.pct === 100 ? 'is-good' : ''}">
        <span class="pulse-label">360Learning Publish Ready</span>
        <strong class="pulse-value">${pub.pct}%</strong>
        <span class="pulse-sub">${pub.ready} of ${pub.total} internal builds live</span>
      </div>
      <div class="pulse-tile">
        <span class="pulse-label">SME Skill Adoption</span>
        <strong class="pulse-value">${skillChamps} of ${DATA.smeAuthors.length}</strong>
        <span class="pulse-sub">Active or coached authors</span>
      </div>
    `;
  }

  function renderViewSwitcher() {
    const bar = document.getElementById('viewSwitcherBar');
    if (!bar) return;
    const meta = getActiveModuleMeta();
    const vw = effectiveView();
    if (meta.viewScope === 'both') {
      bar.innerHTML = `
        <div class="view-pill-group" role="group" aria-label="Switch perspective">
          <button type="button" class="view-pill ${vw === 'team' ? 'is-active' : ''}" data-set-view="team" aria-pressed="${vw === 'team'}">Talent &amp; Learning View</button>
          <button type="button" class="view-pill ${vw === 'sme' ? 'is-active' : ''}" data-set-view="sme" aria-pressed="${vw === 'sme'}">${meta.id === 'storyboarder' ? 'Learner Preview' : 'SME Author View'}</button>
        </div>
        <span class="view-hint">${vw === 'team' ? 'Showing full internal workflows, guardrails, and QA links.' : 'Showing the simplified screen an SME author or employee sees.'}</span>
      `;
      bar.querySelectorAll('[data-set-view]').forEach(btn => {
        btn.addEventListener('click', () => {
          stopVideo();
          state.viewMode = btn.dataset.setView;
          saveState();
          renderAll();
        });
      });
    } else {
      bar.innerHTML = `
        <span class="badge badge-black">Internal Talent &amp; Learning Workspace</span>
        <span class="view-hint">Tool ${esc(meta.number)} stays internal so employees and SMEs never wade through Kanban limits, SCORM gates, or HRIS logs.</span>
      `;
    }
  }

  function renderTabs() {
    const tabList = document.getElementById('moduleTabList');
    const mobList = document.getElementById('mobSheetList');
    const meta = getActiveModuleMeta();
    const idx = DATA.modules.findIndex(m => m.id === meta.id);
    const vw = effectiveView();

    document.getElementById('tabRailCounter').textContent =
      (vw === 'team' ? 'TALENT & LEARNING VIEW' : 'SME / LEARNER VIEW') + ' · ' + (idx + 1) + ' OF ' + DATA.modules.length + ' TOOLS';
    document.getElementById('mobPickerPos').textContent = meta.number + '/0' + DATA.modules.length;
    document.getElementById('mobPickerName').textContent = vw === 'sme' && meta.smeTitle ? meta.smeTitle : meta.teamTitle;
    document.getElementById('stageTitle').textContent = meta.number + ' · ' + (vw === 'sme' && meta.smeTitle ? meta.smeTitle : meta.teamTitle);
    document.getElementById('stageTechRule').textContent = vw === 'sme' && meta.smeSummary ? meta.smeSummary : meta.teamSummary;

    if (tabList) {
      tabList.innerHTML = DATA.modules.map(m => {
        const active = m.id === meta.id;
        return `<button type="button" class="tab-btn ${active ? 'is-active' : ''}" role="tab" aria-selected="${active}" data-mod-id="${esc(m.id)}">
          <span class="tab-num">${esc(m.number)}</span>
          <span class="tab-name">${esc(m.teamTitle)}</span>
        </button>`;
      }).join('');
      tabList.querySelectorAll('[data-mod-id]').forEach(btn => {
        btn.addEventListener('click', () => switchModule(btn.dataset.modId));
      });
    }

    if (mobList) {
      mobList.innerHTML = DATA.modules.map(m => {
        const active = m.id === meta.id;
        return `<button type="button" class="mob-sheet-item ${active ? 'is-active' : ''}" data-mob-mod="${esc(m.id)}">
          <span class="mob-sheet-num">${esc(m.number)}</span>
          <span><strong>${esc(m.teamTitle)}</strong><small>${esc(m.tag)}</small></span>
        </button>`;
      }).join('');
      mobList.querySelectorAll('[data-mob-mod]').forEach(btn => {
        btn.addEventListener('click', () => {
          document.getElementById('mobToolSheet').hidden = true;
          document.getElementById('mobOpenSheetBtn').setAttribute('aria-expanded', 'false');
          switchModule(btn.dataset.mobMod);
        });
      });
    }
  }

  function switchModule(modId) {
    stopVideo();
    state.activeModule = modId;
    saveState();
    renderAll();
  }

  function renderSkillLab(stage, vw) {
    const skill = DATA.skills.find(s => s.id === state.selectedSkillId) || DATA.skills[0];
    const raw = DATA.rawInputs.find(r => r.id === state.selectedRawId) || DATA.rawInputs[0];

    if (vw === 'sme') {
      stage.innerHTML = `
        <div class="card card-accent" style="--card-accent:var(--rw-pine); margin-bottom:1rem;">
          <h3 style="margin:0 0 0.35rem;">Pick a Ready Prompt Card (SME Author View)</h3>
          <p style="margin:0; font-size:0.9rem; color:var(--ink-muted);">Skip staring at a blank course outline. Pick the card that matches your topic, copy it into Claude, paste your rough notes underneath, and check any highlighted review items.</p>
        </div>
        <div class="pill-row" style="margin-bottom:1rem;">
          ${DATA.skills.map(s => `<button type="button" class="filter-pill ${s.id === skill.id ? 'is-active' : ''}" data-pick-skill="${esc(s.id)}">${esc(s.title)}</button>`).join('')}
        </div>
        <div class="grid-2">
          <div class="card">
            <span class="badge badge-green">Tested ${esc(skill.version)}</span>
            <h3 style="margin:0.5rem 0 0.35rem;">${esc(skill.title)}</h3>
            <p style="font-size:0.9rem; color:var(--ink-muted); margin:0 0 0.85rem;">${esc(skill.bestFor)}</p>
            <h4 style="margin:0 0 0.45rem; font-size:0.92rem;">How to run it in 3 steps</h4>
            <ol style="margin:0; padding-left:1.2rem; font-size:0.89rem; color:var(--ink);">
              ${skill.smeQuickSteps.map(st => `<li style="margin-bottom:0.35rem;">${esc(st)}</li>`).join('')}
            </ol>
          </div>
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <h4 style="margin:0;">Copy Ready Prompt Card</h4>
              <button type="button" class="btn btn-rw-pine btn-sm" id="copySmePromptBtn">Copy Prompt Card</button>
            </div>
            <pre class="code-sheet">${esc(skill.smePromptCard)}</pre>
          </div>
        </div>
      `;
      stage.querySelectorAll('[data-pick-skill]').forEach(btn => {
        btn.addEventListener('click', () => { state.selectedSkillId = btn.dataset.pickSkill; saveState(); renderAll(); });
      });
      document.getElementById('copySmePromptBtn')?.addEventListener('click', () => copyText(skill.smePromptCard, 'SME Prompt Card'));
      return;
    }

    const activeResult = state.skillRunResultId === raw.id;
    const sb = DATA.storyboards.find(b => b.id === raw.storyboardId) || DATA.storyboards[0];

    stage.innerHTML = `
      <div class="card card-accent" style="--card-accent:var(--rw-crimson); margin-bottom:1.1rem;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.85rem; flex-wrap:wrap;">
          <div style="max-width:65ch;">
            <span class="badge badge-red">30 Second Test Drive</span>
            <h3 style="margin:0.45rem 0 0.3rem;">Run a Shared Claude Skill on Raw Internal Notes</h3>
            <p style="margin:0; font-size:0.9rem; color:var(--ink-muted);">Select an incoming HR or manager note dump, apply the shared skill to see the outline, 60 second video storyboard, and red Human Review flags, then send it straight to Tool 04&rsquo;s 360Learning QA Gate.</p>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-rw-crimson btn-sm" id="runSkillDemoBtn">Apply Shared Skill + Preview Video Storyboard</button>
          </div>
        </div>

        <div class="grid-2" style="margin-top:0.95rem;">
          <div>
            <label for="rawInputSelect" style="display:block; font-weight:700; font-size:0.84rem; margin-bottom:0.35rem;">Incoming Messy Source Notes</label>
            <select id="rawInputSelect" style="width:100%; padding:0.55rem 0.65rem; border:1px solid var(--border-strong); border-radius:7px; background:#fff; margin-bottom:0.55rem;">
              ${DATA.rawInputs.map(r => `<option value="${esc(r.id)}" ${r.id === raw.id ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}
            </select>
            <div style="font-size:0.82rem; color:var(--ink-soft); margin-bottom:0.35rem;">Submitted by: <strong>${esc(raw.submittedBy)}</strong></div>
            <pre class="code-sheet" style="background:#FAF8F5; color:#2B2523; border-color:var(--border);">${esc(raw.rawText)}</pre>
          </div>
          <div>
            ${activeResult ? `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.45rem;">
                <span class="badge badge-green">Skill Output Ready</span>
                <span class="badge badge-red">2 Human Review Flags</span>
              </div>
              <h4 style="margin:0 0 0.4rem;">Structured Adult Learning Outline</h4>
              <ul style="margin:0 0 0.75rem; padding-left:1.15rem; font-size:0.87rem;">
                ${raw.generatedOutline.map(line => `<li style="margin-bottom:0.3rem;">${esc(line)}</li>`).join('')}
              </ul>
              ${raw.humanFlags.map(fl => `
                <div class="flag-box">
                  <strong style="color:var(--rw-crimson); font-size:0.82rem;">HUMAN REVIEW REQUIRED</strong>
                  <div style="font-size:0.85rem; margin-top:0.15rem;">${esc(fl.replace('Human Review Required: ', ''))}</div>
                </div>
              `).join('')}
              <div style="background:var(--rw-pine-soft); border:1px solid #B7DDD0; border-radius:7px; padding:0.65rem 0.8rem; margin:0.65rem 0; font-size:0.85rem;">
                <strong>60 Second Captioned Storyboard Ready:</strong> ${esc(raw.videoPreviewSummary)}
              </div>
              <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.65rem;">
                <button type="button" class="btn btn-rw-crimson btn-sm" id="sendToQaGateBtn">Send to Tool 04 QA Gate</button>
                <button type="button" class="btn btn-rw-pine btn-sm" id="jumpVideoPreviewBtn">Play 60s Captioned Video (Tool 02)</button>
              </div>
            ` : `
              <div style="border:1.5px dashed var(--border-strong); border-radius:8px; padding:1.35rem; text-align:center; background:var(--surface-tint); height:100%; display:flex; flex-direction:column; justify-content:center; align-items:center;">
                <strong style="font-size:0.96rem; margin-bottom:0.35rem;">Waiting for Shared Skill Run</strong>
                <p style="font-size:0.87rem; color:var(--ink-muted); margin:0 0 0.85rem; max-width:38ch;">Click <strong>Apply Shared Skill + Preview Video Storyboard</strong> to convert these rough bullets into a structured outline, a 60 second captioned video plan, and human review locks.</p>
                <button type="button" class="btn btn-rw-crimson btn-sm" id="runSkillInlineBtn">Run Shared Skill Now</button>
              </div>
            `}
          </div>
        </div>
      </div>

      <h3 style="margin:0 0 0.55rem;">Shared Claude Skills Library (4 Exportable Markdown Files)</h3>
      <div class="pill-row" style="margin-bottom:0.9rem;">
        ${DATA.skills.map(s => `<button type="button" class="filter-pill ${s.id === skill.id ? 'is-active' : ''}" data-pick-skill="${esc(s.id)}">${esc(s.title)} (${esc(s.version)})</button>`).join('')}
      </div>
      <div class="grid-2">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.45rem;">
            <div>
              <span class="badge badge-black">${esc(skill.fileName)}</span>
              <span class="badge badge-green">${esc(skill.version)}</span>
            </div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm" id="copyMdSkillBtn">Copy Markdown</button>
              <button type="button" class="btn btn-rw-pine btn-sm" id="dlMdSkillBtn">Download .md</button>
            </div>
          </div>
          <p style="font-size:0.87rem; color:var(--ink-muted); margin:0 0 0.5rem;"><strong>Audience:</strong> ${esc(skill.audience)} &middot; ${esc(skill.bestFor)}</p>
          <pre class="code-sheet">${esc(skill.markdown)}</pre>
        </div>
        <div class="card">
          <h4 style="margin:0 0 0.55rem;">Skill Testing &amp; Version Log</h4>
          <p style="font-size:0.86rem; color:var(--ink-muted); margin:0 0 0.75rem;">Every shared skill is tested on real messy notes and updated whenever an edge case shows up during QA review.</p>
          ${skill.changelog.map(ch => `
            <div style="padding:0.65rem 0.8rem; border:1px solid var(--border); border-radius:7px; background:var(--surface-tint); margin-bottom:0.55rem;">
              <span class="badge badge-red">${esc(ch.ver)}</span>
              <p style="margin:0.35rem 0 0; font-size:0.86rem;">${esc(ch.note)}</p>
            </div>
          `).join('')}
          <div class="note-callout" style="margin-top:0.75rem;">
            <strong>Why Markdown Skills Beat One Off Prompts</strong>
            Saving tone rules, word caps, and Human Review locks inside versioned files means teammates and SMEs get reliable drafts on the first try.
          </div>
        </div>
      </div>
    `;

    const triggerSkillRun = () => {
      state.skillRunResultId = raw.id;
      state.selectedSkillId = raw.skillId;
      state.selectedStoryboardId = raw.storyboardId;
      saveState();
      renderAll();
      toast('Shared skill applied: outline, storyboard, and 2 Human Review flags ready');
    };

    document.getElementById('rawInputSelect')?.addEventListener('change', (e) => {
      state.selectedRawId = e.target.value;
      const picked = DATA.rawInputs.find(r => r.id === state.selectedRawId);
      if (picked) state.selectedSkillId = picked.skillId;
      saveState();
      renderAll();
    });
    document.getElementById('runSkillDemoBtn')?.addEventListener('click', triggerSkillRun);
    document.getElementById('runSkillInlineBtn')?.addEventListener('click', triggerSkillRun);
    document.getElementById('sendToQaGateBtn')?.addEventListener('click', () => {
      state.pushedToQa = true;
      state.selectedQaId = raw.qaCourseId;
      state.activeModule = 'qa-gate';
      saveState();
      renderAll();
      toast('Opened Tool 04 QA Gate: clear the WebVTT caption and SCORM blockers to reach 100%');
    });
    document.getElementById('jumpVideoPreviewBtn')?.addEventListener('click', () => {
      state.selectedStoryboardId = sb.id;
      state.videoSec = 0;
      state.activeModule = 'storyboarder';
      saveState();
      renderAll();
    });
    stage.querySelectorAll('[data-pick-skill]').forEach(btn => {
      btn.addEventListener('click', () => { state.selectedSkillId = btn.dataset.pickSkill; saveState(); renderAll(); });
    });
    document.getElementById('copyMdSkillBtn')?.addEventListener('click', () => copyText(skill.markdown, skill.fileName));
    document.getElementById('dlMdSkillBtn')?.addEventListener('click', () => downloadFile(skill.fileName, skill.markdown, 'text/markdown;charset=utf-8'));
  }

  function renderStoryboarder(stage, vw) {
    const sb = DATA.storyboards.find(b => b.id === state.selectedStoryboardId) || DATA.storyboards[0];
    const sec = Math.max(0, Math.min(59, state.videoSec));
    const scene = sb.scenes.find(s => sec >= s.start && sec < s.end) || sb.scenes[sb.scenes.length - 1];
    const sceneIdx = sb.scenes.indexOf(scene);

    const playerHtml = `
      <div class="video-stage">
        <div class="video-canvas">
          <div class="video-top-meta">
            <span class="video-scene-pill">${esc(scene.visualTag)}</span>
            <span>${esc(sb.audience)} &middot; 60 Second Captioned Learning Clip</span>
          </div>
          <div class="video-slide-grid">
            <div>
              <h3 class="video-slide-title">${esc(scene.headline)}</h3>
              <p class="video-slide-copy">${esc(scene.body)}</p>
            </div>
            <div class="video-visual-box">
              <div style="font-family:var(--font-mono); font-size:0.74rem; color:#FFD6D9; margin-bottom:0.45rem; font-weight:700;">${esc(scene.diagramTitle)}</div>
              ${scene.diagramItems.map(item => `<div style="background:rgba(255,255,255,0.1); border-radius:6px; padding:0.45rem 0.6rem; font-size:0.83rem; margin-bottom:0.35rem; text-align:left;">${esc(item)}</div>`).join('')}
            </div>
          </div>
          ${state.captionsOn ? `<div class="video-caption-bar" aria-live="polite">${esc(scene.caption)}</div>` : ''}
        </div>
        <div class="video-controls">
          <button type="button" class="btn btn-rw-crimson btn-sm" id="playPauseVidBtn">${videoPlaying ? 'Pause' : 'Play 60s Preview'}</button>
          <button type="button" class="btn btn-on-dark btn-sm" id="restartVidBtn">Restart</button>
          <div class="video-scrubber">
            <span class="video-time" id="vidTimeLabel">00:${String(sec).padStart(2, '0')} / 01:00</span>
            <input type="range" id="vidScrubRange" min="0" max="59" value="${sec}" aria-label="Scrub video timeline">
          </div>
          <button type="button" class="btn btn-sm ${state.captionsOn ? 'btn-rw-pine' : 'btn-on-dark'}" id="toggleCcBtn">CC: ${state.captionsOn ? 'ON' : 'OFF'}</button>
          ${vw === 'team' ? `<button type="button" class="btn btn-on-dark btn-sm" id="dlVttBtn">Download .vtt</button>` : ''}
        </div>
      </div>
      <div class="pill-row" style="margin-top:0.75rem;">
        ${sb.scenes.map((sc, i) => `<button type="button" class="filter-pill ${i === sceneIdx ? 'is-active' : ''}" data-jump-sec="${sc.start}">${esc(sc.label)}</button>`).join('')}
      </div>
    `;

    if (vw === 'sme') {
      stage.innerHTML = `
        <div class="pill-row" style="margin-bottom:0.9rem;">
          ${DATA.storyboards.map(b => `<button type="button" class="filter-pill ${b.id === sb.id ? 'is-active' : ''}" data-pick-sb="${esc(b.id)}">${esc(b.title)}</button>`).join('')}
        </div>
        ${playerHtml}
        <div class="card" style="margin-top:1rem;">
          <span class="badge badge-green">Employee Takeaway Card (Inside 360Learning)</span>
          <h3 style="margin:0.45rem 0 0.5rem;">${esc(sb.title)}</h3>
          <ul style="margin:0; padding-left:1.2rem; font-size:0.92rem;">
            ${sb.takeaways.map(t => `<li style="margin-bottom:0.35rem;">${esc(t)}</li>`).join('')}
          </ul>
        </div>
      `;
    } else {
      stage.innerHTML = `
        <div class="pill-row" style="margin-bottom:0.9rem;">
          ${DATA.storyboards.map(b => `<button type="button" class="filter-pill ${b.id === sb.id ? 'is-active' : ''}" data-pick-sb="${esc(b.id)}">${esc(b.title)}</button>`).join('')}
        </div>
        ${playerHtml}
        <div class="grid-2" style="margin-top:1rem;">
          <div class="card">
            <span class="badge badge-green">Format Selector &amp; Adult Learning Judgment</span>
            <h3 style="margin:0.45rem 0 0.35rem;">Recommended: ${esc(sb.recommendedFormat)}</h3>
            <p style="font-size:0.89rem; color:var(--ink-muted); margin:0 0 0.75rem;">${esc(sb.whyNotLongCourse)}</p>
            ${sb.formats.map(f => `
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem; padding:0.55rem 0.7rem; border:1px solid var(--border); border-radius:7px; margin-bottom:0.45rem; background:var(--surface-tint);">
                <div>
                  <strong style="font-size:0.88rem;">${esc(f.name)}</strong>
                  <div style="font-size:0.82rem; color:var(--ink-muted);">${esc(f.note)}</div>
                </div>
                <span class="badge ${f.fit === 'Best Fit' ? 'badge-green' : f.fit === 'Overkill' ? 'badge-red' : 'badge-black'}">${esc(f.fit)}</span>
              </div>
            `).join('')}
          </div>
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <h4 style="margin:0;">Live WebVTT (.vtt) Caption Track</h4>
              <button type="button" class="btn btn-sm" id="copyVttBtn">Copy .vtt</button>
            </div>
            <p style="font-size:0.84rem; color:var(--ink-muted); margin:0.35rem 0 0.45rem;">Structured so this browser player can swap directly to a finished Claude generated MP4 video while keeping synchronized captions intact.</p>
            <pre class="code-sheet">${esc(buildWebVtt(sb))}</pre>
          </div>
        </div>
      `;
    }

    stage.querySelectorAll('[data-pick-sb]').forEach(btn => {
      btn.addEventListener('click', () => {
        stopVideo();
        state.selectedStoryboardId = btn.dataset.pickSb;
        state.videoSec = 0;
        saveState();
        renderAll();
      });
    });

    stage.querySelectorAll('[data-jump-sec]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.videoSec = Number(btn.dataset.jumpSec) || 0;
        saveState();
        renderStoryboarder(stage, vw);
      });
    });

    document.getElementById('playPauseVidBtn')?.addEventListener('click', () => {
      if (videoPlaying) {
        stopVideo();
        renderStoryboarder(stage, vw);
      } else {
        if (state.videoSec >= 59) state.videoSec = 0;
        videoPlaying = true;
        renderStoryboarder(stage, vw);
        videoTimer = setInterval(() => {
          if (state.activeModule !== 'storyboarder') { stopVideo(); return; }
          state.videoSec += 1;
          if (state.videoSec >= 60) {
            state.videoSec = 59;
            stopVideo();
          }
          renderStoryboarder(stage, effectiveView());
        }, 550);
      }
    });

    document.getElementById('restartVidBtn')?.addEventListener('click', () => {
      stopVideo();
      state.videoSec = 0;
      renderStoryboarder(stage, vw);
    });

    document.getElementById('vidScrubRange')?.addEventListener('input', (e) => {
      state.videoSec = Number(e.target.value) || 0;
      renderStoryboarder(stage, vw);
    });

    document.getElementById('toggleCcBtn')?.addEventListener('click', () => {
      state.captionsOn = !state.captionsOn;
      saveState();
      renderStoryboarder(stage, vw);
    });

    document.getElementById('dlVttBtn')?.addEventListener('click', () => {
      downloadFile(sb.id + '_captions.vtt', buildWebVtt(sb), 'text/vtt;charset=utf-8');
    });

    document.getElementById('copyVttBtn')?.addEventListener('click', () => {
      copyText(buildWebVtt(sb), 'WebVTT captions');
    });
  }

  function recommendFormat(reqType) {
    if (reqType === 'one-off-reminder') return '3 Line Slack Tip (Skip Course)';
    if (reqType === 'tool-click-change') return '1 Page Job Aid + Screenshot';
    if (reqType === 'manager-habit') return '60s Captioned Video + Script Card';
    return 'Articulate Rise Micro Course';
  }

  function renderKanban(stage) {
    const cols = [
      { id: 'triage', title: '1. Triage & Format Check' },
      { id: 'ready', title: '2. Ready to Pull' },
      { id: 'in-progress', title: '3. In Progress (WIP Cap: 3)' },
      { id: 'done', title: '4. QA & Live in 360Learning' }
    ];
    const wipCount = state.kanban.filter(k => k.column === 'in-progress').length;
    const overWip = wipCount > WIP_CAP;

    stage.innerHTML = `
      ${overWip ? `
        <div class="flag-box" style="margin-bottom:1rem;">
          <strong style="color:var(--rw-crimson);">WIP CAP EXCEEDED (${wipCount} of ${WIP_CAP} active builds)</strong>
          <div style="font-size:0.88rem; margin-top:0.2rem;">Pulling a 4th active build slows down every course in progress. Finish or move one build to QA before starting another request.</div>
        </div>
      ` : ''}

      <div class="card" style="margin-bottom:1rem;">
        <h3 style="margin:0 0 0.45rem; font-size:1rem;">Log a New Stakeholder Request + Auto Format Check</h3>
        <form id="addKanbanForm" style="display:grid; grid-template-columns:1.5fr 1fr 1fr auto; gap:0.55rem; align-items:end;">
          <div>
            <label for="kbTitleInput" style="display:block; font-size:0.78rem; font-weight:700; margin-bottom:0.25rem;">Stakeholder Request</label>
            <input type="text" id="kbTitleInput" placeholder="e.g., Expense portal moved submit button" required style="width:100%; padding:0.5rem 0.65rem; border:1px solid var(--border-strong); border-radius:6px;">
          </div>
          <div>
            <label for="kbTypeSelect" style="display:block; font-size:0.78rem; font-weight:700; margin-bottom:0.25rem;">Underlying Need</label>
            <select id="kbTypeSelect" style="width:100%; padding:0.5rem 0.6rem; border:1px solid var(--border-strong); border-radius:6px; background:#fff;">
              <option value="one-off-reminder">One off behavior reminder</option>
              <option value="tool-click-change">Single UI button change</option>
              <option value="manager-habit">New manager coaching habit</option>
              <option value="multi-step-skill">Multi step role workflow</option>
            </select>
          </div>
          <div>
            <label for="kbSpaceSelect" style="display:block; font-size:0.78rem; font-weight:700; margin-bottom:0.25rem;">360Learning Space</label>
            <select id="kbSpaceSelect" style="width:100%; padding:0.5rem 0.6rem; border:1px solid var(--border-strong); border-radius:6px; background:#fff;">
              <option value="People Leader Lab">People Leader Lab</option>
              <option value="New Hire Onboarding">New Hire Onboarding</option>
              <option value="HR & Compliance">HR &amp; Compliance</option>
            </select>
          </div>
          <button type="submit" class="btn btn-rw-crimson btn-sm">Add to Triage</button>
        </form>
      </div>

      <div class="kanban-grid">
        ${cols.map(col => {
          const items = state.kanban.filter(k => k.column === col.id);
          const isWipCol = col.id === 'in-progress';
          return `
            <div class="kanban-col ${isWipCol && overWip ? 'is-over-wip' : ''}">
              <div class="kanban-col-head">
                <span class="kanban-col-title">${esc(col.title)}</span>
                <span class="badge ${isWipCol && overWip ? 'badge-red' : 'badge-black'}">${items.length}</span>
              </div>
              ${items.map(card => {
                const colIdx = cols.findIndex(c => c.id === card.column);
                const prevCol = colIdx > 0 ? cols[colIdx - 1].id : null;
                const nextCol = colIdx < cols.length - 1 ? cols[colIdx + 1].id : null;
                const mismatch = card.requestedFormat.toLowerCase().includes('45') || card.requestedFormat.toLowerCase().includes('mandatory');
                return `
                  <article class="kanban-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.35rem; flex-wrap:wrap;">
                      <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--ink-soft); font-weight:700;">${esc(card.id)}</span>
                      <span class="badge ${card.priority === 'High' ? 'badge-red' : 'badge-neutral'}">${esc(card.priority)}</span>
                    </div>
                    <h4>${esc(card.title)}</h4>
                    <p><strong>Ask:</strong> ${esc(card.requestedFormat)}<br><strong>Smart Format:</strong> <span style="color:${mismatch ? 'var(--rw-crimson)' : 'var(--rw-pine-dark)'}; font-weight:700;">${esc(card.recommendedFormat)}</span></p>
                    <p style="font-size:0.78rem; color:var(--ink-soft);">${esc(card.space)} &middot; ${esc(card.requester)}</p>
                    <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.5rem;">
                      ${prevCol ? `<button type="button" class="btn btn-sm" style="padding:0.25rem 0.55rem; font-size:0.76rem;" data-move-kb="${esc(card.id)}" data-target-col="${prevCol}">Back</button>` : ''}
                      ${nextCol ? `<button type="button" class="btn btn-rw-pine btn-sm" style="padding:0.25rem 0.55rem; font-size:0.76rem;" data-move-kb="${esc(card.id)}" data-target-col="${nextCol}">${nextCol === 'in-progress' ? 'Pull Active' : 'Advance'}</button>` : ''}
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          `;
        }).join('')}
      </div>
    `;

    stage.querySelectorAll('[data-move-kb]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = state.kanban.find(k => k.id === btn.dataset.moveKb);
        if (!card) return;
        card.column = btn.dataset.targetCol;
        saveState();
        renderAll();
        const newWip = state.kanban.filter(k => k.column === 'in-progress').length;
        if (card.column === 'in-progress' && newWip > WIP_CAP) {
          toast('WIP limit warning: 4 active builds in progress');
        } else {
          toast('Moved ' + card.id + ' to ' + card.column.replace('-', ' '));
        }
      });
    });

    document.getElementById('addKanbanForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const titleEl = document.getElementById('kbTitleInput');
      const title = titleEl.value.trim();
      if (!title) return;
      const needType = document.getElementById('kbTypeSelect').value;
      const space = document.getElementById('kbSpaceSelect').value;
      const num = 107 + state.kanban.length;
      state.kanban.unshift({
        id: 'KB ' + num,
        title,
        requester: 'Slack Request',
        space,
        requestedFormat: 'Full online course',
        recommendedFormat: recommendFormat(needType),
        column: 'triage',
        priority: 'Medium',
        effort: 'Small',
        note: 'Auto checked by Format Recommender.'
      });
      saveState();
      renderAll();
      toast('Added to Triage with smart format recommendation');
    });
  }

  function renderQaGate(stage) {
    const course = state.qaCourses.find(c => c.id === state.selectedQaId) || state.qaCourses[0];
    const passedCount = course.checks.filter(ch => ch.passed).length;
    const allPassed = passedCount === course.checks.length;
    const pub = getPublishReadiness();

    stage.innerHTML = `
      <div class="pill-row" style="margin-bottom:0.9rem;">
        ${state.qaCourses.map(c => `
          <button type="button" class="filter-pill ${c.id === course.id ? 'is-active' : ''}" data-pick-qa="${esc(c.id)}">
            ${esc(c.title)} (${c.published ? 'Live' : c.checks.filter(x => x.passed).length + '/6'})
          </button>
        `).join('')}
      </div>

      <div class="grid-2" style="align-items:start;">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.65rem;">
            <div>
              <h3 style="margin:0;">${esc(course.title)}</h3>
              <div style="font-size:0.84rem; color:var(--ink-muted);">${esc(course.space)} &middot; ${esc(course.format)} &middot; SME: ${esc(course.sme)}</div>
            </div>
            <span class="badge ${course.published ? 'badge-green' : allPassed ? 'badge-blue' : 'badge-red'}">${course.published ? 'Live in 360Learning' : allPassed ? 'Unlocked to Publish' : (6 - passedCount) + ' Blockers Remaining'}</span>
          </div>

          ${course.checks.map(ch => `
            <div class="qa-check-row ${ch.passed ? 'is-passed' : 'is-blocked'}">
              <div>
                <strong style="font-size:0.9rem;">${esc(ch.label)}</strong>
                <div style="font-size:0.83rem; color:var(--ink-muted); margin-top:0.15rem;">${esc(ch.detail)}</div>
              </div>
              <button type="button" class="btn btn-sm ${ch.passed ? '' : 'btn-rw-crimson'}" data-toggle-qa="${esc(ch.id)}">
                ${ch.passed ? 'Passed' : 'Clear Blocker'}
              </button>
            </div>
          `).join('')}
        </div>

        <div class="card card-accent" style="--card-accent:${course.published ? 'var(--rw-pine)' : 'var(--rw-crimson)'};">
          <span class="badge ${pub.pct === 100 ? 'badge-green' : 'badge-red'}">Catalog Publish Readiness: ${pub.pct}%</span>
          <h3 style="margin:0.5rem 0 0.4rem;">Locked 360Learning Publish Gate</h3>
          <p style="font-size:0.89rem; color:var(--ink-muted); margin:0 0 0.85rem;">
            ${course.published
              ? 'All 6 quality, accessibility, caption, and SCORM checks passed. This course is published cleanly inside 360Learning.'
              : allPassed
                ? 'All 6 checks passed! The publish lock is open. Click below to publish to 360Learning and raise overall catalog readiness.'
                : 'Publishing stays locked until every blocker on the left is cleared. Click Clear Blocker on the missing WebVTT caption and SCORM completion rows to unlock.'}
          </p>
          <div style="background:var(--surface-alt); border-radius:8px; height:12px; overflow:hidden; margin-bottom:0.85rem;">
            <div style="height:100%; width:${Math.round((passedCount / 6) * 100)}%; background:${allPassed ? 'var(--rw-pine)' : 'var(--rw-crimson)'}; transition:width 0.25s ease;"></div>
          </div>
          <div style="font-family:var(--font-mono); font-size:0.8rem; color:var(--ink-muted); margin-bottom:0.9rem;">
            Course QA Checks: ${passedCount} of 6 passed &middot; Live Catalog: ${pub.ready} of ${pub.total} (${pub.pct}%)
          </div>
          <button type="button" class="btn ${allPassed ? 'btn-rw-pine' : 'btn-dark'}" style="width:100%;" id="publishCourseBtn" ${(!allPassed || course.published) ? 'disabled' : ''}>
            ${course.published ? 'Published to 360Learning (100% Ready)' : allPassed ? 'Publish to 360Learning Now' : 'Locked: Clear All 6 Checks First'}
          </button>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-pick-qa]').forEach(btn => {
      btn.addEventListener('click', () => { state.selectedQaId = btn.dataset.pickQa; saveState(); renderAll(); });
    });

    stage.querySelectorAll('[data-toggle-qa]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chk = course.checks.find(x => x.id === btn.dataset.toggleQa);
        if (!chk) return;
        chk.passed = !chk.passed;
        if (!chk.passed) course.published = false;
        saveState();
        renderAll();
        toast(chk.passed ? 'Cleared: ' + chk.label : 'Reopened check: ' + chk.label);
      });
    });

    document.getElementById('publishCourseBtn')?.addEventListener('click', () => {
      course.published = true;
      const kbMatch = state.kanban.find(k => k.id === 'KB 101');
      if (course.id === 'qa-feedback' && kbMatch) kbMatch.column = 'done';
      saveState();
      renderAll();
      toast('Published to 360Learning! Publish Readiness is now ' + getPublishReadiness().pct + '%');
    });
  }

  function renderHrisDesk(stage) {
    const tk = DATA.supportTickets.find(t => t.id === state.selectedTicketId) || DATA.supportTickets[0];
    const picked = state.ticketPicks[tk.id] || null;
    const isCorrect = picked === tk.expectedLabel;

    const escalationPacket = [
      'ESCALATION BRIEF (' + tk.id + ')',
      'Issue: ' + tk.title,
      'Affected Learners: ' + tk.affected,
      'Owner Route: ' + tk.escalationTarget,
      '',
      'Diagnosis:',
      tk.diagnosis,
      '',
      'Steps Verified by Talent & Learning:',
      ...tk.reproSteps.map((s, i) => (i + 1) + '. ' + s),
      '',
      'Observed Payload / Config:',
      tk.beforePayload,
      '',
      'Expected Mapping / Fix:',
      tk.afterPayload
    ].join('\n');

    stage.innerHTML = `
      <div class="pill-row" style="margin-bottom:0.9rem;">
        ${DATA.supportTickets.map(t => `<button type="button" class="filter-pill ${t.id === tk.id ? 'is-active' : ''}" data-pick-tk="${esc(t.id)}">${esc(t.id)}: ${esc(t.title)}</button>`).join('')}
      </div>

      <div class="card" style="margin-bottom:1rem;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem; flex-wrap:wrap;">
          <div>
            <span class="badge badge-red">${esc(tk.id)}</span>
            <span class="badge badge-black">Affected: ${esc(tk.affected)}</span>
            <h3 style="margin:0.45rem 0 0.25rem;">${esc(tk.title)}</h3>
            <p style="margin:0; font-size:0.9rem; color:var(--ink-muted);"><strong>Reported by ${esc(tk.reporter)}:</strong> ${esc(tk.symptom)}</p>
          </div>
        </div>

        <div class="diff-grid">
          <div class="diff-card">
            <div style="color:#FCA5A5; font-weight:700; margin-bottom:0.35rem;">Observed Log / Payload</div>
            <pre style="margin:0; white-space:pre-wrap;">${esc(tk.beforePayload)}</pre>
          </div>
          <div class="diff-card">
            <div style="color:#86EFAC; font-weight:700; margin-bottom:0.35rem;">Expected Clean State</div>
            <pre style="margin:0; white-space:pre-wrap;">${esc(tk.afterPayload)}</pre>
          </div>
        </div>

        <h4 style="margin:0.85rem 0 0.4rem;">Step 1: Identify Root Cause Owner</h4>
        <div class="pill-row">
          ${tk.ownerOptions.map(opt => {
            const cls = picked === opt
              ? (opt === tk.expectedLabel ? 'btn-rw-pine' : 'btn-rw-crimson')
              : '';
            return `<button type="button" class="btn btn-sm ${cls}" data-pick-owner="${esc(opt)}">${esc(opt)}</button>`;
          }).join('')}
        </div>

        ${picked ? `
          <div class="note-callout" style="margin-top:0.85rem; border-left-color:${isCorrect ? 'var(--rw-pine)' : 'var(--rw-crimson)'};">
            <strong>${isCorrect ? 'Spot on: ' + esc(tk.expectedLabel) : 'Close, check the payload again: root cause is ' + esc(tk.expectedLabel)}</strong>
            <div>${esc(tk.diagnosis)}</div>
          </div>
        ` : ''}
      </div>

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.45rem;">
          <div>
            <h4 style="margin:0;">Step 2: Copy Ready HRIS / Vendor Escalation Packet</h4>
            <div style="font-size:0.83rem; color:var(--ink-muted);">Route to: <strong>${esc(tk.escalationTarget)}</strong></div>
          </div>
          <button type="button" class="btn btn-rw-crimson btn-sm" id="copyEscalationBtn">Copy Escalation Packet</button>
        </div>
        <pre class="code-sheet">${esc(escalationPacket)}</pre>
      </div>
    `;

    stage.querySelectorAll('[data-pick-tk]').forEach(btn => {
      btn.addEventListener('click', () => { state.selectedTicketId = btn.dataset.pickTk; saveState(); renderAll(); });
    });
    stage.querySelectorAll('[data-pick-owner]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.ticketPicks[tk.id] = btn.dataset.pickOwner;
        saveState();
        renderAll();
      });
    });
    document.getElementById('copyEscalationBtn')?.addEventListener('click', () => copyText(escalationPacket, 'Escalation Packet'));
  }

  function renderSpacesPulse(stage) {
    const sme = DATA.smeAuthors.find(a => a.id === state.selectedSmeId) || DATA.smeAuthors[0];
    const pub = getPublishReadiness();
    const coachedCount = DATA.smeAuthors.filter(a => a.usesSharedSkill || state.coachedSmes[a.id]).length;

    const monthlyReport = [
      'REDWOOD TALENT & LEARNING: MONTHLY SPACE & COACHING PULSE',
      'Catalog Publish Readiness: ' + pub.pct + '% (' + pub.ready + ' of ' + pub.total + ' active builds live in 360Learning)',
      'SME Shared Skill Adoption: ' + coachedCount + ' of ' + DATA.smeAuthors.length + ' authors active or coached',
      '',
      'Space Summary:',
      ...DATA.learningSpaces.map(sp => '- ' + sp.name + ': ' + sp.activeLearners + ' learners, ' + sp.freshnessPct + '% fresh, ' + sp.firstPassQaPct + '% first pass QA (' + sp.highlight + ')'),
      '',
      'Next Month Focus:',
      '1. Run 15 minute shared Claude Skill check ins with Greg Miller and Terrence Cole.',
      '2. Verify HRIS department_group mapping update to keep Monday new hire onboarding automated.',
      '3. Standardize 60 second captioned video templates for Q3 People Leader Lab updates.'
    ].join('\n');

    const svgBars = DATA.learningSpaces.map((sp, i) => {
      const y = 38 + i * 54;
      const wSkill = Math.round(sp.skillAdoptionPct * 2.2);
      const wQa = Math.round(sp.firstPassQaPct * 2.2);
      return `
        <text x="8" y="${y + 12}" font-size="12" font-weight="700" fill="#1A1716" font-family="Plus Jakarta Sans, sans-serif">${esc(sp.name)}</text>
        <rect x="175" y="${y}" width="${wSkill}" height="14" rx="3" fill="#B51F29"/>
        <text x="${182 + wSkill}" y="${y + 11}" font-size="11" font-family="JetBrains Mono, monospace" fill="#524B47">${sp.skillAdoptionPct}%</text>
        <rect x="175" y="${y + 18}" width="${wQa}" height="14" rx="3" fill="#1C5C49"/>
        <text x="${182 + wQa}" y="${y + 29}" font-size="11" font-family="JetBrains Mono, monospace" fill="#524B47">${sp.firstPassQaPct}%</text>
      `;
    }).join('');

    stage.innerHTML = `
      <div class="grid-3" style="margin-bottom:1rem;">
        ${DATA.learningSpaces.map(sp => `
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
              <strong style="font-size:1rem;">${esc(sp.name)}</strong>
              <span class="badge ${sp.staleItems === 0 ? 'badge-green' : 'badge-red'}">${sp.staleItems === 0 ? 'Fresh' : sp.staleItems + ' Stale'}</span>
            </div>
            <div style="font-size:0.82rem; color:var(--ink-soft); margin:0.25rem 0 0.6rem;">${esc(sp.owner)} &middot; ${sp.activeLearners} learners</div>
            <div style="font-family:var(--font-mono); font-size:0.8rem; margin-bottom:0.45rem;">
              Freshness: <strong>${sp.freshnessPct}%</strong> &middot; 1st Pass QA: <strong>${sp.firstPassQaPct}%</strong>
            </div>
            <p style="font-size:0.84rem; color:var(--ink-muted); margin:0;">${esc(sp.highlight)}</p>
          </div>
        `).join('')}
      </div>

      <div class="grid-2" style="margin-bottom:1rem; align-items:start;">
        <div class="card">
          <h3 style="margin:0 0 0.35rem;">SME Authors &amp; Shared Skill Coaching</h3>
          <p style="font-size:0.86rem; color:var(--ink-muted); margin:0 0 0.75rem;">Click any internal author to draft a friendly 15 minute coaching check in without making anyone feel policed.</p>
          ${DATA.smeAuthors.map(a => {
            const isCoached = Boolean(state.coachedSmes[a.id]);
            const needsHelp = !a.usesSharedSkill && !isCoached;
            return `
              <button type="button" class="gate-option-btn ${a.id === sme.id ? 'is-active' : ''}" data-pick-sme="${esc(a.id)}" style="width:100%; margin-bottom:0.5rem;">
                <div class="gate-opt-head">
                  <span class="gate-opt-cat">${esc(a.team)} &middot; ${esc(a.space)}</span>
                  <span class="badge ${needsHelp ? 'badge-red' : 'badge-green'}">${isCoached ? 'Coaching Sent' : esc(a.status)}</span>
                </div>
                <div class="gate-opt-title">${esc(a.name)} &middot; First Pass QA: ${a.firstPassRate}%</div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.45rem;">
            <h4 style="margin:0;">15 Minute Coaching Message (${esc(sme.name)})</h4>
            <div style="display:flex; gap:0.4rem;">
              <button type="button" class="btn btn-sm" id="copyCoachBtn">Copy Note</button>
              <button type="button" class="btn btn-rw-pine btn-sm" id="markCoachedBtn">${state.coachedSmes[sme.id] ? 'Check In Logged' : 'Mark Check In Sent'}</button>
            </div>
          </div>
          <pre class="code-sheet" style="background:#FAF8F5; color:#1A1716; border-color:var(--border);">${esc(sme.coachingNote)}</pre>

          <h4 style="margin:1rem 0 0.45rem;">Shared Skill Use vs. First Pass QA Approval</h4>
          <svg viewBox="0 0 460 205" style="width:100%; height:auto; background:var(--surface-tint); border:1px solid var(--border); border-radius:8px;">
            <rect x="175" y="10" width="12" height="10" rx="2" fill="#B51F29"/>
            <text x="192" y="19" font-size="11" fill="#524B47" font-family="Plus Jakarta Sans, sans-serif">Shared Skill Adoption %</text>
            <rect x="330" y="10" width="12" height="10" rx="2" fill="#1C5C49"/>
            <text x="347" y="19" font-size="11" fill="#524B47" font-family="Plus Jakarta Sans, sans-serif">First Pass QA %</text>
            ${svgBars}
          </svg>
        </div>
      </div>

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.45rem;">
          <h4 style="margin:0;">Senior Manager Monthly Pulse Report</h4>
          <button type="button" class="btn btn-rw-crimson btn-sm" id="copyMonthlyBtn">Copy Monthly Report</button>
        </div>
        <pre class="code-sheet">${esc(monthlyReport)}</pre>
      </div>
    `;

    stage.querySelectorAll('[data-pick-sme]').forEach(btn => {
      btn.addEventListener('click', () => { state.selectedSmeId = btn.dataset.pickSme; saveState(); renderAll(); });
    });
    document.getElementById('copyCoachBtn')?.addEventListener('click', () => copyText(sme.coachingNote, 'Coaching check in'));
    document.getElementById('markCoachedBtn')?.addEventListener('click', () => {
      state.coachedSmes[sme.id] = true;
      saveState();
      renderAll();
      toast('Logged 15 minute skill coaching check in for ' + sme.name);
    });
    document.getElementById('copyMonthlyBtn')?.addEventListener('click', () => copyText(monthlyReport, 'Senior Manager Monthly Report'));
  }

  function renderStage() {
    const stage = document.getElementById('portalStage');
    if (!stage) return;
    const vw = effectiveView();
    if (state.activeModule === 'skill-lab') renderSkillLab(stage, vw);
    else if (state.activeModule === 'storyboarder') renderStoryboarder(stage, vw);
    else if (state.activeModule === 'kanban') renderKanban(stage);
    else if (state.activeModule === 'qa-gate') renderQaGate(stage);
    else if (state.activeModule === 'hris-desk') renderHrisDesk(stage);
    else if (state.activeModule === 'spaces-pulse') renderSpacesPulse(stage);
  }

  function renderAll() {
    renderPulseStrip();
    renderViewSwitcher();
    renderTabs();
    renderStage();
  }

  const TOUR_STEPS = [
    {
      kicker: 'Step 1 of 3',
      title: 'Start with messy manager notes in Tool 01',
      body: '<p style="margin:0; font-size:0.93rem;">Click <strong>Apply Shared Skill + Preview Video Storyboard</strong> to turn raw HR feedback bullets into an adult learning outline, a 60 second captioned video plan, and two red Human Review flags.</p>'
    },
    {
      kicker: 'Step 2 of 3',
      title: 'Clear the locked 360Learning QA Gate in Tool 04',
      body: '<p style="margin:0; font-size:0.93rem;">Send the build into Tool 04, clear the missing WebVTT caption and SCORM completion blockers, and click Publish to watch <strong>360Learning Publish Readiness jump from 75% to 100%</strong>.</p>'
    },
    {
      kicker: 'Step 3 of 3',
      title: 'Explore Kanban WIP limits, HRIS triage, and SME coaching',
      body: '<p style="margin:0; font-size:0.93rem;">Flip Tabs 01 and 02 into SME or Learner View to see what internal partners experience, test the playable 60 second captioned video in Tool 02, and inspect HRIS sync diffs in Tool 05.</p>'
    }
  ];

  function openTour(idx) {
    tourStep = idx || 0;
    const step = TOUR_STEPS[tourStep];
    document.getElementById('tourKicker').textContent = step.kicker;
    document.getElementById('tourTitle').textContent = step.title;
    document.getElementById('tourBody').innerHTML = step.body;
    document.getElementById('tourNextBtn').textContent = tourStep === TOUR_STEPS.length - 1 ? 'Start Exploring' : 'Next';
    document.getElementById('tourModal').hidden = false;
  }

  function closeTour() {
    document.getElementById('tourModal').hidden = true;
  }

  function bindShell() {
    const stepMod = (delta) => {
      const idx = DATA.modules.findIndex(m => m.id === state.activeModule);
      const next = (idx + delta + DATA.modules.length) % DATA.modules.length;
      switchModule(DATA.modules[next].id);
    };

    document.getElementById('prevModuleBtn')?.addEventListener('click', () => stepMod(-1));
    document.getElementById('nextModuleBtn')?.addEventListener('click', () => stepMod(1));
    document.getElementById('mobPrevToolBtn')?.addEventListener('click', () => stepMod(-1));
    document.getElementById('mobNextToolBtn')?.addEventListener('click', () => stepMod(1));

    const doCopyLink = () => {
      const url = window.location.origin + '/projects/redwood-talent/?view=' + effectiveView() + '&module=' + state.activeModule;
      copyText(url, 'Direct tool link');
    };
    const doReset = () => {
      stopVideo();
      localStorage.removeItem(STORAGE_KEY);
      state = defaultState();
      renderAll();
      toast('Demo reset to starting state');
    };

    document.getElementById('copyDeepLinkBtn')?.addEventListener('click', doCopyLink);
    document.getElementById('mobCopyLinkBtn')?.addEventListener('click', () => { document.getElementById('mobMoreDropdown').hidden = true; doCopyLink(); });
    document.getElementById('resetDemoBtn')?.addEventListener('click', doReset);
    document.getElementById('mobResetDemoBtn')?.addEventListener('click', () => { document.getElementById('mobMoreDropdown').hidden = true; doReset(); });

    document.getElementById('openTourBtn')?.addEventListener('click', () => openTour(0));
    document.getElementById('closeTourBtn')?.addEventListener('click', closeTour);
    document.getElementById('skipTourBtn')?.addEventListener('click', closeTour);
    document.getElementById('tourNextBtn')?.addEventListener('click', () => {
      if (tourStep < TOUR_STEPS.length - 1) openTour(tourStep + 1);
      else closeTour();
    });

    const mobMoreBtn = document.getElementById('mobMoreMenuBtn');
    const mobDrop = document.getElementById('mobMoreDropdown');
    mobMoreBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !mobDrop.hidden;
      mobDrop.hidden = open;
      mobMoreBtn.setAttribute('aria-expanded', String(!open));
    });
    document.addEventListener('click', () => {
      if (mobDrop && !mobDrop.hidden) {
        mobDrop.hidden = true;
        mobMoreBtn?.setAttribute('aria-expanded', 'false');
      }
    });

    const mobSheetBtn = document.getElementById('mobOpenSheetBtn');
    const mobSheet = document.getElementById('mobToolSheet');
    mobSheetBtn?.addEventListener('click', () => {
      mobSheet.hidden = false;
      mobSheetBtn.setAttribute('aria-expanded', 'true');
    });
    document.getElementById('closeMobSheetBtn')?.addEventListener('click', () => {
      mobSheet.hidden = true;
      mobSheetBtn?.setAttribute('aria-expanded', 'false');
    });
    mobSheet?.addEventListener('click', (e) => {
      if (e.target === mobSheet) {
        mobSheet.hidden = true;
        mobSheetBtn?.setAttribute('aria-expanded', 'false');
      }
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get('tour') === '1') openTour(0);
  }

  bindShell();
  renderAll();
})();
