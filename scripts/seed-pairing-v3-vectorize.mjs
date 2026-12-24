#!/usr/bin/env node
/**
 * The Pairing Engine v3 — Cloudflare Vectorize Catalog Seeder (768-dim BGE)
 *
 * Fetches real, verified Books (Open Library), Films/TV (TMDB), and Music (Deezer/iTunes),
 * builds standardized "Taste Documents", generates 768-dim embeddings via Cloudflare Workers AI
 * (@cf/baai/bge-base-en-v1.5), and writes NDJSON ready for `wrangler vectorize upsert`.
 *
 * Free-Tier Friendly:
 *   - Cloudflare Vectorize Free tier stores up to 5,000,000 dimensions (~6,500 items @ 768-dim).
 *   - Default run targets ~1,500 items (500 books, 500 films, 500 music) -> ~1.15M dims.
 *   - Pass `--target=4500` to scale up to 4,500 works (~3.45M dims, still well inside free tier!).
 *
 * Prerequisites:
 *   1. Create the Vectorize index once:
 *        npx wrangler vectorize create pairing-v3-index --dimensions=768 --metric=cosine
 *   2. Set environment variables in your shell:
 *        export CF_ACCOUNT_ID="your_cloudflare_account_id"
 *        export CF_API_TOKEN="your_cloudflare_api_token_with_workers_ai_read"
 *        export TMDB_API_KEY="your_free_tmdb_v3_key"   # optional; skips TMDB pages if omitted
 *   3. Run:
 *        node scripts/seed-pairing-v3-vectorize.mjs --target=1500
 *   4. Upsert the generated NDJSON into Cloudflare Vectorize:
 *        npx wrangler vectorize upsert pairing-v3-index --file=scripts/pairing-v3-vectors.ndjson
 */

import fs from 'node:fs';
import path from 'node:path';

const CF_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || process.env.CF_ACCOUNT_ID || '';
const CF_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN || process.env.CF_API_TOKEN || '';
const TMDB_API_KEY = process.env.TMDB_API_KEY || '';

const targetArg = process.argv.find(a => a.startsWith('--target='));
const TARGET_TOTAL = Math.min(6000, Math.max(150, Number(targetArg?.split('=')[1]) || 1500));
const PER_MEDIUM = Math.floor(TARGET_TOTAL / 3);
const OUT_FILE = path.resolve('scripts/pairing-v3-vectors.ndjson');
const USER_AGENT = 'PairingEngineV3Seeder/1.0 (https://cgibsonlab.com)';

const BOOK_SUBJECTS = [
    'literary_fiction', 'science_fiction', 'mystery', 'historical_fiction',
    'fantasy', 'biography', 'poetry', 'thriller', 'horror', 'romance',
    'philosophy', 'architecture', 'music', 'essays', 'magical_realism',
    'cyberpunk', 'noir', 'coming_of_age', 'nature', 'satire'
];

const MUSIC_GENRE_QUERIES = [
    'indie rock', 'neo soul', 'modal jazz', 'hip hop classic', 'dream pop shoegaze',
    'americana folk', 'synthwave electronic', 'classic soul funk', 'post punk',
    'bossa nova', 'ambient piano', 'alt country', 'afrobeat', 'chamber folk',
    'trip hop', 'french house', 'acoustic ballad', 'slow r&b', 'sad indie', 'quiet storm'
];

