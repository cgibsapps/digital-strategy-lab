/* ==========================================================================
   Pack Your Tiny Desk: Interactive Shelf, Live 30s Previews & Poster Export
   Uses keyless iTunes JSONP for real 30-second song previews (with smooth
   offline fallback) and HTML5 Canvas to download a crisp Tiny Desk poster PNG.
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.TINY_DESK_DATA;
  if (!DATA) return;

  const STORAGE_KEY = 'cgibsonlab_pack_tiny_desk_v2';
  const MAX_SHELF = 5;

  const DEFAULT_PRESET = DATA.starterPresets[0];
  let state = loadState({
    activePresetId: DEFAULT_PRESET.id,
    artistName: DEFAULT_PRESET.artist,
    hostNote: DEFAULT_PRESET.hostNote,
    crowdId: DATA.crowdVibes[0].id,
    shelfIds: [...DEFAULT_PRESET.shelf],
    songs: DEFAULT_PRESET.songs.map(s => ({ ...s, previewUrl: '' })),
    selectedStoryId: DEFAULT_PRESET.shelf[0]
  });

  let searchResults = [];
  let searching = false;
  let searchNotice = '';
  let activeAudio = null;
  let playingKey = '';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadState(def) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(def));
      return Object.assign(JSON.parse(JSON.stringify(def)), JSON.parse(raw));
    } catch (e) {
      return JSON.parse(JSON.stringify(def));
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function showToast(msg) {
    const el = document.getElementById('ptdToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-visible'), 2700);
  }

  // ---------- Keyless iTunes JSONP Search (Works Locally & on Cloudflare Pages) ----------
  function itunesJsonpSearch(term, limit) {
    return new Promise(resolve => {
      const cbName = '__tdItunesCb_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
      const script = document.createElement('script');
      let done = false;

      const finish = (results) => {
        if (done) return;
        done = true;
        try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
        resolve(results);
      };

      const timer = setTimeout(() => finish(null), 5000);

      window[cbName] = (payload) => {
        clearTimeout(timer);
        const list = (payload && Array.isArray(payload.results) ? payload.results : [])
          .filter(r => r.trackName && r.artistName)
          .map(r => ({
            title: r.trackName,
            artist: r.artistName,
            previewUrl: r.previewUrl || '',
            artwork: r.artworkUrl60 || ''
          }));
        finish(list);
      };

      script.onerror = () => {
        clearTimeout(timer);
        finish(null);
      };

      script.src = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${limit || 6}&callback=${cbName}`;
      document.body.appendChild(script);
    });
  }

  function stopAudio() {
    if (activeAudio) {
      try { activeAudio.pause(); } catch (e) { /* ignore */ }
      activeAudio = null;
    }
    playingKey = '';
  }

  async function togglePlaySong(index) {
    const song = state.songs[index];
    if (!song) return;
    const key = `slot_${index}`;
    if (playingKey === key) {
      stopAudio();
      renderSetlist();
      return;
    }

    stopAudio();

    let url = song.previewUrl;
    if (!url) {
      showToast(`Looking up 30-second preview for "${song.title}"...`);
      const hits = await itunesJsonpSearch(`${song.title} ${song.artist}`, 3);
      const found = hits && hits.find(h => h.previewUrl);
      if (found) {
        url = found.previewUrl;
        song.previewUrl = url;
        saveState();
      }
    }

    if (!url) {
      showToast('Preview audio unavailable right now (offline or blocked network). The song stays on your setlist.');
      return;
    }

    try {
      activeAudio = new Audio(url);
      playingKey = key;
      renderSetlist();
      activeAudio.addEventListener('ended', () => {
        playingKey = '';
        activeAudio = null;
        renderSetlist();
      });
      await activeAudio.play();
    } catch (e) {
      stopAudio();
      renderSetlist();
      showToast('Browser blocked playback; click Play again to hear the 30s snippet.');
    }
  }

  // ---------- Illustrated SVG Tiny Desk Renderer ----------
  function renderDeskSvg() {
    const wrap = document.getElementById('deskSvgWrap');
    if (!wrap) return;
    const crowd = DATA.crowdVibes.find(c => c.id === state.crowdId) || DATA.crowdVibes[0];

    // 5 shelf slot coordinates on the illustrated bookcase
    const slots = [
      { x: 108, y: 58 },
      { x: 202, y: 58 },
      { x: 296, y: 58 },
      { x: 152, y: 122 },
      { x: 252, y: 122 }
    ];

    const placedSvg = state.shelfIds.slice(0, MAX_SHELF).map((id, idx) => {
      const item = DATA.shelfItems.find(x => x.id === id);
      const pos = slots[idx];
      if (!item || !pos) return '';
      const isSel = state.selectedStoryId === item.id;
      return `
        <g class="svg-shelf-item" data-svg-item="${esc(item.id)}" transform="translate(${pos.x}, ${pos.y})" style="cursor:pointer;">
          <rect x="-4" y="-4" width="64" height="50" rx="6" fill="${isSel ? 'rgba(214,32,33,0.16)' : 'transparent'}" stroke="${isSel ? '#D62021' : 'transparent'}" stroke-width="2" />
          ${item.svg}
          <title>${esc(item.name)} (click to read its note)</title>
        </g>
      `;
    }).join('');

    // Office crowd silhouettes along the right side / foreground
    const crowdPeople = [];
    for (let i = 0; i < crowd.count; i++) {
      const cx = 448 + (i % 5) * 34 + (Math.floor(i / 5) * 12);
      const cy = 190 + Math.floor(i / 5) * 24;
      const fill = i % 3 === 0 ? '#237BBD' : (i % 3 === 1 ? '#1E2228' : '#D62021');
      crowdPeople.push(`
        <g opacity="0.88">
          <circle cx="${cx}" cy="${cy}" r="10" fill="${fill}"/>
          <path d="M${cx - 13} ${cy + 28}c0-11 26-11 26 0z" fill="${fill}"/>
        </g>
      `);
    }

    wrap.innerHTML = `
      <svg viewBox="0 0 640 270" role="img" aria-label="Illustrated Tiny Desk and office bookshelf with your 5 chosen objects">
        <!-- Office Wall & Subtle Window Light -->
        <rect x="0" y="0" width="640" height="270" fill="#F6F0E4"/>
        <rect x="440" y="22" width="176" height="122" rx="6" fill="#E3F0FA" stroke="#C7D5E2" stroke-width="3"/>
        <line x1="528" y1="22" x2="528" y2="144" stroke="#C7D5E2" stroke-width="3"/>
        <line x1="440" y1="83" x2="616" y2="83" stroke="#C7D5E2" stroke-width="3"/>

        <!-- Classic NPR 3-Color Wall Sign -->
        <g transform="translate(468, 44)">
          <rect x="0" y="0" width="38" height="24" rx="2" fill="#D62021"/>
          <rect x="40" y="0" width="38" height="24" rx="2" fill="#111111"/>
          <rect x="80" y="0" width="38" height="24" rx="2" fill="#237BBD"/>
          <text x="19" y="17" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14">n</text>
          <text x="59" y="17" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14">p</text>
          <text x="99" y="17" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14">r</text>
        </g>

        <!-- Famous Office Bookshelf -->
        <rect x="74" y="24" width="318" height="196" rx="6" fill="#5D3A21" stroke="#3E2514" stroke-width="3"/>
        <rect x="86" y="36" width="294" height="68" fill="#764C2E"/>
        <rect x="86" y="110" width="294" height="66" fill="#764C2E"/>
        <rect x="86" y="182" width="294" height="30" fill="#684126"/>

        <!-- Background Books & CDs for Cozy Texture -->
        <rect x="92" y="72" width="10" height="32" fill="#237BBD"/>
        <rect x="103" y="77" width="8" height="27" fill="#D62021"/>
        <rect x="358" y="68" width="11" height="36" fill="#111111"/>
        <rect x="346" y="74" width="10" height="30" fill="#D97706"/>
        <rect x="94" y="144" width="12" height="32" fill="#1B7A4A"/>
        <rect x="108" y="150" width="9" height="26" fill="#D62021"/>
        <rect x="336" y="142" width="10" height="34" fill="#237BBD"/>
        <rect x="348" y="148" width="12" height="28" fill="#111111"/>

        <!-- User's 5 Placed Shelf Objects -->
        ${placedSvg}

        <!-- Office Crowd Watching From the Hallway -->
        <g aria-label="Office crowd">${crowdPeople.join('')}</g>

        <!-- The Tiny Desk Itself -->
        <rect x="36" y="196" width="390" height="16" rx="4" fill="#A46B3C" stroke="#5D3A21" stroke-width="2.5"/>
        <rect x="52" y="212" width="358" height="58" fill="#8A562E"/>
        <rect x="70" y="220" width="142" height="38" rx="3" fill="#764724"/>
        <rect x="242" y="220" width="150" height="38" rx="3" fill="#764724"/>

        <!-- Desk Microphone (Shotgun Mic) -->
        <line x1="230" y1="196" x2="230" y2="156" stroke="#111111" stroke-width="4"/>
        <rect x="218" y="191" width="24" height="6" rx="2" fill="#111111"/>
        <rect x="215" y="149" width="34" height="9" rx="4.5" transform="rotate(-12 230 154)" fill="#2D333B"/>
        <rect x="244" y="147" width="8" height="9" rx="2" transform="rotate(-12 230 154)" fill="#D62021"/>

        <!-- Red NPR Mug on the Desk -->
        <rect x="116" y="176" width="18" height="20" rx="3" fill="#D62021"/>
        <path d="M134 180c5 0 5 11 0 11" fill="none" stroke="#D62021" stroke-width="3"/>

        <!-- Artist Placard on Front of Desk -->
        <rect x="132" y="226" width="204" height="26" rx="4" fill="#111111"/>
        <text x="234" y="243" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="11.5">${esc(state.artistName.slice(0, 30))}</text>
      </svg>
    `;

    wrap.querySelectorAll('[data-svg-item]').forEach(g => {
      g.addEventListener('click', () => {
        state.selectedStoryId = g.dataset.svgItem;
        saveState();
        renderDeskSvg();
        renderStoryBar();
      });
    });
  }

  function renderStoryBar() {
    const el = document.getElementById('shelfStoryText');
    if (!el) return;
    const item = DATA.shelfItems.find(x => x.id === state.selectedStoryId) || DATA.shelfItems.find(x => x.id === state.shelfIds[0]);
    if (!item) {
      el.innerHTML = 'Pick up to 5 items below to decorate the Tiny Desk shelves.';
      return;
    }
    el.innerHTML = `<strong>${esc(item.name)}</strong> (${esc(item.tag)}): ${esc(item.story)}`;
  }

  function renderShelfPicker() {
    const grid = document.getElementById('shelfPickerGrid');
    const countEl = document.getElementById('shelfCountTag');
    if (countEl) countEl.textContent = `${state.shelfIds.length} of ${MAX_SHELF} placed`;
    if (!grid) return;

    grid.innerHTML = DATA.shelfItems.map(item => {
      const picked = state.shelfIds.includes(item.id);
      return `
        <button type="button" class="shelf-obj-btn ${picked ? 'is-picked' : ''}" data-toggle-obj="${item.id}" title="${esc(item.story)}">
          <svg viewBox="0 0 56 44" aria-hidden="true">${item.svg}</svg>
          <span class="shelf-obj-name">${esc(item.name)}</span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-toggle-obj]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleObj;
        if (state.shelfIds.includes(id)) {
          state.shelfIds = state.shelfIds.filter(x => x !== id);
          if (state.selectedStoryId === id) state.selectedStoryId = state.shelfIds[0] || '';
        } else {
          if (state.shelfIds.length >= MAX_SHELF) {
            state.shelfIds.shift(); // gently swap oldest out so it never feels stuck
          }
          state.shelfIds.push(id);
          state.selectedStoryId = id;
        }
        saveState();
        renderDeskSvg();
        renderStoryBar();
        renderShelfPicker();
      });
    });
  }

  function renderSetlist() {
    const wrap = document.getElementById('setlistSlots');
    if (!wrap) return;

    wrap.innerHTML = state.songs.map((song, idx) => {
      const isPlaying = playingKey === `slot_${idx}`;
      return `
        <div class="song-slot ${isPlaying ? 'is-playing' : ''}">
          <span class="song-num">0${idx + 1}</span>
          <div class="song-meta">
            <div class="song-title">${esc(song.title)}</div>
            <div class="song-sub">${esc(song.artist)}${song.note ? ' &middot; ' + esc(song.note) : ''}</div>
          </div>
          <button type="button" class="btn btn-sm ${isPlaying ? 'btn-npr-red' : 'btn-npr-blue'}" data-play-slot="${idx}">
            ${isPlaying ? 'Stop' : 'Play 30s'}
          </button>
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('[data-play-slot]').forEach(btn => {
      btn.addEventListener('click', () => togglePlaySong(Number(btn.dataset.playSlot)));
    });

    const bonusEl = document.getElementById('bonusPicksWrap');
    if (bonusEl) {
      const curPreset = DATA.starterPresets.find(p => p.id === state.activePresetId);
      const extras = (curPreset && Array.isArray(curPreset.bonusSongs)) ? curPreset.bonusSongs : [];
      if (!extras.length) {
        bonusEl.hidden = true;
      } else {
        bonusEl.hidden = false;
        bonusEl.innerHTML = `
          <div><strong>More picks from this vibe</strong> (click to swap into Song #3):</div>
          <div class="bonus-picks-row">
            ${extras.map((b, i) => `<button type="button" class="btn btn-sm" data-bonus-idx="${i}">+ ${esc(b.title)} (${esc(b.artist)})</button>`).join('')}
          </div>
        `;
        bonusEl.querySelectorAll('[data-bonus-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            const pick = extras[Number(btn.dataset.bonusIdx)];
            if (!pick) return;
            stopAudio();
            state.songs[2] = { title: pick.title, artist: pick.artist, previewUrl: '', note: pick.note || '' };
            saveState();
            renderSetlist();
            showToast(`Swapped "${pick.title}" into Song #3!`);
          });
        });
      }
    }
  }

  function renderSearchResults() {
    const el = document.getElementById('songSearchResults');
    if (!el) return;
    if (searching) {
      el.innerHTML = `<div style="font-size:0.84rem; color:var(--ink-muted); padding:0.5rem;">Searching live catalog...</div>`;
      return;
    }
    if (searchNotice) {
      el.innerHTML = `<div style="font-size:0.84rem; color:var(--ink-muted); padding:0.5rem;">${esc(searchNotice)}</div>`;
      return;
    }
    if (!searchResults.length) {
      el.innerHTML = '';
      return;
    }
    el.innerHTML = searchResults.map((hit, i) => `
      <div class="search-hit">
        <div style="min-width:0; flex:1;">
          <strong>${esc(hit.title)}</strong><br>
          <span style="color:var(--ink-muted); font-size:0.78rem;">${esc(hit.artist)}</span>
        </div>
        <div style="display:flex; gap:0.25rem; flex-shrink:0;">
          ${[0, 1, 2].map(slot => `<button type="button" class="btn btn-sm" data-assign-hit="${i}" data-assign-slot="${slot}">#${slot + 1}</button>`).join('')}
        </div>
      </div>
    `).join('');

    el.querySelectorAll('[data-assign-hit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const hit = searchResults[Number(btn.dataset.assignHit)];
        const slot = Number(btn.dataset.assignSlot);
        if (!hit) return;
        stopAudio();
        state.songs[slot] = { title: hit.title, artist: hit.artist, previewUrl: hit.previewUrl || '', note: 'Added from live search' };
        saveState();
        renderSetlist();
        showToast(`Put "${hit.title}" into Song #${slot + 1}!`);
      });
    });
  }

  function renderCrowdPicker() {
    const el = document.getElementById('crowdPicker');
    if (!el) return;
    el.innerHTML = DATA.crowdVibes.map(v => `
      <button type="button" class="crowd-btn ${state.crowdId === v.id ? 'is-active' : ''}" data-crowd-id="${v.id}">
        <strong>${esc(v.label)}</strong>
        <span>${esc(v.desc)}</span>
      </button>
    `).join('');

    el.querySelectorAll('[data-crowd-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.crowdId = btn.dataset.crowdId;
        saveState();
        renderDeskSvg();
        renderCrowdPicker();
      });
    });
  }

  function renderPresets() {
    const bar = document.getElementById('presetBar');
    if (!bar) return;
    bar.innerHTML = `<span style="font-size:0.8rem; font-weight:700; color:var(--ink-muted);">Try a starter vibe:</span>` +
      DATA.starterPresets.map(p => `
        <button type="button" class="preset-pill ${state.activePresetId === p.id ? 'is-active' : ''}" data-preset-id="${p.id}">${esc(p.label)}</button>
      `).join('');

    bar.querySelectorAll('[data-preset-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = DATA.starterPresets.find(x => x.id === btn.dataset.presetId);
        if (!p) return;
        stopAudio();
        state.activePresetId = p.id;
        state.artistName = p.artist;
        state.hostNote = p.hostNote;
        state.shelfIds = [...p.shelf];
        state.selectedStoryId = p.shelf[0];
        state.songs = p.songs.map(s => ({ ...s, previewUrl: '' }));
        saveState();
        syncInputs();
        renderAll();
        showToast(`Loaded "${p.label}" starter desk!`);
      });
    });
  }

  function syncInputs() {
    const aIn = document.getElementById('artistNameInput');
    const hIn = document.getElementById('hostNoteInput');
    if (aIn) aIn.value = state.artistName;
    if (hIn) hIn.value = state.hostNote;
  }

  // ---------- Export Crisp Editorial Tiny Desk Poster PNG (Canvas) ----------
  function downloadPosterPng() {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, 1200, 760);

    // Top 3-color NPR bar
    ctx.fillStyle = '#D62021'; ctx.fillRect(0, 0, 400, 14);
    ctx.fillStyle = '#111111'; ctx.fillRect(400, 0, 400, 14);
    ctx.fillStyle = '#237BBD'; ctx.fillRect(800, 0, 400, 14);

    // Inner crisp card
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(46, 46, 1108, 668);

    // Header badge
    ctx.fillStyle = '#D62021';
    ctx.fillRect(86, 86, 236, 36);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 17px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
    ctx.fillText('MY DREAM TINY DESK', 106, 110);

    // Artist title
    ctx.fillStyle = '#111111';
    ctx.font = '800 44px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
    ctx.fillText(state.artistName.slice(0, 38), 86, 178);

    // Host note
    ctx.fillStyle = '#4D535B';
    ctx.font = '500 22px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
    ctx.fillText(state.hostNote.slice(0, 76), 86, 218);

    // Divider
    ctx.fillStyle = '#DCE0E5';
    ctx.fillRect(86, 246, 1028, 2);

    // Left Column: 3-Song Acoustic Setlist
    ctx.fillStyle = '#237BBD';
    ctx.font = '800 18px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
    ctx.fillText('3-SONG ACOUSTIC SETLIST', 86, 290);

    state.songs.forEach((s, i) => {
      const y = 342 + i * 94;
      ctx.fillStyle = '#111111';
      ctx.fillRect(86, y - 28, 42, 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 20px monospace';
      ctx.fillText(`0${i + 1}`, 95, y);

      ctx.fillStyle = '#111111';
      ctx.font = '800 26px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
      ctx.fillText(s.title.slice(0, 34), 146, y - 4);

      ctx.fillStyle = '#4D535B';
      ctx.font = '600 19px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
      ctx.fillText(s.artist.slice(0, 42), 146, y + 24);
    });

    // Right Column: 5 Shelf Objects & Crowd Vibe
    ctx.fillStyle = '#D62021';
    ctx.font = '800 18px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
    ctx.fillText('5 OBJECTS ON THE SHELF', 680, 290);

    const shelfNames = state.shelfIds.map(id => (DATA.shelfItems.find(x => x.id === id) || {}).name).filter(Boolean);
    shelfNames.forEach((nm, i) => {
      const y = 336 + i * 44;
      ctx.fillStyle = '#111111';
      ctx.font = '700 22px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
      ctx.fillText(`•  ${nm}`, 680, y);
    });

    const crowd = DATA.crowdVibes.find(c => c.id === state.crowdId) || DATA.crowdVibes[0];
    ctx.fillStyle = '#237BBD';
    ctx.font = '800 17px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
    ctx.fillText('OFFICE CROWD VIBE', 680, 586);
    ctx.fillStyle = '#111111';
    ctx.font = '700 21px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
    ctx.fillText(crowd.label, 680, 618);

    // Footer credit
    ctx.fillStyle = '#6B727C';
    ctx.font = '600 16px monospace';
    ctx.fillText('cgibsonlab.com/projects/pack-your-tiny-desk/  ·  Made for fun by Christian Gibson', 86, 682);

    const a = document.createElement('a');
    a.download = 'my-tiny-desk-card.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToast('Downloaded Tiny Desk poster PNG!');
  }

  function copyTextSetlist() {
    const shelfNames = state.shelfIds.map(id => (DATA.shelfItems.find(x => x.id === id) || {}).name).filter(Boolean);
    const crowd = DATA.crowdVibes.find(c => c.id === state.crowdId) || DATA.crowdVibes[0];
    const text = [
      `MY DREAM TINY DESK: ${state.artistName}`,
      `Note: ${state.hostNote}`,
      '',
      '3-Song Setlist:',
      ...state.songs.map((s, i) => `  0${i + 1}. ${s.title} by ${s.artist}`),
      '',
      `5 Shelf Objects: ${shelfNames.join(', ')}`,
      `Office Crowd: ${crowd.label}`,
      'cgibsonlab.com/projects/pack-your-tiny-desk/'
    ].join('\n');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('Tiny Desk card copied for Slack/email!'));
    } else {
      showToast('Setlist ready!');
    }
  }

  function renderAll() {
    renderPresets();
    renderDeskSvg();
    renderStoryBar();
    renderShelfPicker();
    renderSetlist();
    renderSearchResults();
    renderCrowdPicker();
  }

  function init() {
    syncInputs();

    const aIn = document.getElementById('artistNameInput');
    const hIn = document.getElementById('hostNoteInput');
    if (aIn) aIn.addEventListener('input', () => { state.artistName = aIn.value || 'My Dream Tiny Desk'; saveState(); renderDeskSvg(); });
    if (hIn) hIn.addEventListener('input', () => { state.hostNote = hIn.value; saveState(); });

    const sForm = document.getElementById('songSearchForm');
    if (sForm) sForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = (document.getElementById('songSearchInput')?.value || '').trim();
      if (!q) return;
      searching = true;
      searchNotice = '';
      renderSearchResults();
      const hits = await itunesJsonpSearch(q, 6);
      searching = false;
      if (!hits || !hits.length) {
        searchResults = [];
        searchNotice = 'No live matches came back (or your network blocked iTunes search), but you can still type any custom song below.';
      } else {
        searchResults = hits;
      }
      renderSearchResults();
    });

    const customForm = document.getElementById('customSongForm');
    if (customForm) customForm.addEventListener('submit', e => {
      e.preventDefault();
      const title = document.getElementById('customTitleIn').value.trim();
      const artist = document.getElementById('customArtistIn').value.trim();
      const slot = Number(document.getElementById('customSlotSel').value) || 0;
      if (!title || !artist) return;
      stopAudio();
      state.songs[slot] = { title, artist, previewUrl: '', note: 'Custom pick' };
      document.getElementById('customTitleIn').value = '';
      document.getElementById('customArtistIn').value = '';
      saveState();
      renderSetlist();
      showToast(`Added "${title}" to Song #${slot + 1}!`);
    });

    document.getElementById('downloadPosterBtn')?.addEventListener('click', downloadPosterPng);
    document.getElementById('copyCardBtn')?.addEventListener('click', copyTextSetlist);
    document.getElementById('shuffleShelfBtn')?.addEventListener('click', () => {
      const copy = [...DATA.shelfItems].sort(() => Math.random() - 0.5).slice(0, MAX_SHELF);
      state.shelfIds = copy.map(x => x.id);
      state.selectedStoryId = state.shelfIds[0];
      saveState();
      renderDeskSvg();
      renderStoryBar();
      renderShelfPicker();
      showToast('Shuffled 5 fresh items onto the shelves!');
    });

    renderAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
