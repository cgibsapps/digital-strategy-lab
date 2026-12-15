import {
    resolvePasswordConfig,
    verifySessionCookie,
    jsonResp
} from './_parlayAuthHelper.js';

/**
 * Auth-gated, KV-cached, Zero-Hallucination Live Matchup Intel Endpoint (v2.0).
 * Pulls keyless ESPN /summary, /teams/{id}/schedule, and /news:
 * - Real Last-5 game logs & scores
 * - Rest & Back-to-Back (B2B) Fatigue Detector (NBA, NHL, NCAAB, NFL, Soccer)
 * - Against-The-Spread (ATS) Records
 * - Outdoor Weather Context (NFL & Soccer wind/temp/rain chaos flags)
 * - Official Injuries, H2H history, ESPN win predictor, and human beat headlines.
 */

const INTEL_CACHE_TTL_SEC = 3 * 60 * 60; // 3 hours

const ALLOWED_ESPN_PATHS = new Set([
    'football/nfl',
    'basketball/nba',
    'hockey/nhl',
    'basketball/mens-college-basketball',
    'soccer/eng.1',
    'soccer/ita.1',
    'soccer/esp.1'
]);

function sanitizeHttpsUrl(rawUrl) {
    const str = String(rawUrl || '').trim();
    if (!str) return '';
    try {
        const parsed = new URL(str);
        return parsed.protocol === 'https:' ? parsed.toString() : '';
    } catch {
        return '';
    }
}

function cleanText(str, maxLen = 200) {
    const t = String(str || '').replace(/\s+/g, ' ').trim();
    if (t.length <= maxLen) return t;
    return `${t.slice(0, maxLen - 1).trim()}…`;
}