async function fetchJson(url, options = {}) {
    try {
        const res = await fetch(url, {
            ...options,
            headers: { 'User-Agent': USER_AGENT, Accept: 'application/json', ...(options.headers || {}) }
        });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

function popularityTierFromScore(norm0to100) {
    if (norm0to100 >= 72) return 'mainstream';
    if (norm0to100 >= 38) return 'balanced';
    return 'deep-cut';
}

function buildTasteDoc(item) {
    return [
        `${item.medium.toUpperCase()}: ${item.title} by ${item.creator}${item.year ? ` (${item.year})` : ''}.`,
        item.movement ? `Style/Genre: ${item.movement}.` : '',
        item.tags?.length ? `Themes & Moods: ${item.tags.slice(0, 10).join(', ')}.` : '',
        item.essence || ''
    ].filter(Boolean).join(' ').slice(0, 520);
}

async function harvestBooks(targetCount) {
    const map = new Map();
    const perSubject = Math.ceil(targetCount / BOOK_SUBJECTS.length) + 8;

    for (const subj of BOOK_SUBJECTS) {
        if (map.size >= targetCount) break;
        const url = `https://openlibrary.org/subjects/${subj}.json?limit=${Math.min(50, perSubject)}`;
        const data = await fetchJson(url);
        for (const w of (data?.works || [])) {
            if (map.size >= targetCount) break;
            const author = w.authors?.[0]?.name || '';
            if (!w.title || !author || !w.cover_id) continue;
            const slug = String(w.key || w.title).replace(/[^a-z0-9]/gi, '-').toLowerCase().slice(0, 48);
            const id = `v3-book-${slug}`;
            if (map.has(id)) continue;

            const editions = Number(w.edition_count || 5);
            const popScore = Math.min(98, Math.max(12, Math.round(Math.log10(editions + 1) * 34)));
            const subjects = (w.subject || [subj.replace(/_/g, ' ')]).map(s => String(s).replace(/\([^)]*\)/g, '').trim().toLowerCase()).filter(s => s.length >= 3 && !/^(fiction|novels|literature|general|english|american|british)$/.test(s)).slice(0, 8);

            map.set(id, {
                id,
                medium: 'book',
                title: w.title,
                creator: author,
                year: w.first_publish_year || null,
                movement: subj.replace(/_/g, ' '),
                tags: subjects,
                essence: `Book by ${author} exploring ${subjects.slice(0, 4).join(', ')}.`,
                imageUrl: `https://covers.openlibrary.org/b/id/${w.cover_id}-L.jpg`,
                externalUrl: w.key ? `https://openlibrary.org${w.key}` : '',
                popularity: popScore,
                popularityTier: popularityTierFromScore(popScore)
            });
        }
        await new Promise(r => setTimeout(r, 150));
    }
    return Array.from(map.values());
}

async function harvestFilms(targetCount) {
    const map = new Map();
    if (!TMDB_API_KEY) {
        console.warn('[warn] TMDB_API_KEY not set — skipping TMDB film harvest (set TMDB_API_KEY to seed films).');
        return [];
    }

    const genreRes = await fetchJson(`https://api.themoviedb.org/3/genre/movie/list?api_key=${encodeURIComponent(TMDB_API_KEY)}&language=en-US`);
    const genreMap = new Map((genreRes?.genres || []).map(g => [g.id, g.name.toLowerCase()]));

    const pagesNeeded = Math.ceil(targetCount / 18) + 2;
    const endpoints = ['movie/top_rated', 'discover/movie?sort_by=vote_count.desc&vote_count.gte=400'];

    for (const ep of endpoints) {
        for (let page = 1; page <= pagesNeeded && map.size < targetCount; page++) {
            const sep = ep.includes('?') ? '&' : '?';
            const todayIso = new Date().toISOString().slice(0, 10);
            const url = `https://api.themoviedb.org/3/${ep}${sep}api_key=${encodeURIComponent(TMDB_API_KEY)}&language=en-US&release_date.lte=${todayIso}&page=${page}`;
            const data = await fetchJson(url);
            for (const m of (data?.results || [])) {
                if (map.size >= targetCount) break;
                if (!m.title || !m.poster_path || !m.overview || Number(m.vote_count || 0) < 400) continue;
                if (m.release_date && m.release_date > todayIso) continue;
                const id = `v3-film-tmdb-${m.id}`;
                if (map.has(id)) continue;

                const votes = Number(m.vote_count || 50);
                const popScore = Math.min(98, Math.max(15, Math.round(Math.log10(votes + 10) * 24)));
                const genres = (m.genre_ids || []).map(gid => genreMap.get(gid)).filter(Boolean);
                const year = m.release_date ? Number(m.release_date.slice(0, 4)) : null;

                map.set(id, {
                    id,
                    tmdbId: m.id,
                    medium: 'film',
                    title: m.title,
                    creator: year ? `Feature Film (${year})` : 'Feature Film',
                    year,
                    movement: genres.slice(0, 2).join(' / ') || 'Cinema',
                    tags: [...genres, 'cinema'],
                    essence: String(m.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 240),
                    imageUrl: `https://image.tmdb.org/t/p/w500${m.poster_path}`,
                    externalUrl: `https://www.themoviedb.org/movie/${m.id}`,
                    popularity: popScore,
                    popularityTier: popularityTierFromScore(popScore)
                });
            }
            await new Promise(r => setTimeout(r, 120));
        }
    }
    return Array.from(map.values());
}

async function harvestMusic(targetCount) {
    const map = new Map();
    const perQuery = Math.ceil(targetCount / MUSIC_GENRE_QUERIES.length) + 6;

    for (const q of MUSIC_GENRE_QUERIES) {
        if (map.size >= targetCount) break;
        const url = `https://api.deezer.com/search/track?q=${encodeURIComponent(q)}&limit=${Math.min(40, perQuery)}`;
        const data = await fetchJson(url);
        for (const t of (data?.data || [])) {
            if (map.size >= targetCount) break;
            if (!t.title || !t.artist?.name || !t.album?.cover_medium) continue;
            if (/(retrowave music|synthwave:|chill, futuristic|lofi beats|study beats|sleep music|relaxing music|audiopanda|karaoke|tribute to|sped up|slowed|8-bit|nightcore|royalty free)/i.test(`${t.title} ${t.artist.name} ${t.album?.title || ''}`)) continue;
            const id = `v3-music-dz-${t.id}`;
            if (map.has(id)) continue;

            const rank = Number(t.rank || 100000);
            const popScore = Math.min(98, Math.max(14, Math.round(Math.log10(rank + 10) * 15)));
            map.set(id, {
                id,
                deezerTrackId: t.id,
                deezerArtistId: t.artist?.id || null,
                medium: 'music',
                title: t.title_short || t.title,
                creator: t.artist.name,
                year: null,
                movement: q,
                tags: [...q.split(' '), t.artist.name.toLowerCase()],
                essence: `${q} track by ${t.artist.name} from ${t.album?.title || 'Single'}.`,
                imageUrl: t.album.cover_big || t.album.cover_medium,
                previewUrl: t.preview || '',
                externalUrl: t.link || '',
                popularity: popScore,
                popularityTier: popularityTierFromScore(popScore)
            });
        }
        await new Promise(r => setTimeout(r, 140));
    }
    const list = Array.from(map.values());
    console.log(`Enriching ${list.length} music tracks with Deezer ISRC/BPM + ReccoBeats DSP features...`);
    for (let i = 0; i < list.length; i += 16) {
        const batch = list.slice(i, i + 16);
        const fulls = await Promise.all(batch.map(item => fetchJson(`https://api.deezer.com/track/${item.deezerTrackId}`)));
        const isrcs = [];
        const idByIsrc = new Map();
        fulls.forEach((tr, idx) => {
            if (!tr) return;
            if (Number(tr.bpm || 0) >= 45) batch[idx].bpm = Math.round(Number(tr.bpm));
            if (tr.isrc) { isrcs.push(tr.isrc); idByIsrc.set(tr.isrc, batch[idx]); }
        });
        if (isrcs.length) {
            const rbTr = await fetchJson(`https://api.reccobeats.com/v1/track?ids=${encodeURIComponent(isrcs.join(','))}`);
            const trArr = Array.isArray(rbTr?.content) ? rbTr.content : (Array.isArray(rbTr) ? rbTr : []);
            const rbIdToItem = new Map();
            const rbIds = [];
            for (const r of trArr) {
                if (r?.id && r?.isrc && idByIsrc.has(r.isrc)) {
                    rbIdToItem.set(r.id, idByIsrc.get(r.isrc));
                    rbIds.push(r.id);
                }
            }
            if (rbIds.length) {
                const afRes = await fetchJson(`https://api.reccobeats.com/v1/audio-features?ids=${encodeURIComponent(rbIds.join(','))}`);
                const afArr = Array.isArray(afRes?.content) ? afRes.content : (Array.isArray(afRes) ? afRes : []);
                for (const af of afArr) {
                    const target = rbIdToItem.get(af?.id);
                    if (!target) continue;
                    if (Number.isFinite(Number(af.energy))) target.energy = Number(Number(af.energy).toFixed(3));
                    if (Number.isFinite(Number(af.valence))) target.valence = Number(Number(af.valence).toFixed(3));
                    if (Number.isFinite(Number(af.acousticness))) target.acousticness = Number(Number(af.acousticness).toFixed(3));
                    if (Number.isFinite(Number(af.tempo)) && af.tempo >= 45) target.bpm = Math.round(Number(af.tempo));
                    const paceWord = target.energy <= 0.42 ? 'slow, hushed, low-energy' : (target.energy >= 0.72 ? 'high-energy, upbeat, driving' : 'mid-tempo');
                    const moodWord = target.valence <= 0.35 ? 'melancholic, nocturnal, introspective' : (target.valence >= 0.68 ? 'warm, sunlit, joyful' : 'bittersweet');
                    const texWord = target.acousticness >= 0.55 ? 'organic acoustic' : 'produced electronic/studio';
                    target.essence = `${paceWord}, ${moodWord}, ${texWord} ${target.movement} track by ${target.creator} (${target.bpm || 100} BPM).`;
                }
            }
        }
        await new Promise(r => setTimeout(r, 120));
    }
    return list;
}

async function embedBatch(texts) {
    const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/baai/bge-base-en-v1.5`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${CF_API_TOKEN}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: texts })
    });
    if (!res.ok) {
        const errTxt = await res.text();
        throw new Error(`Workers AI embed failed (${res.status}): ${errTxt.slice(0, 180)}`);
    }
    const json = await res.json();
    return json?.result?.data || [];
}

async function main() {
    if (!CF_ACCOUNT_ID || !CF_API_TOKEN) {
        console.error('Missing CF_ACCOUNT_ID or CF_API_TOKEN in environment.');
        console.error('Example:\n  export CF_ACCOUNT_ID="..."\n  export CF_API_TOKEN="..."\n  node scripts/seed-pairing-v3-vectorize.mjs --target=1500');
        process.exit(1);
    }

    console.log(`Harvesting ~${TARGET_TOTAL} verified items (${PER_MEDIUM} per medium)...`);
    const [books, films, music] = await Promise.all([
        harvestBooks(PER_MEDIUM),
        harvestFilms(PER_MEDIUM),
        harvestMusic(PER_MEDIUM)
    ]);

    const catalog = [...books, ...films, ...music];
    console.log(`Harvested ${catalog.length} items: ${books.length} books, ${films.length} films, ${music.length} tracks.`);

    const outStream = fs.createWriteStream(OUT_FILE, { encoding: 'utf-8' });
    const BATCH_SIZE = 32;
    let written = 0;

    for (let i = 0; i < catalog.length; i += BATCH_SIZE) {
        const slice = catalog.slice(i, i + BATCH_SIZE);
        const docs = slice.map(buildTasteDoc);
        const vectors = await embedBatch(docs);

        for (let j = 0; j < slice.length; j++) {
            const item = slice[j];
            const vec = vectors[j];
            if (!Array.isArray(vec) || vec.length !== 768) continue;

            // Vectorize metadata is kept compact (<10KB limit per vector)
            const record = {
                id: item.id,
                values: vec,
                metadata: {
                    medium: item.medium,
                    title: item.title.slice(0, 120),
                    creator: item.creator.slice(0, 80),
                    year: item.year || 0,
                    movement: (item.movement || '').slice(0, 64),
                    tags: (item.tags || []).slice(0, 6).join(', '),
                    essence: (item.essence || '').slice(0, 220),
                    imageUrl: item.imageUrl || '',
                    previewUrl: item.previewUrl || '',
                    externalUrl: item.externalUrl || '',
                    popularity: item.popularity || 50,
                    popularityTier: item.popularityTier || 'balanced',
                    tmdbId: item.tmdbId || 0,
                    deezerArtistId: item.deezerArtistId || 0,
                    bpm: item.bpm || 0,
                    energy: item.energy ?? -1,
                    valence: item.valence ?? -1,
                    acousticness: item.acousticness ?? -1
                }
            };
            outStream.write(JSON.stringify(record) + '\n');
            written++;
        }
        process.stdout.write(`\rEmbedded & wrote ${written}/${catalog.length} vectors...`);
        await new Promise(r => setTimeout(r, 120));
    }

    outStream.end();
    console.log(`\nDone! Saved ${written} 768-dim vectors to ${OUT_FILE}.`);
    console.log('Next step:\n  npx wrangler vectorize upsert pairing-v3-index --file=scripts/pairing-v3-vectors.ndjson');
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
