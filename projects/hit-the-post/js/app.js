/* ==========================================================================
   Hit the Post: Public Radio Clock Game Controller
   Supports Practice Mode (build at your own pace) and Live Clock Mode
   (real-time ticking toward 01:00.0) + optional muted-by-default Web Audio chime.
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.HIT_THE_POST_DATA;
  if (!DATA) return;

  let roundIndex = 0;
  let mode = 'practice'; // 'practice' | 'live'
  let soundOn = false;
  let queue = [];
  let roundResults = [null, null, null];
  let liveRunning = false;
  let liveCursor = 41.0;
  let liveTimer = null;
  let lastBeepSec = -1;
  let audioCtx = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = document.getElementById('htpToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-visible'), 2500);
  }

  function playTone(freq, durationMs, type) {
    if (!soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + durationMs / 1000);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + durationMs / 1000);
    } catch (e) { /* ignore audio block */ }
  }

  function playChime(isWin) {
    if (!soundOn) return;
    if (isWin) {
      playTone(523.25, 180, 'triangle');
      setTimeout(() => playTone(659.25, 220, 'triangle'), 110);
      setTimeout(() => playTone(783.99, 360, 'triangle'), 220);
    } else {
      playTone(220, 260, 'sawtooth');
    }
  }

  function getRound() {
    return DATA.rounds[roundIndex] || DATA.rounds[0];
  }

  function calcPlannedTotal() {
    const r = getRound();
    const added = queue.reduce((sum, c) => sum + c.seconds, 0);
    return Math.max(0, Math.round((r.startElapsed + added) * 10) / 10);
  }

  function hasRequiredCard() {
    const r = getRound();
    if (!r.requiredCardId) return true;
    return queue.some(c => c.id === r.requiredCardId);
  }

  function formatClock(sec) {
    const clamped = Math.max(0, sec);
    const mins = Math.floor(clamped / 60);
    const rem = clamped - mins * 60;
    const whole = Math.floor(rem);
    const tenths = Math.round((rem - whole) * 10);
    const fixedWhole = tenths === 10 ? whole + 1 : whole;
    const fixedTenths = tenths === 10 ? 0 : tenths;
    const finalMins = mins + Math.floor(fixedWhole / 60);
    const finalSec = fixedWhole % 60;
    return `${String(finalMins).padStart(2, '0')}:${String(finalSec).padStart(2, '0')}.${fixedTenths}`;
  }

  function stopLiveClock() {
    liveRunning = false;
    if (liveTimer) {
      clearInterval(liveTimer);
      liveTimer = null;
    }
  }

  function startLiveClock() {
    stopLiveClock();
    const r = getRound();
    liveCursor = r.startElapsed;
    lastBeepSec = -1;
    liveRunning = true;
    renderAll();

    liveTimer = setInterval(() => {
      liveCursor = Math.round((liveCursor + 0.1 * r.liveClockSpeed) * 10) / 10;
      const wholeLeft = Math.ceil(DATA.targetSec - liveCursor);
      if (wholeLeft <= 5 && wholeLeft >= 1 && wholeLeft !== lastBeepSec) {
        lastBeepSec = wholeLeft;
        playTone(880, 70, 'sine');
      }
      if (liveCursor >= DATA.targetSec) {
        liveCursor = DATA.targetSec;
        stopLiveClock();
        scoreCurrentRound();
        return;
      }
      updateLiveCursorDom();
    }, 100);
  }

  function updateLiveCursorDom() {
    const curEl = document.getElementById('liveCursorBar');
    const liveReadout = document.getElementById('liveClockTag');
    if (curEl) {
      curEl.style.left = Math.min(100, (liveCursor / DATA.targetSec) * 100) + '%';
    }
    if (liveReadout) {
      liveReadout.textContent = `LIVE FEED: ${formatClock(liveCursor)}`;
    }
  }

  function scoreCurrentRound() {
    stopLiveClock();
    const r = getRound();
    const total = calcPlannedTotal();
    const reqMet = hasRequiredCard();
    const diff = Math.round((total - DATA.targetSec) * 10) / 10;

    let points = 0;
    let status = 'miss';
    let headline = '';
    let detail = '';

    if (total >= DATA.winMin && total <= DATA.winMax) {
      points = reqMet ? 100 : 75;
      status = reqMet ? 'win' : 'warn';
      headline = reqMet ? 'Nailed the Post!' : 'Hit the Clock, Missed the Producer Note!';
      detail = reqMet
        ? `You landed right on ${formatClock(total)}. Local member stations from Maine to Oregon cut in cleanly without dropping a single word.`
        : `You hit ${formatClock(total)}, which was smooth on the clock, though you missed to include the required card (${r.requiredHint}).`;
      playChime(reqMet);
    } else if (total < DATA.winMin) {
      const deadAir = Math.round((DATA.targetSec - total) * 10) / 10;
      points = Math.max(15, Math.round(70 - deadAir * 4)) - (reqMet ? 0 : 15);
      points = Math.max(10, points);
      status = deadAir <= 3 ? 'warn' : 'miss';
      headline = `${deadAir.toFixed(1)} Seconds of Dead Air`;
      detail = `The segment wrapped early at ${formatClock(total)}. Three commuters in ${r.cityName} just tapped their car stereo to see if their radio broke.`;
      playChime(false);
    } else {
      const overBy = Math.round((total - DATA.targetSec) * 10) / 10;
      points = Math.max(10, Math.round(65 - overBy * 5)) - (reqMet ? 0 : 15);
      points = Math.max(5, points);
      status = 'miss';
      headline = `Cut Off by Automation (+${overBy.toFixed(1)}s Over)`;
      detail = `Your feed ran to ${formatClock(total)}. Your host got sliced off mid-sentence ("...and that is why the...") by an automated pledge-drive jingle in ${r.cityName}.`;
      playChime(false);
    }

    roundResults[roundIndex] = {
      roundNum: r.number,
      title: r.title,
      total,
      diff,
      reqMet,
      points,
      status,
      headline,
      detail
    };
    renderAll();
  }

  function selectRound(idx) {
    stopLiveClock();
    roundIndex = idx;
    queue = [];
    liveCursor = getRound().startElapsed;
    renderAll();
  }

  function addCard(cardId) {
    if (roundResults[roundIndex]) return;
    const card = DATA.cards.find(c => c.id === cardId);
    if (!card) return;
    queue.push({ ...card, uid: Date.now() + Math.random() });
    playTone(card.seconds < 0 ? 330 : 440, 60, 'sine');
    renderAll();
  }

  function removeQueued(idx) {
    if (roundResults[roundIndex]) return;
    queue.splice(idx, 1);
    renderAll();
  }

  function retryRound() {
    stopLiveClock();
    roundResults[roundIndex] = null;
    queue = [];
    liveCursor = getRound().startElapsed;
    renderAll();
  }

  function resetAllRounds() {
    stopLiveClock();
    roundResults = [null, null, null];
    roundIndex = 0;
    queue = [];
    liveCursor = getRound().startElapsed;
    renderAll();
    showToast('Started a fresh 3-round shift!');
  }

  function renderAll() {
    const r = getRound();
    const total = calcPlannedTotal();
    const res = roundResults[roundIndex];
    const reqMet = hasRequiredCard();
    const gap = Math.round((DATA.targetSec - total) * 10) / 10;

    // 1. Round pills
    const pillsEl = document.getElementById('roundPills');
    if (pillsEl) {
      pillsEl.innerHTML = DATA.rounds.map((rd, i) => {
        const done = roundResults[i];
        const cls = i === roundIndex ? 'is-active' : (done ? 'is-done' : '');
        return `<button type="button" class="round-pill ${cls}" data-pick-round="${i}">
          Round ${rd.number}: ${esc(rd.title)}${done ? ` (${done.points} pts)` : ''}
        </button>`;
      }).join('');
      pillsEl.querySelectorAll('[data-pick-round]').forEach(btn => {
        btn.addEventListener('click', () => selectRound(Number(btn.dataset.pickRound)));
      });
    }

    // 2. Mode buttons
    document.querySelectorAll('[data-mode-pick]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.modePick === mode);
    });

    // 3. Studio Clock Deck
    const onAirEl = document.getElementById('onAirBadge');
    const ledTimeEl = document.getElementById('ledClockTime');
    const ledDeltaEl = document.getElementById('ledClockDelta');
    const briefTitleEl = document.getElementById('roundTitle');
    const briefTextEl = document.getElementById('roundSetup');
    const reqEl = document.getElementById('roundReqPill');
    const liveTagEl = document.getElementById('liveClockTag');

    if (onAirEl) {
      onAirEl.classList.toggle('is-live', liveRunning);
      const txt = onAirEl.querySelector('span:last-child');
      if (txt) txt.textContent = liveRunning ? 'ON AIR · LIVE CLOCK' : (mode === 'live' ? 'STANDBY · LIVE MODE' : 'PRACTICE MODE');
    }

    if (ledTimeEl) {
      ledTimeEl.textContent = formatClock(total);
      ledTimeEl.classList.toggle('is-perfect', total >= DATA.winMin && total <= DATA.winMax);
      ledTimeEl.classList.toggle('is-over', total > DATA.winMax);
    }

    const mobTimeEl = document.getElementById('mobMiniClockTime');
    const mobGapEl = document.getElementById('mobMiniClockGap');
    if (mobTimeEl) {
      mobTimeEl.textContent = formatClock(total);
      mobTimeEl.classList.toggle('is-perfect', total >= DATA.winMin && total <= DATA.winMax);
      mobTimeEl.classList.toggle('is-over', total > DATA.winMax);
    }
    if (mobGapEl) {
      mobGapEl.textContent = (total >= DATA.winMin && total <= DATA.winMax) ? 'SWEET SPOT!' : (gap > 0 ? `${gap.toFixed(1)}s left` : `+${Math.abs(gap).toFixed(1)}s OVER`);
    }

    if (ledDeltaEl) {
      if (total >= DATA.winMin && total <= DATA.winMax) {
        ledDeltaEl.textContent = 'IN THE SWEET SPOT (59.0s – 60.0s)';
      } else if (gap > 0) {
        ledDeltaEl.textContent = `${gap.toFixed(1)}s left to fill`;
      } else {
        ledDeltaEl.textContent = `${Math.abs(gap).toFixed(1)}s OVER the hard post!`;
      }
    }

    if (briefTitleEl) briefTitleEl.textContent = `Round ${r.number} of 3: ${r.title}`;
    if (briefTextEl) briefTextEl.textContent = r.setup;
    if (reqEl) {
      reqEl.textContent = (reqMet ? '✓ ' : 'Producer Note: ') + r.requiredHint;
      reqEl.classList.toggle('is-met', reqMet && Boolean(r.requiredCardId));
    }
    if (liveTagEl) {
      liveTagEl.textContent = liveRunning ? `LIVE FEED: ${formatClock(liveCursor)}` : `HARD POST: 01:00.0`;
    }

    // 4. Visual Timeline Bar
    const trackEl = document.getElementById('timelineTrack');
    if (trackEl) {
      const scaleMax = Math.max(DATA.targetSec, total);
      let segs = `<div class="tl-seg tl-seg-base" style="width:${(r.startElapsed / scaleMax) * 100}%">Guest Interview (${r.startElapsed.toFixed(1)}s)</div>`;
      queue.forEach(item => {
        if (item.seconds > 0) {
          segs += `<div class="tl-seg" style="width:${(item.seconds / scaleMax) * 100}%; background:${item.color};" title="${esc(item.label)} (+${item.seconds}s)">+${item.seconds}s</div>`;
        }
      });
      if (total > DATA.targetSec) {
        segs += `<div class="tl-seg tl-seg-over" style="width:${((total - DATA.targetSec) / scaleMax) * 100}%;">OVER!</div>`;
      }
      const targetLeft = (DATA.winMin / scaleMax) * 100;
      const targetW = ((DATA.winMax - DATA.winMin) / scaleMax) * 100;
      segs += `<div class="tl-target-zone" style="left:${targetLeft}%; width:${targetW}%;" title="Clean Post Window (59.0s–60.0s)"></div>`;
      if (mode === 'live') {
        segs += `<div class="tl-live-cursor" id="liveCursorBar" style="left:${Math.min(100, (liveCursor / scaleMax) * 100)}%;"></div>`;
      }
      trackEl.innerHTML = segs;
    }

    // 5. Producer Cards Grid
    const cardsEl = document.getElementById('producerCardsGrid');
    if (cardsEl) {
      cardsEl.innerHTML = DATA.cards.map(c => `
        <button type="button" class="prod-card" style="--pc-color:${c.color};" data-add-card="${c.id}" ${res ? 'disabled' : ''}>
          <div class="pc-top">
            <span class="pc-title">${esc(c.label)}</span>
            <span class="pc-sec">${c.seconds > 0 ? '+' : ''}${c.seconds}s</span>
          </div>
          <div class="pc-line">${esc(c.shortLine)}</div>
        </button>
      `).join('');
      cardsEl.querySelectorAll('[data-add-card]').forEach(btn => {
        btn.addEventListener('click', () => addCard(btn.dataset.addCard));
      });
    }

    // 6. Queued Timeline List & Action Buttons
    const qEl = document.getElementById('queueList');
    if (qEl) {
      if (!queue.length) {
        qEl.innerHTML = `<div style="font-size:0.86rem; color:var(--ink-muted); padding:0.75rem; border:1px dashed var(--border-strong); border-radius:6px; text-align:center;">Tap producer cards on the left to build your final ${Math.max(0, DATA.targetSec - r.startElapsed).toFixed(1)} seconds.</div>`;
      } else {
        qEl.innerHTML = queue.map((item, i) => `
          <div class="queue-item" style="--qi-color:${item.color};">
            <div><strong>${esc(item.label)}</strong> <span style="font-family:var(--font-mono); font-size:0.8rem; color:var(--ink-muted);">(${item.seconds > 0 ? '+' : ''}${item.seconds}s)</span></div>
            <button type="button" class="queue-remove" data-rm-idx="${i}" ${res ? 'disabled' : ''}>Remove</button>
          </div>
        `).join('');
        qEl.querySelectorAll('[data-rm-idx]').forEach(btn => {
          btn.addEventListener('click', () => removeQueued(Number(btn.dataset.rmIdx)));
        });
      }
    }

    // Action row
    const actionEl = document.getElementById('roundActionRow');
    if (actionEl) {
      if (res) {
        const nextBtn = roundIndex < DATA.rounds.length - 1
          ? `<button type="button" class="btn btn-npr-red" id="nextRoundBtn">Next Round &rarr;</button>`
          : `<button type="button" class="btn btn-npr-blue" id="jumpFinalBtn">See Final Producer Badge &darr;</button>`;
        actionEl.innerHTML = `${nextBtn}<button type="button" class="btn" id="retryRoundBtn">Try This Round Again</button>`;
        document.getElementById('nextRoundBtn')?.addEventListener('click', () => selectRound(roundIndex + 1));
        document.getElementById('retryRoundBtn')?.addEventListener('click', retryRound);
        document.getElementById('jumpFinalBtn')?.addEventListener('click', () => {
          document.getElementById('finalScoreCard')?.scrollIntoView({ behavior: 'smooth' });
        });
      } else if (mode === 'live' && !liveRunning) {
        actionEl.innerHTML = `
          <button type="button" class="btn btn-npr-red" id="startLiveBtn">Start Live Clock &rarr;</button>
          <button type="button" class="btn" id="clearQueueBtn" ${!queue.length ? 'disabled' : ''}>Clear Cards</button>
        `;
        document.getElementById('startLiveBtn')?.addEventListener('click', startLiveClock);
        document.getElementById('clearQueueBtn')?.addEventListener('click', () => { queue = []; renderAll(); });
      } else {
        actionEl.innerHTML = `
          <button type="button" class="btn btn-npr-red" id="lockFeedBtn">Lock &amp; Air Feed &rarr;</button>
          <button type="button" class="btn" id="clearQueueBtn" ${!queue.length ? 'disabled' : ''}>Clear Cards</button>
        `;
        document.getElementById('lockFeedBtn')?.addEventListener('click', scoreCurrentRound);
        document.getElementById('clearQueueBtn')?.addEventListener('click', () => { queue = []; renderAll(); });
      }
    }

    // Round result banner
    const resEl = document.getElementById('roundResultBox');
    if (resEl) {
      if (res) {
        const cls = res.status === 'win' ? 'result-win' : (res.status === 'warn' ? 'result-warn' : 'result-miss');
        resEl.innerHTML = `
          <div class="result-banner ${cls}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.25rem;">
              <strong>${esc(res.headline)}</strong>
              <span style="font-family:var(--font-mono); font-weight:800;">${res.points} / 100 pts</span>
            </div>
            <div>${esc(res.detail)}</div>
          </div>
        `;
      } else {
        resEl.innerHTML = '';
      }
    }

    // 7. Final 3-Round Scorecard
    const finalEl = document.getElementById('finalScoreCard');
    const allDone = roundResults.every(Boolean);
    if (finalEl) {
      if (!allDone) {
        finalEl.hidden = true;
      } else {
        const totalScore = roundResults.reduce((s, r) => s + r.points, 0);
        const badge = DATA.badges.find(b => totalScore >= b.minScore) || DATA.badges[DATA.badges.length - 1];
        const summaryLines = roundResults.map(r => `R${r.roundNum} (${r.title}): ${formatClock(r.total)} (${r.points}/100)`).join(' | ');
        const shareText = `Hit the Post (Public Radio Clock Game): ${totalScore}/300: "${badge.title}"\n${summaryLines}\ncgibsonlab.com/projects/hit-the-post/`;

        finalEl.hidden = false;
        finalEl.innerHTML = `
          <span class="eyebrow" style="background:var(--npr-red); color:#fff; border-color:var(--npr-red);">3-Round Shift Complete &bull; ${totalScore} / 300 Points</span>
          <h2>Your Producer Badge: ${esc(badge.title)}</h2>
          <p>${esc(badge.line)}</p>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.65rem; margin-bottom:1.1rem;">
            ${roundResults.map(r => `
              <div style="background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.16); border-radius:8px; padding:0.7rem 0.85rem;">
                <div style="font-size:0.75rem; color:#AEB6BF; font-weight:700;">ROUND ${r.roundNum} &middot; ${esc(r.title)}</div>
                <div style="font-family:var(--font-mono); font-size:1.15rem; font-weight:800; margin:0.15rem 0;">${formatClock(r.total)} &bull; ${r.points} pts</div>
                <div style="font-size:0.8rem; color:#DCE2E8;">${esc(r.headline)}</div>
              </div>
            `).join('')}
          </div>
          <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-npr-blue" id="copyFinalScoreBtn">Copy Score Card for Slack</button>
            <button type="button" class="btn btn-on-dark" id="playAgainAllBtn">Play All 3 Rounds Again</button>
          </div>
        `;
        document.getElementById('copyFinalScoreBtn')?.addEventListener('click', () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareText).then(() => showToast('Score card copied!'));
          } else {
            showToast('Score: ' + totalScore + '/300');
          }
        });
        document.getElementById('playAgainAllBtn')?.addEventListener('click', resetAllRounds);
      }
    }
  }

  function init() {
    document.querySelectorAll('[data-mode-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        stopLiveClock();
        mode = btn.dataset.modePick;
        liveCursor = getRound().startElapsed;
        renderAll();
      });
    });

    const soundBtn = document.getElementById('toggleSoundBtn');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundOn = !soundOn;
        soundBtn.textContent = soundOn ? 'Studio Chimes: On' : 'Studio Chimes: Off';
        if (soundOn) playTone(587.33, 120, 'triangle');
      });
    }

    document.getElementById('resetShiftBtn')?.addEventListener('click', resetAllRounds);

    renderAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
