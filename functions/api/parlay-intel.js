import {
    resolvePasswordConfig,
    verifySessionCookie,
    jsonResp
} from './_parlayAuthHelper.js';

/**
 * Auth-gated, KV-cached, Zero-Hallucination Live Matchup Intel Endpoint.
 * Uses keyless ESPN public JSON endpoints (/summary, /teams/{id}/schedule, /news)
 * to return real L5 game logs & scores, official injuries, head-to-head history,
 * ESPN win predictor, and human beat-writer headlines — spending 0 Odds API credits.
 */

const INTEL_CACHE_TTL_SEC = 3 * 60 * 60; // 3 hours in PARLAY_KV / Edge Cache

const ALLOWED_ESPN_PATHS = new Set([
    'football/nfl',
    'basketball/nba',
    'hockey/nhl',
    'basketball/mens-college-basketball',
    'soccer/eng.1',
    'soccer/ita.1',
    'soccer/esp.1'
]);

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

/**
 * Parses recent completed games from ESPN /summary (supports BOTH US `lastFiveGames`
 * and Soccer `form` arrays).
 */
function extractLastFiveFromSummary(summary, teamName, teamId) {
    const out = [];

    // 1. US Sports shape: summary.lastFiveGames[] = [{ team: { id, displayName }, events: [...] }]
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
                out.push({
                    date: ev.gameDate || '',
                    result: res || '',
                    atVs,
                    opponent: opp,
                    score,
                    pf,
                    pa
                });
            }
        }
    }

    // 2. Soccer shape: summary.form[] = [{ team: { id, displayName }, events: [...] }]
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

/**
 * Fallback if /summary didn't include lastFiveGames (common for NCAAB / some upcoming slates):
 * Fetches /teams/{teamId}/schedule and pulls the last 5 completed games.
 */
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
            const isDone = Boolean(comp?.status?.type?.completed);
            if (!isDone) continue;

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

        // Most recent first
        return completed.slice(-5).reverse();
    } catch {
        return [];
    }
}

/**
 * Extracts official injuries from ESPN /summary (caps to 5 impactful entries per team).
 */
function extractInjuries(summary, teamName, teamId) {
    const out = [];
    const blocks = Array.isArray(summary?.injuries) ? summary.injuries : [];
    const block = blocks.find(b =>
        matchesTeam(b.team?.displayName || b.team?.name, teamName, b.team?.id, teamId)
    );
    if (!block || !Array.isArray(block.injuries)) return out;

    const priority = { out: 1, 'injured reserve': 1, ir: 1, suspended: 1, doubtful: 2, questionable: 3, 'day-to-day': 4 };

    const parsed = block.injuries
        .map(inj => {
            const name = inj.athlete?.displayName || inj.athlete?.shortName || '';
            const pos = inj.athlete?.position?.abbreviation || '';
            const status = String(inj.status || inj.type?.description || '').trim();
            const detail = cleanText(inj.shortComment || inj.details?.type || inj.details?.detail || '', 70);
            if (!name || !status) return null;
            const rank = priority[status.toLowerCase()] ?? 5;
            return { name, pos, status, detail, rank };
        })
        .filter(Boolean)
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 5);

    return parsed.map(({ name, pos, status, detail }) => ({ name, pos, status, detail }));
}

