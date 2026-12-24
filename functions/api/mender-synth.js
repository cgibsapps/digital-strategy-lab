/**
 * Cloudflare Pages Edge Function — Mender DSP 10-Track Playlist Synthesizer
 * Module 06 of Audio & Culture Curation Studio (cgibsonlab.com/curation-studio)
 *
 * Keyless $0/mo pipeline:
 *   GET  /api/mender-synth?mode=search&type=artist|track|genre&q=...
 *   POST /api/mender-synth   -> Multi-seed pool (Deezer Related + Top + Genre + ReccoBeats Steered)
 *                               -> Batched ReccoBeats ISRC Audio Features (18-ISRC chunks)
 *                               -> Mender Weighted Euclidean RMSE + Popularity Spectrum Ranker
 */

import {
  jsonResponse,
  safeFetchJson,
  isMusicSpam,
  getDeezerArtistTopTrack,
  getDeezerRelatedMusic,
  fetchBatchReccoBeatsByIsrcMap,
  getReccoBeatsSteeredMusic,
} from './_pairingCatalogs.js';

const CURATED_GENRES = [
  'country', 'alt-country', 'americana', 'folk', 'bluegrass', 'indie folk',
  'pop', 'indie pop', 'synth-pop', 'dream pop', 'rock', 'indie rock',
  'post-punk', 'shoegaze', 'psychedelic rock', 'classic rock', 'alternative',
  'hip-hop', 'boom bap', 'r&b', 'neo-soul', 'soul', 'funk', 'disco',
  'jazz', 'nu-jazz', 'bossa nova', 'blues', 'electronic', 'house',
  'deep house', 'techno', 'ambient', 'downtempo', 'lo-fi', 'synthwave',
  'afrobeats', 'latin', 'reggaeton', 'metal', 'punk', 'classical', 'soundtrack',
];

const FEATURE_WEIGHTS = {
  energy: 1.35,
  valence: 1.25,
  tempo: 1.2,
  acousticness: 1.15,
  danceability: 1.1,
  instrumentalness: 1.0,
  speechiness: 0.9,
  liveness: 0.85,
};

function normalizeTempo(bpm) {
  return Math.min(1, Math.max(0, (Number(bpm || 110) - 55) / 155));
}

function normKey(title, artist) {
  return `${String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '')}::${String(artist || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')}`;
}

async function fetchDeezerTrackFull(trackId) {
  if (!trackId) return null;
  const t = await safeFetchJson(`https://api.deezer.com/track/${encodeURIComponent(trackId)}`, 3600);
  if (!t || t.error || !t.id) return null;
  return {
    id: `dz:${t.id}`,
    deezerId: t.id,
    isrc: t.isrc || '',
    name: t.title_short || t.title || '',
    artist: t.artist?.name || '',
    artistId: t.artist?.id || null,
    album: t.album?.title || '',
    albumArt: t.album?.cover_medium || t.album?.cover_big || '',
    previewUrl: t.preview || '',
    rank: Number(t.rank || 0),
    bpm: Number(t.bpm || 0) || null,
    durationSec: Number(t.duration || 0) || null,
    externalUrl: t.link || `https://www.deezer.com/track/${t.id}`,
  };
}

async function searchDeezerTracksRaw(query, limit = 16) {
  const data = await safeFetchJson(
    `https://api.deezer.com/search/track?q=${encodeURIComponent(query)}&limit=${limit}`,
    4200
  );
  return (data?.data || []).filter(
    (t) => t?.id && t?.title && !isMusicSpam({ title: t.title, creator: t.artist?.name || '' })
  );
}

async function searchSeeds(type, q) {
  if (type === 'genre') {
    const ql = q.toLowerCase();
    const matches = CURATED_GENRES.filter((g) => g.includes(ql)).slice(0, 6);
    if (!matches.includes(ql) && ql.length >= 2) matches.unshift(ql);
    return matches.slice(0, 6).map((name) => ({ id: `genre:${name}`, name, type: 'genre' }));
  }

  if (type === 'artist') {
    const data = await safeFetchJson(
      `https://api.deezer.com/search/artist?q=${encodeURIComponent(q)}&limit=6`,
      4200
    );
    return (data?.data || []).slice(0, 6).map((a) => ({
      id: String(a.id),
      deezerArtistId: a.id,
      name: a.name,
      image: a.picture_medium || a.picture_small || '',
      fans: Number(a.nb_fan || 0),
      type: 'artist',
    }));
  }

  const tracks = await searchDeezerTracksRaw(q, 6);
  return tracks.slice(0, 6).map((t) => ({
    id: String(t.id),
    deezerTrackId: t.id,
    name: t.title_short || t.title,
    artist: t.artist?.name || '',
    artistId: t.artist?.id || null,
    image: t.album?.cover_small || t.album?.cover_medium || '',
    previewUrl: t.preview || '',
    type: 'track',
  }));
}