function normKey(s) {
    return String(s || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\b(fc|afc|cf|sc|ac|the)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function matchesTeam(candidateName, targetName, candidateId, targetId) {
    if (candidateId && targetId && String(candidateId) === String(targetId)) return true;
    const a = normKey(candidateName);
    const b = normKey(targetName);
    if (!a || !b) return false;
    return a === b || a.includes(b) || b.includes(a);
}

function parseScoreVal(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === 'object') {
        const cand = v.value ?? v.displayValue;
        const n = Number(cand);
        return Number.isFinite(n) ? n : null;
    }
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

function extractLastFiveFromSummary(summary, teamName, teamId) {
    const out = [];

    if (Array.isArray(summary?.lastFiveGames)) {
        const block = summary.lastFiveGames.find(b =>
            matchesTeam(b.team?.displayName || b.team?.name, teamName, b.team?.id, teamId)
        );
        if (block && Array.isArray(block.events)) {
            for (const ev of block.events.slice(0, 5)) {
                const res = String(ev.gameResult || '').toUpperCase();
                const score = String(ev.score || '').trim();
                const opp = ev.opponent?.displayName || ev.opponent?.shortDisplayName || ev.opponent?.abbreviation || 'Opponent';
                const atVs = String(ev.atVs || '').trim() || (ev.homeTeamId && teamId && String(ev.homeTeamId) === String(teamId) ? 'vs' : '@');
                let pf = null;
                let pa = null;
                const scoreMatch = score.match(/^(\d+)\s*[-–]\s*(\d+)/);
                if (scoreMatch) {
                    const s1 = Number(scoreMatch[1]);
                    const s2 = Number(scoreMatch[2]);
                    if (res === 'W') { pf = Math.max(s1, s2); pa = Math.min(s1, s2); }
                    else if (res === 'L') { pf = Math.min(s1, s2); pa = Math.max(s1, s2); }
                    else { pf = s1; pa = s2; }
                }
                out.push({ date: ev.gameDate || '', result: res || '', atVs, opponent: opp, score, pf, pa });
            }
        }
    }

    if (!out.length && Array.isArray(summary?.form)) {
        const block = summary.form.find(b =>
            matchesTeam(b.team?.displayName || b.team?.name, teamName, b.team?.id, teamId)
        );
        if (block && Array.isArray(block.events)) {
            for (const ev of block.events.slice(0, 5)) {
                const res = String(ev.gameResult || '').toUpperCase();
                const isHome = ev.homeTeamId && teamId && String(ev.homeTeamId) === String(teamId);
                const homeScore = parseScoreVal(ev.homeTeamScore);
                const awayScore = parseScoreVal(ev.awayTeamScore);
                const score = (homeScore !== null && awayScore !== null)
                    ? `${homeScore}-${awayScore}`
                    : String(ev.score || '').trim();
                const opp = ev.opponent?.displayName || ev.opponent?.shortDisplayName || ev.opponent?.abbreviation || 'Opponent';
                const pf = isHome ? homeScore : awayScore;
                const pa = isHome ? awayScore : homeScore;

                out.push({
                    date: ev.gameDate || '',
                    result: res || (pf !== null && pa !== null ? (pf > pa ? 'W' : (pf < pa ? 'L' : 'D')) : ''),
                    atVs: isHome ? 'vs' : '@',
                    opponent: opp,
                    score,
                    pf,
                    pa
                });
            }
        }
    }

    return out;
}

async function fetchLastFiveFromSchedule(sport, league, teamId) {
    if (!teamId) return [];
    try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/teams/${encodeURIComponent(teamId)}/schedule`;
        const res = await fetch(url, {
            headers: { 'Accept': 'application/json' },
            cf: { cacheTtl: 1800, cacheEverything: true }
        });
        if (!res.ok) return [];
        const raw = await res.json();
        const events = Array.isArray(raw?.events) ? raw.events : [];
        const completed = [];

        for (const ev of events) {
            const comp = ev.competitions?.[0];
            if (!comp?.status?.type?.completed) continue;

            const mine = comp.competitors?.find(c => String(c.id || c.team?.id) === String(teamId));
            const opp = comp.competitors?.find(c => String(c.id || c.team?.id) !== String(teamId));
            if (!mine || !opp) continue;

            const pf = parseScoreVal(mine.score);
            const pa = parseScoreVal(opp.score);
            const resChar = mine.winner === true ? 'W' : (mine.winner === false ? 'L' : (pf !== null && pa !== null && pf === pa ? 'D' : ''));
            const atVs = mine.homeAway === 'home' ? 'vs' : '@';

            completed.push({
                date: ev.date || '',
                result: resChar,
                atVs,
                opponent: opp.team?.shortDisplayName || opp.team?.displayName || opp.team?.abbreviation || 'Opponent',
                score: (pf !== null && pa !== null) ? `${pf}-${pa}` : '',
                pf,
                pa
            });
        }
        return completed.slice(-5).reverse();
    } catch {
        return [];
    }
}

/**
 * Computes exact rest days & Back-to-Back (B2B) status from lastFive[0].date vs commenceTime.
 */
function computeRestProfile(lastFive, commenceIso) {
    if (!Array.isArray(lastFive) || !lastFive.length || !lastFive[0].date || !commenceIso) {
        return { restDays: null, isBackToBack: false, gamesInLast4Days: null, label: '' };
    }
    const gameMs = Date.parse(commenceIso);
    const lastMs = Date.parse(lastFive[0].date);
    if (!Number.isFinite(gameMs) || !Number.isFinite(lastMs) || gameMs <= lastMs) {
        return { restDays: null, isBackToBack: false, gamesInLast4Days: null, label: '' };
    }

    const diffHours = (gameMs - lastMs) / 3600_000;
    const restDays = Math.max(0, Math.round(diffHours / 24) - 1);
    const isBackToBack = diffHours <= 34; // played yesterday / within ~34h

    let gamesInLast4 = 0;
    for (const ev of lastFive) {
        const ms = Date.parse(ev.date || '');
        if (Number.isFinite(ms) && (gameMs - ms) <= 4.2 * 86400_000 && gameMs > ms) {
            gamesInLast4++;
        }
    }

    let label = '';
    if (isBackToBack) label = 'BACK-TO-BACK (0 days rest)';
    else if (restDays === 1) label = '1 day rest';
    else label = `${restDays} days rest`;
    if (gamesInLast4 >= 3) label += ` · ${gamesInLast4 + 1}-in-5 stretch`;

    return { restDays, isBackToBack, gamesInLast4Days: gamesInLast4, label };
}

/**
 * Extracts Against-The-Spread (ATS) records from ESPN /summary (`againstTheSpread`).
 */
function extractAtsRecord(summary, teamName, teamId) {
    const blocks = Array.isArray(summary?.againstTheSpread) ? summary.againstTheSpread : [];
    const block = blocks.find(b =>
        matchesTeam(b.team?.displayName || b.team?.name, teamName, b.team?.id, teamId)
    );
    if (!block || !Array.isArray(block.records)) return null;

    const out = { overall: '', home: '', away: '' };
    for (const r of block.records) {
        const t = String(r.type || r.name || '').toLowerCase();
        const wins = Number(r.wins);
        const losses = Number(r.losses);
        const pushes = Number(r.pushes || 0);
        if (!Number.isFinite(wins) || !Number.isFinite(losses)) continue;
        const txt = pushes > 0 ? `${wins}-${losses}-${pushes}` : `${wins}-${losses}`;
        if (t.includes('overall') || t === 'total' || t === 'ats') out.overall = txt;
        else if (t.includes('home')) out.home = txt;
        else if (t.includes('away') || t.includes('road')) out.away = txt;
    }
    return (out.overall || out.home || out.away) ? out : null;
}

/**
 * Extracts outdoor weather context from ESPN /summary (`gameInfo.weather`).
 */
function extractWeather(summary) {
    const w = summary?.gameInfo?.weather;
    if (!w) return null;
    const condition = cleanText(w.displayValue || w.conditionId || '', 60);
    const temp = Number.isFinite(Number(w.temperature)) ? Math.round(Number(w.temperature)) : (Number.isFinite(Number(w.highTemperature)) ? Math.round(Number(w.highTemperature)) : null);
    const wind = Number.isFinite(Number(w.windSpeed)) ? Math.round(Number(w.windSpeed)) : null;
    const gust = Number.isFinite(Number(w.gust)) ? Math.round(Number(w.gust)) : null;

    if (!condition && temp === null && wind === null) return null;

    const isChaos = (wind !== null && wind >= 14) || /rain|snow|storm|shower|wind|sleet|fog/i.test(condition) || (temp !== null && temp <= 32);
    const bits = [
        temp !== null ? `${temp}°F` : '',
        condition,
        wind !== null ? `Wind ${wind} mph${gust && gust > wind ? ` (gusts ${gust})` : ''}` : ''
    ].filter(Boolean);

    return {
        summary: bits.join(' · '),
        temp,
        wind,
        condition,
        isChaos
    };
}

function extractInjuries(summary, teamName, teamId) {
    const blocks = Array.isArray(summary?.injuries) ? summary.injuries : [];
    const block = blocks.find(b =>
        matchesTeam(b.team?.displayName || b.team?.name, teamName, b.team?.id, teamId)
    );
    if (!block || !Array.isArray(block.injuries)) return [];

    const priority = { out: 1, 'injured reserve': 1, ir: 1, suspended: 1, doubtful: 2, questionable: 3, 'day-to-day': 4 };

    return block.injuries
        .map(inj => {
            const name = inj.athlete?.displayName || inj.athlete?.shortName || '';
            const pos = inj.athlete?.position?.abbreviation || '';
            const status = String(inj.status || inj.type?.description || '').trim();
            const detail = cleanText(inj.shortComment || inj.details?.type || inj.details?.detail || '', 70);
            if (!name || !status) return null;
            return { name, pos, status, detail, rank: priority[status.toLowerCase()] ?? 5 };
        })
        .filter(Boolean)
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 5)
        .map(({ name, pos, status, detail }) => ({ name, pos, status, detail }));
}

function extractHeadToHead(summary, homeTeam, awayTeam) {
    const meetings = [];

    if (Array.isArray(summary?.headToHeadGames) && summary.headToHeadGames.length > 0) {
        const block = summary.headToHeadGames[0];
        for (const ev of (block?.events || []).slice(0, 4)) {
            const hs = parseScoreVal(ev.homeTeamScore);
            const as = parseScoreVal(ev.awayTeamScore);
            const score = (hs !== null && as !== null) ? `${hs}-${as}` : String(ev.score || '').trim();
            if (!score) continue;
            meetings.push({
                date: ev.gameDate ? String(ev.gameDate).slice(0, 10) : '',
                summary: `${ev.opponent?.displayName ? `${block.team?.shortDisplayName || homeTeam} vs ${ev.opponent.displayName}` : `${awayTeam} @ ${homeTeam}`}: ${score} (${ev.gameResult || ''})`.replace(/\(\s*\)/, '').trim()
            });
        }
    }

    if (!meetings.length && Array.isArray(summary?.seasonseries)) {
        for (const ser of summary.seasonseries) {
            if (ser.summary) meetings.push({ date: '', summary: cleanText(ser.summary, 110) });
            for (const ev of (ser.events || []).slice(0, 3)) {
                if (!ev.statusType?.completed) continue;
                const comps = ev.competitors || [];
                if (comps.length >= 2) {
                    const c1 = comps[0]; const c2 = comps[1];
                    const s1 = parseScoreVal(c1.score); const s2 = parseScoreVal(c2.score);
                    if (s1 !== null && s2 !== null) {
                        meetings.push({
                            date: ev.date ? String(ev.date).slice(0, 10) : '',
                            summary: `${c1.team?.abbreviation || c1.team?.displayName} ${s1} - ${c2.team?.abbreviation || c2.team?.displayName} ${s2}`
                        });
                    }
                }
            }
        }
    }
    return meetings.slice(0, 4);
}

function extractPredictor(summary) {
    const pred = summary?.predictor;
    if (!pred) return null;
    const homePct = Number(pred.homeTeam?.gameProjection);
    const awayPct = Number(pred.awayTeam?.gameProjection);
    if (!Number.isFinite(homePct) && !Number.isFinite(awayPct)) return null;
    return {
        homeWinPct: Number.isFinite(homePct) ? Number((homePct / 100).toFixed(4)) : null,
        awayWinPct: Number.isFinite(awayPct) ? Number((awayPct / 100).toFixed(4)) : null
    };
}

async function fetchTeamNews(sport, league, teamId) {
    if (!teamId) return [];
    try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/news?team=${encodeURIComponent(teamId)}&limit=3`;
        const res = await fetch(url, {
            headers: { 'Accept': 'application/json' },
            cf: { cacheTtl: 1800, cacheEverything: true }
        });
        if (!res.ok) return [];
        const raw = await res.json();
        return (raw?.articles || []).slice(0, 2).map(a => ({
            headline: cleanText(a.headline || '', 130),
            description: cleanText(a.description || '', 160),
            published: a.published || '',
            link: sanitizeHttpsUrl(a.links?.web?.href)
        })).filter(a => a.headline);
    } catch {
        return [];
    }
}

function buildFactualTeamBrief(teamName, lastFive, injuries, news, rest, ats, unitLabel) {
    const sentences = [];

    if (lastFive.length > 0) {
        let w = 0; let l = 0; let d = 0;
        let pfSum = 0; let paSum = 0; let scoreCnt = 0;
        for (const g of lastFive) {
            if (g.result === 'W') w++;
            else if (g.result === 'L') l++;
            else if (g.result === 'D' || g.result === 'T') d++;
            if (g.pf !== null && g.pa !== null) {
                pfSum += g.pf; paSum += g.pa; scoreCnt++;
            }
        }
        const recStr = d > 0 ? `${w}-${l}-${d}` : `${w}-${l}`;
        const avgBit = scoreCnt >= 2
            ? `, averaging ${(pfSum / scoreCnt).toFixed(1)} ${unitLabel} scored and ${(paSum / scoreCnt).toFixed(1)} allowed`
            : '';
        const recentSnips = lastFive.slice(0, 2).map(g => {
            const sc = g.score ? ` (${g.score})` : '';
            return `${g.result ? `${g.result} ` : ''}${g.atVs} ${g.opponent}${sc}`.trim();
        }).join('; ');

        sentences.push(
            `${teamName} is ${recStr} in its last ${lastFive.length}${avgBit}${recentSnips ? ` — recently ${recentSnips}` : ''}.`
        );
    }

    const extraFacts = [];
    if (rest?.isBackToBack) extraFacts.push('Playing on a Back-to-Back (0 days rest)');
    else if (rest?.restDays !== null && rest?.restDays >= 3) extraFacts.push(`${rest.restDays} days rest`);
    if (ats?.overall) extraFacts.push(`ATS: ${ats.overall}`);
    if (injuries.length > 0) {
        const keyList = injuries.slice(0, 2).map(i => `${i.name} (${i.status})`).join(', ');
        extraFacts.push(`Injuries: ${keyList}${injuries.length > 2 ? ` +${injuries.length - 2}` : ''}`);
    }

    if (extraFacts.length > 0) {
        sentences.push(`${extraFacts.join(' · ')}.`);
    } else if (news.length > 0 && sentences.length < 2) {
        sentences.push(`Latest wire: "${news[0].headline}"`);
    }

    if (!sentences.length) {
        return `No recent ESPN game log or injury bulletin was returned for ${teamName} ahead of this matchup.`;
    }
    return sentences.slice(0, 2).join(' ');
}

export async function onRequest(context) {
    const { request, env } = context;
    if (request.method.toUpperCase() !== 'GET') {
        return jsonResp({ error: 'Method Not Allowed' }, 405);
    }

    const cfg = resolvePasswordConfig(env, request);
    const authed = cfg.password ? await verifySessionCookie(request, cfg.password) : false;
    if (!authed) {
        return jsonResp({ error: 'UNAUTHORIZED // SESSION REQUIRED' }, 401);
    }

    const url = new URL(request.url);
    const sport = String(url.searchParams.get('sport') || '').trim().toLowerCase();
    const league = String(url.searchParams.get('league') || '').trim().toLowerCase();
    const eventId = String(url.searchParams.get('eventId') || '').trim();
    const homeTeam = String(url.searchParams.get('homeTeam') || 'Home').trim();
    const awayTeam = String(url.searchParams.get('awayTeam') || 'Away').trim();
    const homeTeamIdParam = String(url.searchParams.get('homeTeamId') || '').trim();
    const awayTeamIdParam = String(url.searchParams.get('awayTeamId') || '').trim();
    const commenceTimeParam = String(url.searchParams.get('commenceTime') || '').trim();

    if (!ALLOWED_ESPN_PATHS.has(`${sport}/${league}`)) {
        return jsonResp({ error: 'Unsupported ESPN sport/league path' }, 400);
    }

    const cacheKeyId = eventId || `${normKey(awayTeam)}-${normKey(homeTeam)}`.replace(/\s+/g, '_');
    const cacheTag = `upe-intel-v2-${league}-${cacheKeyId}`;

    const kv = env?.PARLAY_KV || null;
    const edgeCache = typeof caches !== 'undefined' ? caches.default : null;
    const edgeCacheKey = new Request(`${url.origin}/api/__cache/${cacheTag}`, { method: 'GET' });

    if (kv) {
        try {
            const kvRaw = await kv.get(cacheTag);
            if (kvRaw) return jsonResp({ ...JSON.parse(kvRaw), servedFromCache: 'cloudflare-kv' }, 200);
        } catch { /* continue */ }
    }
    if (edgeCache) {
        try {
            const cached = await edgeCache.match(edgeCacheKey);
            if (cached) return jsonResp({ ...(await cached.json()), servedFromCache: 'edge-cache' }, 200);
        } catch { /* continue */ }
    }

    let summary = null;
    if (eventId && /^\d+$/.test(eventId)) {
        try {
            const sumUrl = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/summary?event=${encodeURIComponent(eventId)}`;
            const res = await fetch(sumUrl, {
                headers: { 'Accept': 'application/json' },
                cf: { cacheTtl: 1200, cacheEverything: true }
            });
            if (res.ok) summary = await res.json();
        } catch {
            summary = null;
        }
    }

    const headerComp = summary?.header?.competitions?.[0];
    const headerComps = headerComp?.competitors || [];
    const sumHome = headerComps.find(c => c.homeAway === 'home');
    const sumAway = headerComps.find(c => c.homeAway === 'away');
    const homeTeamId = homeTeamIdParam || (sumHome?.id ? String(sumHome.id) : '');
    const awayTeamId = awayTeamIdParam || (sumAway?.id ? String(sumAway.id) : '');
    const effectiveCommence = commenceTimeParam || headerComp?.date || '';

    let homeLastFive = summary ? extractLastFiveFromSummary(summary, homeTeam, homeTeamId) : [];
    let awayLastFive = summary ? extractLastFiveFromSummary(summary, awayTeam, awayTeamId) : [];

    const [homeSched, awaySched, homeNews, awayNews] = await Promise.all([
        homeLastFive.length ? Promise.resolve([]) : fetchLastFiveFromSchedule(sport, league, homeTeamId),
        awayLastFive.length ? Promise.resolve([]) : fetchLastFiveFromSchedule(sport, league, awayTeamId),
        fetchTeamNews(sport, league, homeTeamId),
        fetchTeamNews(sport, league, awayTeamId)
    ]);

    if (!homeLastFive.length && homeSched.length) homeLastFive = homeSched;
    if (!awayLastFive.length && awaySched.length) awayLastFive = awaySched;

    const homeRest = computeRestProfile(homeLastFive, effectiveCommence);
    const awayRest = computeRestProfile(awayLastFive, effectiveCommence);
    const homeAts = summary ? extractAtsRecord(summary, homeTeam, homeTeamId) : null;
    const awayAts = summary ? extractAtsRecord(summary, awayTeam, awayTeamId) : null;
    const weather = summary ? extractWeather(summary) : null;
    const homeInjuries = summary ? extractInjuries(summary, homeTeam, homeTeamId) : [];
    const awayInjuries = summary ? extractInjuries(summary, awayTeam, awayTeamId) : [];
    const headToHead = summary ? extractHeadToHead(summary, homeTeam, awayTeam) : [];
    const predictor = summary ? extractPredictor(summary) : null;

    const venueObj = summary?.gameInfo?.venue;
    const venue = venueObj?.fullName
        ? (venueObj.address?.city ? `${venueObj.fullName} (${venueObj.address.city})` : venueObj.fullName)
        : '';

    const previewArticle = summary?.article?.headline
        ? { headline: cleanText(summary.article.headline, 140), description: cleanText(summary.article.description || '', 190) }
        : null;

    const unitLabel = (sport === 'soccer' || sport === 'hockey') ? 'goals' : 'pts';
    const homeBrief = buildFactualTeamBrief(homeTeam, homeLastFive, homeInjuries, homeNews, homeRest, homeAts, unitLabel);
    const awayBrief = buildFactualTeamBrief(awayTeam, awayLastFive, awayInjuries, awayNews, awayRest, awayAts, unitLabel);

    const payload = {
        source: summary ? 'espn-summary-live' : 'espn-team-live',
        servedFromCache: null,
        fetchedAt: new Date().toISOString(),
        eventId: eventId || null,
        venue,
        weather,
        previewArticle,
        predictor,
        headToHead,
        home: {
            team: homeTeam,
            brief: homeBrief,
            lastFive: homeLastFive,
            rest: homeRest,
            ats: homeAts,
            injuries: homeInjuries,
            news: homeNews
        },
        away: {
            team: awayTeam,
            brief: awayBrief,
            lastFive: awayLastFive,
            rest: awayRest,
            ats: awayAts,
            injuries: awayInjuries,
            news: awayNews
        }
    };

    if (kv) {
        try { context.waitUntil(kv.put(cacheTag, JSON.stringify(payload), { expirationTtl: INTEL_CACHE_TTL_SEC })); } catch { /* ignore */ }
    }
    if (edgeCache) {
        try {
            const toCache = new Response(JSON.stringify(payload), {
                status: 200,
                headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${INTEL_CACHE_TTL_SEC}` }
            });
            context.waitUntil(edgeCache.put(edgeCacheKey, toCache));
        } catch { /* ignore */ }
    }

    return jsonResp(payload, 200);
}