/**
 * Extracts Head-to-Head recent meetings from ESPN /summary (`headToHeadGames` or `seasonseries`).
 */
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
                summary: `${ev.homeTeamId ? '' : ''}${ev.opponent?.displayName ? `${block.team?.shortDisplayName || homeTeam} vs ${ev.opponent.displayName}` : `${awayTeam} @ ${homeTeam}`}: ${score} (${ev.gameResult || ''})`.replace(/\(\s*\)/, '').trim()
            });
        }
    }

    if (!meetings.length && Array.isArray(summary?.seasonseries)) {
        for (const ser of summary.seasonseries) {
            if (ser.summary) {
                meetings.push({ date: '', summary: cleanText(ser.summary, 110) });
            }
            for (const ev of (ser.events || []).slice(0, 3)) {
                if (!ev.statusType?.completed) continue;
                const comps = ev.competitors || [];
                if (comps.length >= 2) {
                    const c1 = comps[0];
                    const c2 = comps[1];
                    const s1 = parseScoreVal(c1.score);
                    const s2 = parseScoreVal(c2.score);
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

/**
 * Extracts ESPN's independent pregame win predictor (when published on /summary).
 */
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

/**
 * Fetches latest 2 real human-written beat headlines for a team from ESPN News API.
 */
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
        const articles = Array.isArray(raw?.articles) ? raw.articles : [];
        return articles.slice(0, 2).map(a => ({
            headline: cleanText(a.headline || '', 130),
            description: cleanText(a.description || '', 160),
            published: a.published || '',
            link: a.links?.web?.href || ''
        })).filter(a => a.headline);
    } catch {
        return [];
    }
}

/**
 * Builds a strictly factual, 1-2 sentence deterministic team report from verified ESPN JSON.
 * ZERO hallucination, ZERO canned sport clichés: only cites facts actually present.
 */
function buildFactualTeamBrief(teamName, lastFive, injuries, news, unitLabel) {
    const sentences = [];

    if (lastFive.length > 0) {
        let w = 0; let l = 0; let d = 0;
        let pfSum = 0; let paSum = 0; let scoreCnt = 0;
        for (const g of lastFive) {
            if (g.result === 'W') w++;
            else if (g.result === 'L') l++;
            else if (g.result === 'D' || g.result === 'T') d++;
            if (g.pf !== null && g.pa !== null) {
                pfSum += g.pf;
                paSum += g.pa;
                scoreCnt++;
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
            `${teamName} is ${recStr} across its last ${lastFive.length}${avgBit}${recentSnips ? ` — most recently ${recentSnips}` : ''}.`
        );
    }

    if (injuries.length > 0) {
        const keyList = injuries.slice(0, 3).map(i => `${i.name}${i.pos ? ` (${i.pos})` : ''} — ${i.status}`).join(', ');
        const more = injuries.length > 3 ? ` (+${injuries.length - 3} more)` : '';
        sentences.push(`Injury report: ${keyList}${more}.`);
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

    if (!ALLOWED_ESPN_PATHS.has(`${sport}/${league}`)) {
        return jsonResp({ error: 'Unsupported ESPN sport/league path' }, 400);
    }

    const cacheKeyId = eventId || `${normKey(awayTeam)}-${normKey(homeTeam)}`.replace(/\s+/g, '_');
    const cacheTag = `upe-intel-v1-${league}-${cacheKeyId}`;

    const kv = env?.PARLAY_KV || null;
    const edgeCache = typeof caches !== 'undefined' ? caches.default : null;
    const edgeCacheKey = new Request(`${url.origin}/api/__cache/${cacheTag}`, { method: 'GET' });

    if (kv) {
        try {
            const kvRaw = await kv.get(cacheTag);
            if (kvRaw) {
                return jsonResp({ ...JSON.parse(kvRaw), servedFromCache: 'cloudflare-kv' }, 200);
            }
        } catch {
            // Continue to Edge Cache / live fetch
        }
    }
    if (edgeCache) {
        try {
            const cached = await edgeCache.match(edgeCacheKey);
            if (cached) {
                const parsed = await cached.json();
                return jsonResp({ ...parsed, servedFromCache: 'edge-cache' }, 200);
            }
        } catch {
            // Continue to live fetch
        }
    }

    // 1. Fetch ESPN Game Summary (if eventId available)
    let summary = null;
    if (eventId && /^\d+$/.test(eventId)) {
        try {
            const sumUrl = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/summary?event=${encodeURIComponent(eventId)}`;
            const res = await fetch(sumUrl, {
                headers: { 'Accept': 'application/json' },
                cf: { cacheTtl: 1200, cacheEverything: true }
            });
            if (res.ok) {
                summary = await res.json();
            }
        } catch {
            summary = null;
        }
    }

    // Resolve team IDs from summary header if not supplied
    const headerComps = summary?.header?.competitions?.[0]?.competitors || [];
    const sumHome = headerComps.find(c => c.homeAway === 'home');
    const sumAway = headerComps.find(c => c.homeAway === 'away');
    const homeTeamId = homeTeamIdParam || (sumHome?.id ? String(sumHome.id) : '');
    const awayTeamId = awayTeamIdParam || (sumAway?.id ? String(sumAway.id) : '');

    // 2. Extract L5 from summary; fall back to /teams/{id}/schedule for any missing team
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

    const homeInjuries = summary ? extractInjuries(summary, homeTeam, homeTeamId) : [];
    const awayInjuries = summary ? extractInjuries(summary, awayTeam, awayTeamId) : [];
    const headToHead = summary ? extractHeadToHead(summary, homeTeam, awayTeam) : [];
    const predictor = summary ? extractPredictor(summary) : null;

    const venueObj = summary?.gameInfo?.venue;
    const venue = venueObj?.fullName
        ? (venueObj.address?.city ? `${venueObj.fullName} (${venueObj.address.city})` : venueObj.fullName)
        : '';

    const previewArticle = summary?.article?.headline
        ? {
            headline: cleanText(summary.article.headline, 140),
            description: cleanText(summary.article.description || '', 190)
        }
        : null;

    const unitLabel = (sport === 'soccer' || sport === 'hockey') ? 'goals' : 'pts';
    const homeBrief = buildFactualTeamBrief(homeTeam, homeLastFive, homeInjuries, homeNews, unitLabel);
    const awayBrief = buildFactualTeamBrief(awayTeam, awayLastFive, awayInjuries, awayNews, unitLabel);

    const payload = {
        source: summary ? 'espn-summary-live' : 'espn-team-live',
        servedFromCache: null,
        fetchedAt: new Date().toISOString(),
        eventId: eventId || null,
        venue,
        previewArticle,
        predictor,
        headToHead,
        home: {
            team: homeTeam,
            brief: homeBrief,
            lastFive: homeLastFive,
            injuries: homeInjuries,
            news: homeNews
        },
        away: {
            team: awayTeam,
            brief: awayBrief,
            lastFive: awayLastFive,
            injuries: awayInjuries,
            news: awayNews
        }
    };

    if (kv) {
        try {
            context.waitUntil(kv.put(cacheTag, JSON.stringify(payload), { expirationTtl: INTEL_CACHE_TTL_SEC }));
        } catch {
            // Ignore KV write errors
        }
    }
    if (edgeCache) {
        try {
            const toCache = new Response(JSON.stringify(payload), {
                status: 200,
                headers: {
                    'Content-Type': 'application/json',
                    'Cache-Control': `public, max-age=${INTEL_CACHE_TTL_SEC}`
                }
            });
            context.waitUntil(edgeCache.put(edgeCacheKey, toCache));
        } catch {
            // Ignore Edge cache write errors
        }
    }

    return jsonResp(payload, 200);
}