async function fetchReccoMapChunked(isrcs) {
  const unique = [...new Set(isrcs.filter((x) => typeof x === 'string' && x.length >= 10))];
  const merged = new Map();
  const chunks = [];
  for (let i = 0; i < unique.length; i += 18) {
    chunks.push(unique.slice(i, i + 18));
  }
  const maps = await Promise.all(chunks.map((c) => fetchBatchReccoBeatsByIsrcMap(c)));
  for (const m of maps) {
    if (!m) continue;
    for (const [k, v] of m.entries()) {
      merged.set(k, v);
    }
  }
  return merged;
}

function scoreCandidates(candidates, targets, popularityTarget, excludeSet) {
  const filtered = candidates.filter((c) => !excludeSet.has(c.id));
  if (filtered.length === 0) return { primary: [], reserve: [], totalScored: 0 };

  const sortedByRank = [...filtered].sort((a, b) => (a.rank || 0) - (b.rank || 0));
  const rankIdx = new Map(sortedByRank.map((c, idx) => [c.id, idx]));
  const denom = Math.max(1, filtered.length - 1);

  const activeTargets = Object.entries(targets || {}).filter(
    ([, val]) => val !== undefined && val !== null && Number.isFinite(Number(val))
  );

  const scored = filtered.map((track) => {
    const popPct = (rankIdx.get(track.id) ?? 0) / denom;
    let sqErr = 0;
    let totalW = 0;
    const hasDsp = Boolean(track.features);

    if (hasDsp) {
      for (const [key, rawTarget] of activeTargets) {
        const rawActual = track.features[key];
        if (rawActual === undefined || rawActual === null) continue;
        const w = FEATURE_WEIGHTS[key] || 1;
        const actual = key === 'tempo' ? normalizeTempo(rawActual) : Number(rawActual);
        const target = key === 'tempo' ? normalizeTempo(rawTarget) : Number(rawTarget);
        sqErr += w * Math.pow(actual - target, 2);
        totalW += w;
      }
    } else {
      for (const [key, rawTarget] of activeTargets) {
        const w = (FEATURE_WEIGHTS[key] || 1) * 0.6;
        const target = key === 'tempo' ? normalizeTempo(rawTarget) : Number(rawTarget);
        const actual = key === 'tempo' && track.bpm ? normalizeTempo(track.bpm) : 0.5;
        sqErr += w * Math.pow(actual - target, 2);
        totalW += w;
      }
      sqErr += 0.06;
    }

    const popDiff = popPct - Number(popularityTarget ?? 0.5);
    sqErr += 1.6 * Math.pow(popDiff, 2);
    totalW += 1.6;

    const rmse = totalW > 0 ? Math.sqrt(sqErr / totalW) : 0.25;
    const matchScore = Math.max(18, Math.min(99, Math.round((1 - rmse) * 100)));

    return {
      ...track,
      popularityPercentile: Math.round(popPct * 100),
      featuresEstimated: !hasDsp,
      matchScore,
      spotifySearchUrl: `https://open.spotify.com/search/${encodeURIComponent(
        `${track.name} ${track.artist}`
      )}`,
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);

  const primary = [];
  const reserve = [];
  const artistCounts = new Map();

  for (const item of scored) {
    const aKey = String(item.artist || '').toLowerCase();
    const cnt = artistCounts.get(aKey) || 0;
    if (primary.length < 10 && cnt < 2) {
      primary.push(item);
      artistCounts.set(aKey, cnt + 1);
    } else if (reserve.length < 15) {
      reserve.push(item);
    }
  }

  return { primary, reserve, totalScored: scored.length };
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  if (url.searchParams.get('health') === '1') {
    return jsonResponse({
      ok: true,
      service: 'mender-studio',
      version: '1.0',
      mode: 'keyless-deezer-reccobeats',
    });
  }

  const mode = url.searchParams.get('mode') || 'search';
  const type = url.searchParams.get('type') || 'artist';
  const q = (url.searchParams.get('q') || '').trim();

  if (mode !== 'search' || q.length < 2) {
    return jsonResponse({ items: [] });
  }

  try {
    const items = await searchSeeds(type, q);
    return jsonResponse({ items });
  } catch (err) {
    return jsonResponse({ items: [], error: err?.message || 'Search failed' }, 500);
  }
}

export async function onRequestPost({ request }) {
  try {
    const body = await request.json();
    const seeds = body?.seeds || {};
    const targets = body?.targets || {};
    const popularity = Number.isFinite(Number(body?.popularity)) ? Number(body.popularity) : 0.5;
    const excludeSet = new Set(Array.isArray(body?.excludeIds) ? body.excludeIds : []);

    const artists = Array.isArray(seeds.artists) ? seeds.artists.slice(0, 5) : [];
    const tracks = Array.isArray(seeds.tracks) ? seeds.tracks.slice(0, 5) : [];
    const genres = Array.isArray(seeds.genres) ? seeds.genres.slice(0, 5) : [];

    if (artists.length === 0 && tracks.length === 0 && genres.length === 0) {
      return jsonResponse({ error: 'Add at least one artist, reference song, or genre tag.' }, 400);
    }

    const poolMap = new Map();
    const pushRaw = (t) => {
      if (!t || !t.name || !t.artist || isMusicSpam({ title: t.name, creator: t.artist })) return;
      const k = normKey(t.name, t.artist);
      if (!poolMap.has(k)) poolMap.set(k, t);
    };

    const jobs = [];

    for (const a of artists) {
      const aName = typeof a === 'string' ? a : a.name;
      const aKey = typeof a === 'object' && a.deezerArtistId ? a.deezerArtistId : aName;
      jobs.push(
        (async () => {
          const [related, ownHits] = await Promise.all([
            getDeezerRelatedMusic(aKey, 12, []),
            searchDeezerTracksRaw(`artist:"${aName}"`, 8),
          ]);
          for (const r of related || []) {
            pushRaw({
              id: `dz:${r.deezerTrackId || normKey(r.title, r.creator)}`,
              deezerId: r.deezerTrackId || null,
              isrc: r.isrc || '',
              name: r.title,
              artist: r.creator,
              album: r.album || '',
              albumArt: r.imageUrl || '',
              previewUrl: r.previewUrl || '',
              rank: Number(r.deezerRank || 350000),
              externalUrl: r.externalUrl || '',
            });
          }
          for (const t of ownHits) {
            pushRaw({
              id: `dz:${t.id}`,
              deezerId: t.id,
              isrc: '',
              name: t.title_short || t.title,
              artist: t.artist?.name || aName,
              album: t.album?.title || '',
              albumArt: t.album?.cover_medium || '',
              previewUrl: t.preview || '',
              rank: Number(t.rank || 400000),
              externalUrl: t.link || `https://www.deezer.com/track/${t.id}`,
            });
          }
        })()
      );
    }

    for (const tr of tracks) {
      jobs.push(
        (async () => {
          const [rel, top] = await Promise.all([
            getDeezerRelatedMusic(tr.artistId || tr.artist, 10, []),
            tr.deezerTrackId ? fetchDeezerTrackFull(tr.deezerTrackId) : getDeezerArtistTopTrack(tr.artist),
          ]);
          if (top) {
            pushRaw({
              id: top.id || `dz:${top.deezerTrackId || normKey(top.title || top.name, top.creator || top.artist)}`,
              deezerId: top.deezerId || top.deezerTrackId || null,
              isrc: top.isrc || '',
              name: top.name || top.title || tr.name,
              artist: top.artist || top.creator || tr.artist,
              album: top.album || '',
              albumArt: top.albumArt || top.imageUrl || '',
              previewUrl: top.previewUrl || '',
              rank: Number(top.rank || top.deezerRank || 380000),
              bpm: top.bpm || null,
              externalUrl: top.externalUrl || '',
            });
          }
          for (const r of rel || []) {
            pushRaw({
              id: `dz:${r.deezerTrackId || normKey(r.title, r.creator)}`,
              deezerId: r.deezerTrackId || null,
              isrc: r.isrc || '',
              name: r.title,
              artist: r.creator,
              album: r.album || '',
              albumArt: r.imageUrl || '',
              previewUrl: r.previewUrl || '',
              rank: Number(r.deezerRank || 350000),
              externalUrl: r.externalUrl || '',
            });
          }
        })()
      );
    }

    for (const g of genres) {
      jobs.push(
        (async () => {
          const hits = await searchDeezerTracksRaw(g, 18);
          for (const t of hits) {
            pushRaw({
              id: `dz:${t.id}`,
              deezerId: t.id,
              isrc: '',
              name: t.title_short || t.title,
              artist: t.artist?.name || '',
              album: t.album?.title || '',
              albumArt: t.album?.cover_medium || '',
              previewUrl: t.preview || '',
              rank: Number(t.rank || 300000),
              externalUrl: t.link || `https://www.deezer.com/track/${t.id}`,
            });
          }
        })()
      );
    }

    await Promise.allSettled(jobs);

    const rawList = Array.from(poolMap.values()).slice(0, 36);
    const hydrated = [];
    for (let i = 0; i < rawList.length; i += 12) {
      const slice = rawList.slice(i, i + 12);
      const batch = await Promise.all(
        slice.map(async (item) => {
          if (item.isrc || !item.deezerId) return item;
          const full = await fetchDeezerTrackFull(item.deezerId);
          return full ? { ...item, ...full } : item;
        })
      );
      hydrated.push(...batch);
    }

    const isrcs = hydrated.map((t) => t.isrc).filter(Boolean);
    const dspMap = isrcs.length > 0 ? await fetchReccoMapChunked(isrcs) : new Map();

    let firstReccoId = null;
    for (const t of hydrated) {
      const feat = t.isrc ? dspMap.get(t.isrc) : null;
      if (feat) {
        t.features = feat;
        if (!firstReccoId && feat.reccoId) firstReccoId = feat.reccoId;
      }
    }

    if (firstReccoId && hydrated.length < 30) {
      try {
        const steered = await getReccoBeatsSteeredMusic(
          firstReccoId,
          {
            luminosity: Math.round((targets.valence ?? 0.55) * 100),
            warmth: Math.round((targets.valence ?? 0.55) * 100),
            tempo: Math.round(normalizeTempo(targets.tempo ?? 118) * 100),
            friction: Math.round((targets.energy ?? 0.65) * 100),
            density: Math.round((targets.energy ?? 0.65) * 100),
            texture: Math.round((1 - (targets.acousticness ?? 0.25)) * 100),
          },
          6,
          hydrated.map((x) => x.name)
        );

        const steeredFull = await Promise.all(
          (steered || []).map(async (s) => {
            if (s.deezerTrackId) {
              const full = await fetchDeezerTrackFull(s.deezerTrackId);
              if (full) return full;
            }
            return {
              id: `dz:${s.deezerTrackId || normKey(s.title, s.creator)}`,
              deezerId: s.deezerTrackId || null,
              isrc: s.isrc || '',
              name: s.title,
              artist: s.creator,
              album: s.album || '',
              albumArt: s.imageUrl || '',
              previewUrl: s.previewUrl || '',
              rank: Number(s.deezerRank || 320000),
              externalUrl: s.externalUrl || '',
            };
          })
        );

        const extraIsrcs = steeredFull.map((t) => t.isrc).filter(Boolean);
        const extraMap = extraIsrcs.length > 0 ? await fetchReccoMapChunked(extraIsrcs) : new Map();
        const existingKeys = new Set(hydrated.map((h) => normKey(h.name, h.artist)));

        for (const sf of steeredFull) {
          const k = normKey(sf.name, sf.artist);
          if (!existingKeys.has(k)) {
            if (sf.isrc && extraMap.has(sf.isrc)) sf.features = extraMap.get(sf.isrc);
            hydrated.push(sf);
            existingKeys.add(k);
          }
        }
      } catch {
        // Keep primary Deezer+ReccoBeats pool gracefully
      }
    }

    const ranked = scoreCandidates(hydrated, targets, popularity, excludeSet);
    return jsonResponse({
      tracks: ranked.primary,
      reserve: ranked.reserve,
      poolSize: ranked.totalScored,
      dspCoverage: hydrated.filter((t) => Boolean(t.features)).length,
    });
  } catch (err) {
    return jsonResponse({ error: err?.message || 'Synthesis failed', tracks: [] }, 500);
  }
}
