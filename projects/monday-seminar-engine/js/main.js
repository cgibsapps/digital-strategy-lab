import { initLabShell, escapeHtml, copyText, downloadFile, showToast } from './utils/labShell.js';
import { CURRICULUM } from './data/curriculumData.js';

const KEY = 'humanos_monday_seminar_v1';
let entries = loadEntries();
let activeBookId = CURRICULUM[0].id;
let cardIdx = 0;
let secondsLeft = 300;
let timerId = null;

function loadEntries() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    {
      id: 'seed-1',
      bookId: 'stixrud',
      chapter: 'Chapter 4: The Consultant\'s Script',
      topic: 'The Self-Driven Child — Starter Agreement',
      date: 'Starter Example',
      debriefA: 'Noticed I jump straight into solving logistics when stressed.',
      debriefB: 'I relax fastest when asked whether I want listening or brainstorming first.',
      hypothetical: CURRICULUM[3].cards[1],
      script: 'Before giving advice, ask: "Do you want me to just listen, brainstorm together, or help solve this?"',
      action: 'Use the Consultant check-in question at least twice this week during after-work decompression.'
    }
  ];
}

function saveEntries() {
  try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch {}
  document.getElementById('nbCount').textContent = String(entries.length);
}

function getActiveBook() {
  return CURRICULUM.find((c) => c.id === activeBookId) || CURRICULUM[0];
}

function renderModule() {
  const b = getActiveBook();
  document.getElementById('customTopicWrap').hidden = b.id !== 'custom';
  document.getElementById('moduleMeta').innerHTML = `
    <strong>${escapeHtml(b.chapter)}</strong> &mdash; ${escapeHtml(b.focus)}<br>
    <span style="font-size:0.86rem;"><em>Tonight's Prompt:</em> ${escapeHtml(b.prompt)}</span>
  `;
  const card = b.cards[cardIdx % b.cards.length];
  document.getElementById('hypoCard').innerHTML = `
    <span class="badge accent">Hypothetical Test Card ${(cardIdx % b.cards.length) + 1} of ${b.cards.length}</span>
    <p style="font-family:var(--font-display);font-size:1.12rem;margin:10px 0 0;line-height:1.4;">&ldquo;${escapeHtml(card)}&rdquo;</p>
  `;
}

