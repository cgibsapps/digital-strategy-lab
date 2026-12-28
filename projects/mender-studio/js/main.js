const FEATURE_CONFIG = [
  { key: 'energy', label: 'Energy', desc: 'Intensity, loudness, and forward drive', min: 0, max: 1, step: 0.05, def: 0.70, on: true },
  { key: 'danceability', label: 'Danceability', desc: 'Rhythm stability and groove strength', min: 0, max: 1, step: 0.05, def: 0.65, on: true },
  { key: 'valence', label: 'Valence', desc: 'Emotional brightness (melancholic to upbeat)', min: 0, max: 1, step: 0.05, def: 0.55, on: true },
  { key: 'acousticness', label: 'Acousticness', desc: 'Organic instruments vs. synthetic production', min: 0, max: 1, step: 0.05, def: 0.25, on: false },
  { key: 'instrumentalness', label: 'Instrumentalness', desc: 'Likelihood of minimal or no lead vocals', min: 0, max: 1, step: 0.05, def: 0.08, on: false },
  { key: 'speechiness', label: 'Speechiness', desc: 'Spoken-word cadence or rapid lyric density', min: 0, max: 1, step: 0.05, def: 0.08, on: false },
  { key: 'liveness', label: 'Liveness', desc: 'Live-room audience and stage ambiance', min: 0, max: 1, step: 0.05, def: 0.15, on: false },
  { key: 'tempo', label: 'Tempo (BPM)', desc: 'Target beats per minute', min: 60, max: 200, step: 2, def: 118, on: true },
];

const PRESETS = [
  {
    id: 'nashville-drive',
    label: 'Modern Country Drive',
    seeds: { artists: [{ id: 'p-1', name: 'Maren Morris' }], tracks: [], genres: ['country'] },
    popularity: 60,
    values: { energy: 0.72, danceability: 0.68, valence: 0.65, acousticness: 0.28, tempo: 116 },
    locks: { energy: true, danceability: true, valence: true, acousticness: false, instrumentalness: false, speechiness: false, liveness: false, tempo: true },
  },
  {
    id: 'workday-chill',
    label: 'Music While Working (More Chill)',
    seeds: { artists: [{ id: 'p-2a', name: 'Col3trane' }, { id: 'p-2b', name: 'Mariah the Scientist' }], tracks: [], genres: ['r&b'] },
    popularity: 42,
    values: { energy: 0.48, danceability: 0.64, valence: 0.46, acousticness: 0.34, tempo: 98 },
    locks: { energy: true, danceability: true, valence: true, acousticness: false, instrumentalness: false, speechiness: false, liveness: false, tempo: true },
  },
  {
    id: 'live-peak-room',
    label: '9:30 Club / Olympia Peak Night',
    seeds: { artists: [{ id: 'p-2c', name: 'Shaboozey' }, { id: 'p-2d', name: 'Jon Bellion' }], tracks: [], genres: ['pop'] },
    popularity: 68,
    values: { energy: 0.78, danceability: 0.72, valence: 0.66, acousticness: 0.22, tempo: 118 },
    locks: { energy: true, danceability: true, valence: true, acousticness: false, instrumentalness: false, speechiness: false, liveness: true, tempo: true },
  },
  {
    id: 'late-night-focus',
    label: 'Late Night Coding & Vinyl',
    seeds: { artists: [{ id: 'p-2', name: 'Khruangbin' }], tracks: [], genres: ['downtempo'] },
    popularity: 35,
    values: { energy: 0.35, danceability: 0.55, valence: 0.42, acousticness: 0.45, instrumentalness: 0.65, tempo: 92 },
    locks: { energy: true, danceability: false, valence: true, acousticness: true, instrumentalness: true, speechiness: false, liveness: false, tempo: true },
  },
  {
    id: 'underground-crate',
    label: 'Underground Crate Dig',
    seeds: { artists: [{ id: 'p-3', name: 'MJ Lenderman' }], tracks: [], genres: ['indie rock'] },
    popularity: 20,
    values: { energy: 0.62, danceability: 0.48, valence: 0.45, acousticness: 0.32, tempo: 124 },
    locks: { energy: true, danceability: false, valence: true, acousticness: true, instrumentalness: false, speechiness: false, liveness: false, tempo: true },
  },
  {
    id: 'sunday-acoustic',
    label: 'Sunday Acoustic',
    seeds: { artists: [{ id: 'p-4', name: 'Phoebe Bridgers' }], tracks: [], genres: ['indie folk'] },
    popularity: 45,
    values: { energy: 0.26, danceability: 0.42, valence: 0.32, acousticness: 0.84, tempo: 88 },
    locks: { energy: true, danceability: false, valence: true, acousticness: true, instrumentalness: false, speechiness: false, liveness: false, tempo: true },
  },
  {
    id: 'high-bpm-run',
    label: 'Only Running If Chased by a Wild Animal',
    seeds: { artists: [{ id: 'p-5', name: 'Fred again..' }], tracks: [], genres: ['house'] },
    popularity: 75,
    values: { energy: 0.88, danceability: 0.80, valence: 0.70, acousticness: 0.08, tempo: 138 },
    locks: { energy: true, danceability: true, valence: false, acousticness: true, instrumentalness: false, speechiness: false, liveness: false, tempo: true },
  },
];

