import { initLabShell, escapeHtml, copyText, showToast } from './utils/labShell.js';
import { PHRASES } from './data/phrasesData.js';

const SHEET_KEY = 'humanos_praise_sheet_v1';
let activeCtx = 'all';
let flippedIds = new Set();
let savedSheet = loadSheet();

function loadSheet() {
  try {
    const raw = localStorage.getItem(SHEET_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    { fixed: PHRASES[8].fixed, growth: PHRASES[8].growth, ctx: 'child' },
    { fixed: PHRASES[16].fixed, growth: PHRASES[16].growth, ctx: 'partner' }
  ];
}

function saveSheet() {
  try { localStorage.setItem(SHEET_KEY, JSON.stringify(savedSheet)); } catch {}
  document.getElementById('sheetCount').textContent = String(savedSheet.length);
}

function analyzeCustomPhrase(input) {
  const low = input.toLowerCase();
  const patterns = [
    {
      re: /\b(smart|genius|natural|gifted|talented|brilliant|rockstar)\b/,
      trap: 'Innate Trait Praise, feels warm right now, but silently creates fear of failing harder tasks later.',
      mechanism: 'Process-Oriented Praise',
      rewrite: `Swap the trait label for what they actually did: "I noticed the specific strategy, focus, and patience you brought to this, how did you figure out that tricky part?"`
    },
    {
      re: /\b(always|never|terrible|bad at|stupid|dumb|can't|cannot|not a .* person|impostor|failure)\b/,
      trap: 'Permanent Identity Verdict: turns a temporary skill gap or messy day into a fixed life sentence.',
      mechanism: 'The Power of Yet + Strategy',
      rewrite: `Add "yet" and name one lever: "${input.replace(/[.!?]+$/, '')}—yet. What single small strategy could I test on the next rep?"`
    },
    {
      re: /\b(perfect|flawless|crushed it|won|first place|got an a)\b/,
      trap: 'Outcome-Only Spotlight, celebrates the finish line while skipping the repeatable habits that created it.',
      mechanism: 'Process & Grit Highlight',
      rewrite: `Tie the win to effort and prep: "Awesome result, what I respected even more was the consistency and planning you put in before today."`
    },
    {
      re: /\b(should have|why did you|dropped the ball|your fault)\b/,
      trap: 'Blame / Threat Framing, pushes the listener into self-defense and shuts down learning.',
      mechanism: 'Curiosity & System Debrief',
      rewrite: `Shift from blame to workflow: "That didn't land how we hoped, where did the process break down, and what tweak helps next time?"`
    }
  ];

  for (const p of patterns) {
    if (p.re.test(low)) return p;
  }
  return {
    trap: 'Check for hidden outcome or identity assumptions, ask yourself whether this sentence praises/judges WHO someone is, or HOW they approached the work.',
    mechanism: 'Process + Agency Check',
    rewrite: `Growth Upgrade: Focus on observable effort, strategy, or curiosity, e.g., "I saw how thoughtfully you worked through that step, what did you learn along the way?"`
  };
}

function renderCards() {
  const list = activeCtx === 'all' ? PHRASES : PHRASES.filter((p) => p.ctx === activeCtx);
  const grid = document.getElementById('phraseGrid');
  grid.innerHTML = list.map((p) => {
    const flipped = flippedIds.has(p.id);
    const inSheet = savedSheet.some((s) => s.fixed === p.fixed);
    return `
      <article class="xray-card ${flipped ? 'is-flipped' : ''}">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="badge ${flipped ? 'sage' : ''}">${escapeHtml(p.ctx.toUpperCase())}</span>
            <span class="badge ${flipped ? 'sage' : 'accent'}">${flipped ? escapeHtml(p.mechanism) : 'Fixed Trap'}</span>
          </div>
          <div class="xray-quote">&ldquo;${escapeHtml(flipped ? p.growth : p.fixed)}&rdquo;</div>
          ${flipped
            ? `<div class="xray-growth"><strong>Replaced:</strong> &ldquo;${escapeHtml(p.fixed)}&rdquo;</div>`
            : `<div class="xray-trap"><strong>Hidden Trap:</strong> ${escapeHtml(p.trap)}</div>`
          }
        </div>
        <div class="btn-row" style="margin-top:6px;">
          <button type="button" class="btn ${flipped ? 'btn-secondary' : 'btn-primary'} btn-sm flip-btn" data-id="${p.id}">
            ${flipped ? 'Show Fixed Original' : 'Flip to Growth'}
          </button>
          <button type="button" class="btn btn-ghost btn-sm save-btn" data-id="${p.id}">
            ${inSheet ? 'Saved ✓' : '+ Save to Sheet'}
          </button>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.flip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (flippedIds.has(id)) flippedIds.delete(id); else flippedIds.add(id);
      renderCards();
    });
  });

  grid.querySelectorAll('.save-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = PHRASES.find((p) => p.id === btn.dataset.id);
      if (!item) return;
      if (!savedSheet.some((s) => s.fixed === item.fixed)) {
        savedSheet.unshift({ fixed: item.fixed, growth: item.growth, ctx: item.ctx });
        saveSheet();
        renderCards();
        renderSheet();
        showToast('Added translation to your Scripting Sheet');
      }
    });
  });
}

function renderSheet() {
  const list = document.getElementById('sheetList');
  if (!savedSheet.length) {
    list.innerHTML = `<p style="color:var(--ink-muted);">No saved translations yet. Click "+ Save to Sheet" on any card or X-ray your own phrase above.</p>`;
    return;
  }
  list.innerHTML = `
    <div class="sheet-row" style="font-family:var(--font-mono);font-size:0.74rem;color:var(--ink-muted);text-transform:uppercase;">
      <span>Instead of Saying (Fixed)</span><span>Say This (Growth)</span><span></span>
    </div>
    ${savedSheet.map((s, idx) => `
      <div class="sheet-row">
        <span style="color:var(--danger);">&ldquo;${escapeHtml(s.fixed)}&rdquo;</span>
        <span style="color:var(--sage);font-weight:600;">&ldquo;${escapeHtml(s.growth)}&rdquo;</span>
        <button type="button" class="btn btn-ghost btn-sm del-sheet" data-idx="${idx}" aria-label="Remove">&times;</button>
      </div>
    `).join('')}
  `;
  list.querySelectorAll('.del-sheet').forEach((b) => {
    b.addEventListener('click', () => {
      savedSheet.splice(Number(b.dataset.idx), 1);
      saveSheet();
      renderSheet();
      renderCards();
    });
  });
}

initLabShell('praise-monologue-xray');
saveSheet();
renderCards();
renderSheet();

document.querySelectorAll('.pill-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.pill-tab').forEach((t) => { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('is-active');
    tab.setAttribute('aria-selected', 'true');
    activeCtx = tab.dataset.ctx;
    const isSheet = activeCtx === 'sheet';
    document.getElementById('cardsWrap').hidden = isSheet;
    document.getElementById('sheetPanel').hidden = !isSheet;
    if (!isSheet) renderCards(); else renderSheet();
  });
});

document.getElementById('scanBtn').addEventListener('click', () => {
  const val = document.getElementById('customInput').value.trim();
  if (!val) return;
  const res = analyzeCustomPhrase(val);
  document.getElementById('customResult').innerHTML = `
    <div style="background:#262e2a;border:1px solid #44524a;border-radius:10px;padding:14px;">
      <span class="badge ochre">${escapeHtml(res.mechanism)}</span>
      <p style="margin:8px 0 6px;font-size:0.9rem;color:#f5b7ad;"><strong>X-Ray Finding:</strong> ${escapeHtml(res.trap)}</p>
      <p style="margin:0 0 10px;font-size:0.93rem;color:#b8ecd2;"><strong>Growth Upgrade:</strong> ${escapeHtml(res.rewrite)}</p>
      <button type="button" id="saveCustomBtn" class="btn btn-sage btn-sm">+ Save Custom Translation to Sheet</button>
    </div>
  `;
  document.getElementById('saveCustomBtn').addEventListener('click', () => {
    savedSheet.unshift({ fixed: val, growth: res.rewrite, ctx: 'custom' });
    saveSheet();
    renderSheet();
    showToast('Saved custom X-Ray to Scripting Sheet');
  });
});

document.getElementById('flipAllBtn').addEventListener('click', () => {
  PHRASES.forEach((p) => flippedIds.add(p.id));
  renderCards();
});
document.getElementById('resetFlipBtn').addEventListener('click', () => {
  flippedIds.clear();
  renderCards();
});
document.getElementById('copySheetBtn').addEventListener('click', () => {
  const md = '# Household Growth-Mindset Scripting Sheet\n\n| Instead of Saying (Fixed) | Say This (Growth) |\n| :--- | :--- |\n' +
    savedSheet.map((s) => `| "${s.fixed}" | "${s.growth}" |`).join('\n');
  copyText(md, 'Copied Scripting Sheet Markdown');
});
document.getElementById('printSheetBtn').addEventListener('click', () => window.print());