function formatClock(s) {
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function updateClock() {
  document.getElementById('clockDisplay').textContent = formatClock(secondsLeft);
}

function renderNotebook() {
  const wrap = document.getElementById('notebookChapters');
  if (!entries.length) {
    wrap.innerHTML = `<p style="color:var(--ink-muted);">No sessions logged yet. Run your first Monday session in Tab 1 to start compiling your Master Family Values Notebook.</p>`;
    return;
  }

  // Group by chapter
  const grouped = {};
  entries.forEach((e) => {
    if (!grouped[e.chapter]) grouped[e.chapter] = [];
    grouped[e.chapter].push(e);
  });

  wrap.innerHTML = Object.entries(grouped).map(([chapter, list]) => `
    <div style="margin-bottom:20px;">
      <h3 style="margin-bottom:8px;">${escapeHtml(chapter)}</h3>
      ${list.map((e) => `
        <div class="chapter-block">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>${escapeHtml(e.topic)}</strong>
            <div>
              <span class="badge">${escapeHtml(e.date)}</span>
              <button type="button" class="btn btn-ghost btn-sm del-entry" data-id="${e.id}" aria-label="Delete session">&times;</button>
            </div>
          </div>
          ${e.script ? `<p style="margin:6px 0 4px;font-size:0.92rem;"><strong>Agreed Principle / Script:</strong> ${escapeHtml(e.script)}</p>` : ''}
          ${e.action ? `<p style="margin:0 0 4px;font-size:0.88rem;color:var(--sage);"><strong>Weekly Action Step:</strong> ${escapeHtml(e.action)}</p>` : ''}
          ${(e.debriefA || e.debriefB) ? `<details style="margin-top:6px;font-size:0.84rem;color:var(--ink-muted);"><summary style="cursor:pointer;">View Blind Debrief Notes</summary><p style="margin:5px 0 2px;"><strong>Partner A:</strong> ${escapeHtml(e.debriefA || '—')}</p><p style="margin:0;"><strong>Partner B:</strong> ${escapeHtml(e.debriefB || '—')}</p></details>` : ''}
        </div>
      `).join('')}
    </div>
  `).join('');

  wrap.querySelectorAll('.del-entry').forEach((b) => {
    b.addEventListener('click', () => {
      entries = entries.filter((x) => x.id !== b.dataset.id);
      saveEntries();
      renderNotebook();
    });
  });
}

function buildNotebookMd() {
  const grouped = {};
  entries.forEach((e) => {
    if (!grouped[e.chapter]) grouped[e.chapter] = [];
    grouped[e.chapter].push(e);
  });
  const lines = ['# Master Family Values Notebook', ''];
  Object.entries(grouped).forEach(([chap, list]) => {
    lines.push(`## ${chap}`, '');
    list.forEach((e) => {
      lines.push(`### ${e.topic} (${e.date})`);
      if (e.script) lines.push(`- **Agreed Principle / Script:** ${e.script}`);
      if (e.action) lines.push(`- **Weekly Action Step:** ${e.action}`);
      if (e.hypothetical) lines.push(`- **Hypothetical Discussed:** "${e.hypothetical}"`);
      if (e.debriefA) lines.push(`- **Partner A Debrief:** ${e.debriefA}`);
      if (e.debriefB) lines.push(`- **Partner B Debrief:** ${e.debriefB}`);
      lines.push('');
    });
  });
  return lines.join('\n');
}

function switchTab(id) {
  document.querySelectorAll('.pill-tab').forEach((t) => {
    const on = t.dataset.tab === id;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `tab-${id}`; });
}

initLabShell('monday-seminar-engine');
document.getElementById('bookSelect').innerHTML = CURRICULUM.map((c) => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join('');
document.getElementById('bookSelect').addEventListener('change', (e) => {
  activeBookId = e.target.value;
  cardIdx = 0;
  renderModule();
});

document.querySelectorAll('.pill-tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));
document.getElementById('viewNbBtn').addEventListener('click', () => switchTab('notebook'));

document.querySelectorAll('.set-timer').forEach((b) => {
  b.addEventListener('click', () => {
    clearInterval(timerId);
    timerId = null;
    secondsLeft = Number(b.dataset.min) * 60;
    document.getElementById('toggleClockBtn').textContent = 'Start Clock';
    updateClock();
  });
});

document.getElementById('toggleClockBtn').addEventListener('click', (e) => {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    e.target.textContent = 'Resume Clock';
  } else {
    e.target.textContent = 'Pause Clock';
    timerId = setInterval(() => {
      if (secondsLeft > 0) {
        secondsLeft -= 1;
        updateClock();
      } else {
        clearInterval(timerId);
        timerId = null;
        e.target.textContent = 'Start Clock';
        showToast('Session step timer complete!');
      }
    }, 1000);
  }
});

document.getElementById('hideABtn').addEventListener('click', (e) => {
  const ta = document.getElementById('noteA');
  const hidden = ta.classList.toggle('blind-hidden');
  e.target.textContent = hidden ? 'Show Note' : 'Hide Note';
});
document.getElementById('hideBBtn').addEventListener('click', (e) => {
  const ta = document.getElementById('noteB');
  const hidden = ta.classList.toggle('blind-hidden');
  e.target.textContent = hidden ? 'Show Note' : 'Hide Note';
});
document.getElementById('revealBothBtn').addEventListener('click', () => {
  document.getElementById('noteA').classList.remove('blind-hidden');
  document.getElementById('noteB').classList.remove('blind-hidden');
  document.getElementById('hideABtn').textContent = 'Hide Note';
  document.getElementById('hideBBtn').textContent = 'Hide Note';
  showToast('Both debrief notes revealed — start discussing!');
});

document.getElementById('drawCardBtn').addEventListener('click', () => {
  cardIdx += 1;
  renderModule();
});

document.getElementById('saveSessionBtn').addEventListener('click', () => {
  const b = getActiveBook();
  const script = document.getElementById('agreedScript').value.trim();
  const action = document.getElementById('weeklyAction').value.trim();
  const debriefA = document.getElementById('noteA').value.trim();
  const debriefB = document.getElementById('noteB').value.trim();
  if (!script && !action && !debriefA && !debriefB) {
    showToast('Write at least one note, script, or action step first.');
    return;
  }
  const customTitle = document.getElementById('customTopic').value.trim();
  entries.unshift({
    id: `s-${Date.now()}`,
    bookId: b.id,
    chapter: b.chapter,
    topic: b.id === 'custom' ? (customTitle || 'Custom Seminar Session') : b.title,
    date: new Date().toLocaleDateString(),
    debriefA,
    debriefB,
    hypothetical: b.cards[cardIdx % b.cards.length],
    script,
    action
  });
  saveEntries();
  renderNotebook();
  document.getElementById('agreedScript').value = '';
  document.getElementById('weeklyAction').value = '';
  document.getElementById('noteA').value = '';
  document.getElementById('noteB').value = '';
  showToast('Session compiled into Master Family Values Notebook!');
  switchTab('notebook');
});

document.getElementById('copyNbBtn').addEventListener('click', () => copyText(buildNotebookMd(), 'Copied Master Family Values Notebook'));
document.getElementById('dlNbMdBtn').addEventListener('click', () => downloadFile('master-family-values-notebook.md', buildNotebookMd(), 'text/markdown;charset=utf-8'));
document.getElementById('dlNbJsonBtn').addEventListener('click', () => downloadFile('master-family-values-notebook.json', JSON.stringify(entries, null, 2), 'application/json'));
document.getElementById('printNbBtn').addEventListener('click', () => window.print());

saveEntries();
renderModule();
updateClock();
renderNotebook();