const state = {
  seeds: {
    artists: [{ id: 'seed-1', name: 'Maren Morris' }],
    tracks: [],
    genres: ['country'],
  },
  popularity: 55,
  locks: Object.fromEntries(FEATURE_CONFIG.map((f) => [f.key, f.on])),
  values: Object.fromEntries(FEATURE_CONFIG.map((f) => [f.key, f.def])),
  playlist: [],
  reserve: [],
  pinnedIds: new Set(),
  expandedId: null,
  playingId: null,
  audio: null,
};

const $ = (id) => document.getElementById(id);

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function totalSeeds() {
  return state.seeds.artists.length + state.seeds.tracks.length + state.seeds.genres.length;
}

function showError(msg) {
  const el = $('msErrorBanner');
  if (!msg) {
    el.hidden = true;
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  el.hidden = false;
}

function popText(v) {
  if (v <= 30) return `Deep Cuts · ${v}%`;
  if (v >= 70) return `Mainstream · ${v}%`;
  return `Balanced · ${v}%`;
}

function renderPresets() {
  const wrap = $('msPresetList');
  wrap.innerHTML = '';
  PRESETS.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ms-preset-chip';
    btn.textContent = p.label;
    btn.addEventListener('click', () => {
      state.seeds = {
        artists: p.seeds.artists.map((a) => ({ ...a })),
        tracks: p.seeds.tracks.map((t) => ({ ...t })),
        genres: [...p.seeds.genres],
      };
      state.popularity = p.popularity;
      state.locks = { ...state.locks, ...p.locks };
      state.values = { ...state.values, ...p.values };
      $('msPopSlider').value = String(state.popularity);
      $('msPopLabel').textContent = popText(state.popularity);
      renderSeeds();
      renderSliders();
      synthesize(false);
    });
    wrap.appendChild(btn);
  });
}

function renderSeeds() {
  $('msSeedCount').textContent = `${totalSeeds()} / 5 seeds`;
  const wrap = $('msActiveSeeds');
  wrap.innerHTML = '';

  const makeChip = (prefix, label, onRemove) => {
    const span = document.createElement('span');
    span.className = 'ms-seed-chip';
    span.innerHTML = `<span>${escHtml(prefix)}: ${escHtml(label)}</span>`;
    const x = document.createElement('button');
    x.type = 'button';
    x.setAttribute('aria-label', `Remove ${label}`);
    x.textContent = '×';
    x.addEventListener('click', onRemove);
    span.appendChild(x);
    wrap.appendChild(span);
  };

  state.seeds.artists.forEach((a, i) =>
    makeChip('Artist', a.name, () => {
      state.seeds.artists.splice(i, 1);
      renderSeeds();
    })
  );
  state.seeds.tracks.forEach((t, i) =>
    makeChip('Track', `${t.name} — ${t.artist}`, () => {
      state.seeds.tracks.splice(i, 1);
      renderSeeds();
    })
  );
  state.seeds.genres.forEach((g, i) =>
    makeChip('Genre', g, () => {
      state.seeds.genres.splice(i, 1);
      renderSeeds();
    })
  );
}

function renderSliders() {
  const wrap = $('msSliderList');
  wrap.innerHTML = '';
  FEATURE_CONFIG.forEach((f) => {
    const isOn = Boolean(state.locks[f.key]);
    const val = state.values[f.key];
    const row = document.createElement('div');
    row.className = `ms-slider-row ${isOn ? '' : 'is-off'}`;
    const fmt = (v) => (f.key === 'tempo' ? `${Math.round(v)} BPM` : `${Math.round(v * 100)}%`);

    row.innerHTML = `
      <div class="ms-slider-head">
        <label class="ms-slider-check">
          <input type="checkbox" ${isOn ? 'checked' : ''} data-lock="${f.key}">
          <span>${escHtml(f.label)}</span>
        </label>
        <span class="ms-mono" data-val="${f.key}">${fmt(val)}</span>
      </div>
      <p class="ms-slider-desc">${escHtml(f.desc)}</p>
      <input type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${val}" data-slider="${f.key}" ${isOn ? '' : 'disabled'}>
    `;

    const chk = row.querySelector(`[data-lock="${f.key}"]`);
    const rng = row.querySelector(`[data-slider="${f.key}"]`);
    const out = row.querySelector(`[data-val="${f.key}"]`);

    chk.addEventListener('change', () => {
      state.locks[f.key] = chk.checked;
      rng.disabled = !chk.checked;
      row.classList.toggle('is-off', !chk.checked);
    });
    rng.addEventListener('input', () => {
      const num = Number(rng.value);
      state.values[f.key] = num;
      out.textContent = fmt(num);
    });

    wrap.appendChild(row);
  });
}

function stopAudio() {
  if (state.audio) {
    state.audio.pause();
    state.audio = null;
  }
  state.playingId = null;
}

function togglePreview(track) {
  if (!track.previewUrl) return;
  if (state.playingId === track.id) {
    stopAudio();
    renderPlaylist();
    return;
  }
  stopAudio();
  const audio = new Audio(track.previewUrl);
  audio.volume = 0.72;
  audio.onended = () => {
    state.playingId = null;
    renderPlaylist();
  };
  audio.play().catch(() => {});
  state.audio = audio;
  state.playingId = track.id;
  renderPlaylist();
}

function swapTrackAt(idx) {
  const next = state.reserve.shift();
  if (!next) {
    showError('No more reserve tracks in this pool—click Generate 10-Song Mix to refresh.');
    return;
  }
  const removed = state.playlist[idx];
  state.pinnedIds.delete(removed.id);
  state.playlist[idx] = next;
  renderPlaylist();
}

function renderPlaylist() {
  const wrap = $('msPlaylistWrap');
  const bar = $('msExportBar');
  if (state.playlist.length === 0) {
    bar.hidden = true;
    wrap.innerHTML = `<div class="ms-empty"><p><strong>No tracks generated yet.</strong></p><p>Pick at least one seed and click <strong>Generate 10-Song Mix</strong>.</p></div>`;
    return;
  }

  bar.hidden = false;
  wrap.innerHTML = '';

  state.playlist.forEach((t, idx) => {
    const isPinned = state.pinnedIds.has(t.id);
    const isPlaying = state.playingId === t.id;
    const isExpanded = state.expandedId === t.id;

    const card = document.createElement('div');
    card.className = `ms-track ${isPinned ? 'is-pinned' : ''}`;
    card.innerHTML = `
      <div class="ms-track-main">
        <span class="ms-rank">${String(idx + 1).padStart(2, '0')}</span>
        <button type="button" class="ms-cover-btn ${isPlaying ? 'is-playing' : ''}" title="${t.previewUrl ? 'Play 30s preview' : 'No preview'}">
          ${t.albumArt ? `<img src="${escHtml(t.albumArt)}" alt="${escHtml(t.album || t.name)}">` : ''}
          ${t.previewUrl ? `<span class="ms-play-badge">${isPlaying ? '❚❚' : '▶'}</span>` : ''}
        </button>
        <div class="ms-track-meta">
          <div class="ms-track-name">${escHtml(t.name)}</div>
          <div class="ms-track-artist">${escHtml(t.artist)}</div>
        </div>
        <div class="ms-track-actions">
          <span class="ms-score">${Number(t.matchScore || 0)}%</span>
          <button type="button" class="ms-icon-btn ${isPinned ? 'active' : ''}" data-pin title="Pin track">${isPinned ? '★' : '☆'}</button>
          <button type="button" class="ms-icon-btn" data-swap title="Swap with reserve track">↻</button>
          <a class="ms-icon-btn" href="${escHtml(t.spotifySearchUrl || t.externalUrl || '#')}" target="_blank" rel="noopener" title="Open in Spotify Search">↗</a>
        </div>
      </div>
      ${isExpanded ? `
        <div class="ms-telemetry">
          <div><span>ENERGY</span>${t.features?.energy != null ? Math.round(t.features.energy * 100) + '%' : 'Est.'}</div>
          <div><span>DANCE</span>${t.features?.danceability != null ? Math.round(t.features.danceability * 100) + '%' : 'Est.'}</div>
          <div><span>VALENCE</span>${t.features?.valence != null ? Math.round(t.features.valence * 100) + '%' : 'Est.'}</div>
          <div><span>TEMPO</span>${t.features?.tempo != null ? Math.round(t.features.tempo) + ' BPM' : (t.bpm ? Math.round(t.bpm) + ' BPM' : 'Est.')}</div>
        </div>
      ` : ''}
    `;

    card.querySelector('.ms-cover-btn').addEventListener('click', () => togglePreview(t));
    card.querySelector('.ms-track-meta').addEventListener('click', () => {
      state.expandedId = isExpanded ? null : t.id;
      renderPlaylist();
    });
    card.querySelector('[data-pin]').addEventListener('click', () => {
      if (isPinned) state.pinnedIds.delete(t.id);
      else state.pinnedIds.add(t.id);
      renderPlaylist();
    });
    card.querySelector('[data-swap]').addEventListener('click', () => swapTrackAt(idx));

    wrap.appendChild(card);
  });
}

async function localItunesFallback(seeds) {
  const q = seeds.artists[0]?.name || seeds.tracks[0]?.artist || seeds.genres[0] || 'indie';
  const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=15`);
  const data = await res.json();
  const seen = new Set();
  const tracks = (data.results || [])
    .filter((r) => {
      const k = `${r.trackName}::${r.artistName}`.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 10)
    .map((r, i) => ({
      id: `it:${r.trackId}`,
      name: r.trackName,
      artist: r.artistName,
      album: r.collectionName || '',
      albumArt: r.artworkUrl100 || '',
      previewUrl: r.previewUrl || '',
      matchScore: Math.max(72, 94 - i * 2),
      spotifySearchUrl: `https://open.spotify.com/search/${encodeURIComponent(`${r.trackName} ${r.artistName}`)}`,
      features: null,
    }));
  return { tracks, reserve: [], poolSize: tracks.length, dspCoverage: 0 };
}

async function synthesize(keepPinned = false) {
  showError('');
  if (totalSeeds() === 0) {
    showError('Add at least one artist, reference song, or genre tag first.');
    return;
  }

  stopAudio();
  const btn = $('msGenerateBtn');
  btn.disabled = true;
  btn.textContent = 'Synthesizing...';
  $('msPoolMeta').textContent = 'Scoring pool...';

  const activeTargets = {};
  for (const f of FEATURE_CONFIG) {
    if (state.locks[f.key]) activeTargets[f.key] = state.values[f.key];
  }

  const pinnedTracks = keepPinned ? state.playlist.filter((t) => state.pinnedIds.has(t.id)) : [];
  const excludeIds = pinnedTracks.map((t) => t.id);

  try {
    let data;
    const res = await fetch('/api/mender-synth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seeds: state.seeds,
        targets: activeTargets,
        popularity: state.popularity / 100,
        excludeIds,
      }),
    });

    if (res.ok) {
      data = await res.json();
    } else {
      data = await localItunesFallback(state.seeds);
    }

    if (data.error && (!data.tracks || data.tracks.length === 0)) {
      showError(data.error);
    }

    const fresh = (data.tracks || []).filter((t) => !excludeIds.includes(t.id));
    state.playlist = [...pinnedTracks, ...fresh].slice(0, 10);
    state.reserve = data.reserve || [];
    $('msPoolMeta').textContent = `Scored ${data.poolSize || state.playlist.length} · ${data.dspCoverage || 0} DSP`;
    renderPlaylist();
  } catch {
    const fallback = await localItunesFallback(state.seeds);
    state.playlist = fallback.tracks;
    state.reserve = [];
    $('msPoolMeta').textContent = 'Local Preview Mode';
    renderPlaylist();
  } finally {
    btn.disabled = false;
    btn.textContent = 'Generate 10-Song Mix';
  }
}

function wireAutocomplete(inputId, dropdownId, type, onSelect) {
  const input = $(inputId);
  const drop = $(dropdownId);
  let timer = null;

  input.addEventListener('input', () => {
    const q = input.value.trim();
    clearTimeout(timer);
    if (q.length < 2) {
      drop.hidden = true;
      return;
    }
    timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/mender-synth?mode=search&type=${type}&q=${encodeURIComponent(q)}`);
        const data = res.ok ? await res.json() : { items: [] };
        const items = data.items || [];
        if (items.length === 0) {
          drop.hidden = true;
          return;
        }
        drop.innerHTML = '';
        items.forEach((item) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ms-drop-item';
          btn.innerHTML = `${item.image ? `<img src="${escHtml(item.image)}" alt="">` : ''}<span><strong>${escHtml(item.name)}</strong>${item.artist ? ` — ${escHtml(item.artist)}` : ''}</span>`;
          btn.addEventListener('click', () => {
            if (totalSeeds() >= 5) {
              showError('Maximum 5 seeds allowed. Remove one to add another.');
            } else {
              onSelect(item);
              showError('');
            }
            input.value = '';
            drop.hidden = true;
          });
          drop.appendChild(btn);
        });
        drop.hidden = false;
      } catch {
        drop.hidden = true;
      }
    }, 220);
  });

  document.addEventListener('click', (e) => {
    if (!drop.contains(e.target) && e.target !== input) drop.hidden = true;
  });
}

function init() {
  renderPresets();
  renderSeeds();
  renderSliders();

  $('msPopSlider').addEventListener('input', (e) => {
    state.popularity = Number(e.target.value);
    $('msPopLabel').textContent = popText(state.popularity);
  });

  $('msThemeBtn').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'night' ? 'day' : 'night';
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.style.colorScheme = next === 'night' ? 'dark' : 'light';
    localStorage.setItem('pairing_v3_theme_pref_v1', next);
  });

  $('msGenerateBtn').addEventListener('click', () => synthesize(false));
  $('msRegenBtn').addEventListener('click', () => synthesize(true));

  $('msResetSlidersBtn').addEventListener('click', () => {
    state.locks = Object.fromEntries(FEATURE_CONFIG.map((f) => [f.key, f.on]));
    state.values = Object.fromEntries(FEATURE_CONFIG.map((f) => [f.key, f.def]));
    renderSliders();
  });

  wireAutocomplete('msArtistInput', 'msArtistDropdown', 'artist', (a) => {
    if (!state.seeds.artists.some((x) => x.name.toLowerCase() === a.name.toLowerCase())) {
      state.seeds.artists.push(a);
      renderSeeds();
    }
  });

  wireAutocomplete('msTrackInput', 'msTrackDropdown', 'track', (t) => {
    if (!state.seeds.tracks.some((x) => x.id === t.id)) {
      state.seeds.tracks.push(t);
      renderSeeds();
    }
  });

  wireAutocomplete('msGenreInput', 'msGenreDropdown', 'genre', (g) => {
    if (!state.seeds.genres.includes(g.name)) {
      state.seeds.genres.push(g.name);
      renderSeeds();
    }
  });

  $('msAddGenreBtn').addEventListener('click', () => {
    const val = $('msGenreInput').value.trim().toLowerCase();
    if (!val || totalSeeds() >= 5) return;
    if (!state.seeds.genres.includes(val)) {
      state.seeds.genres.push(val);
      renderSeeds();
    }
    $('msGenreInput').value = '';
    $('msGenreDropdown').hidden = true;
  });

  $('msCopyMdBtn').addEventListener('click', async () => {
    const md = [
      `# Mender 10-Track Mix (${new Date().toLocaleDateString()})`,
      ...state.playlist.map((t, i) => `${i + 1}. **${t.name}** — ${t.artist} (${t.matchScore}% match)`),
    ].join('\n');
    await navigator.clipboard.writeText(md);
    $('msCopyMdBtn').textContent = 'Copied!';
    setTimeout(() => {
      $('msCopyMdBtn').textContent = 'Copy Tracklist';
    }, 1400);
  });

  $('msDownloadCsvBtn').addEventListener('click', () => {
    const rows = [
      ['Rank', 'Track', 'Artist', 'Album', 'Match%', 'SpotifySearchURL'],
      ...state.playlist.map((t, i) => [
        i + 1,
        `"${String(t.name).replace(/"/g, '""')}"`,
        `"${String(t.artist).replace(/"/g, '""')}"`,
        `"${String(t.album || '').replace(/"/g, '""')}"`,
        t.matchScore,
        t.spotifySearchUrl || '',
      ]),
    ]
      .map((r) => r.join(','))
      .join('\n');
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mender-10-track-mix.csv';
    a.click();
  });
}

document.addEventListener('DOMContentLoaded', init);
