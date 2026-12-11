const ESPN_LEAGUES = {
    nfl: { sport: 'football', league: 'nfl', totalGames: 17 },
    nba: { sport: 'basketball', league: 'nba', totalGames: 82 },
    nhl: { sport: 'hockey', league: 'nhl', totalGames: 82 },
    mlb: { sport: 'baseball', league: 'mlb', totalGames: 162 },
    wnba: { sport: 'basketball', league: 'wnba', totalGames: 44 },
    mls: { sport: 'soccer', league: 'usa.1', totalGames: 34 },
    nwsl: { sport: 'soccer', league: 'usa.nwsl', totalGames: 26 }
};

const ODDS_API_SPORTS = {
    nfl: 'americanfootball_nfl',
    nba: 'basketball_nba',
    nhl: 'icehockey_nhl',
    mlb: 'baseball_mlb',
    mls: 'soccer_usa_mls'
};

export async function onRequest(context) {
    const url = new URL(context.request.url);
    const action = (url.searchParams.get('action') || 'standings').toLowerCase();
    const league = (url.searchParams.get('league') || 'nfl').toLowerCase();
    const bypassCache = url.searchParams.get('refresh') === '1';

    const baseHeaders = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
    };

    try {
        // 1. Live Standings via ESPN Public JSON (Keyless)
        if (action === 'standings') {
            const meta = ESPN_LEAGUES[league];
            if (!meta) {
                return jsonResponse({ error: 'Unsupported league', teams: [] }, 400, baseHeaders);
            }

            const candidateUrls = [
                `https://site.api.espn.com/apis/v2/sports/${meta.sport}/${meta.league}/standings`,
                `https://site.web.api.espn.com/apis/v2/sports/${meta.sport}/${meta.league}/standings?region=us&lang=en&contentorigin=espn`
            ];

            let teams = [];
            let usedHost = '';
            let lastStatus = null;

            for (const targetUrl of candidateUrls) {
                try {
                    const fetchOpts = {
                        headers: { 'Accept': 'application/json' }
                    };
                    if (!bypassCache) {
                        fetchOpts.cf = { cacheTtl: 600, cacheEverything: true };
                    }
                    const res = await fetch(targetUrl, fetchOpts);
                    lastStatus = res.status;
                    if (!res.ok) continue;

                    const raw = await res.json();
                    const parsed = extractEspnStandings(raw, league, meta.totalGames);
                    if (parsed.length >= 8) {
                        teams = parsed;
                        usedHost = new URL(targetUrl).hostname;
                        break;
                    }
                } catch {
                    // Try next candidate URL
                }
            }

            return jsonResponse({
                league,
                source: teams.length ? 'espn-live' : 'fallback',
                upstreamHost: usedHost || null,
                upstreamStatus: lastStatus,
                fetchedAt: new Date().toISOString(),
                teams
            }, 200, {
                ...baseHeaders,
                'Cache-Control': bypassCache ? 'no-store' : (teams.length ? 'public, max-age=600' : 'no-store')
            });
        }

        // 2. Real FanDuel Pre-Match Lines via The Odds API (ODDS_API_KEY Secret) + Keyless ESPN Fallback
        if (action === 'odds') {
            const oddsKey = (context.env?.ODDS_API_KEY || '').trim();
            const sportKey = ODDS_API_SPORTS[league] || ODDS_API_SPORTS.nfl;
            let oddsApiStatus = null;

            if (oddsKey) {
                const oddsUrl = `https://api.the-odds-api.com/v4/sports/${encodeURIComponent(sportKey)}/odds/?apiKey=${encodeURIComponent(oddsKey)}&regions=us&markets=h2h,spreads&bookmakers=fanduel&oddsFormat=american`;
                const fetchOpts = { headers: { 'Accept': 'application/json' } };
                if (!bypassCache) {
                    fetchOpts.cf = { cacheTtl: 3600, cacheEverything: true };
                }
                const res = await fetch(oddsUrl, fetchOpts);
                oddsApiStatus = res.status;

                if (res.ok) {
                    const events = await res.json();
                    const remainingRequests = res.headers.get('x-requests-remaining') || null;
                    const games = formatOddsApiGames(events, league);
                    if (games.length > 0) {
                        return jsonResponse({
                            league,
                            source: 'fanduel-live',
                            keyConfigured: true,
                            bookmaker: 'FanDuel Live (The Odds API)',
                            remainingCredits: remainingRequests,
                            fetchedAt: new Date().toISOString(),
                            games
                        }, 200, {
                            ...baseHeaders,
                            'Cache-Control': bypassCache ? 'no-store' : 'public, max-age=3600'
                        });
                    }
                }
            }

            // Graceful Keyless Fallback: ESPN Scoreboard Odds
            const meta = ESPN_LEAGUES[league] || ESPN_LEAGUES.nfl;
            const sbUrl = `https://site.api.espn.com/apis/site/v2/sports/${meta.sport}/${meta.league}/scoreboard`;
            const sbRes = await fetch(sbUrl, {
                headers: { 'Accept': 'application/json' },
                cf: bypassCache ? undefined : { cacheTtl: 1800, cacheEverything: true }
            });

            if (sbRes.ok) {
                const sbRaw = await sbRes.json();
                const espnGames = extractEspnScoreboardOdds(sbRaw, league);
                if (espnGames.length > 0) {
                    return jsonResponse({
                        league,
                        source: 'espn-scoreboard',
                        keyConfigured: Boolean(oddsKey),
                        oddsApiStatus,
                        bookmaker: oddsKey
                            ? 'ESPN Scoreboard (No Active FanDuel Lines Returned)'
                            : 'ESPN Keyless Scoreboard (Add ODDS_API_KEY Secret for FanDuel)',
                        fetchedAt: new Date().toISOString(),
                        games: espnGames
                    }, 200, {
                        ...baseHeaders,
                        'Cache-Control': bypassCache ? 'no-store' : 'public, max-age=1800'
                    });
                }
            }

            return jsonResponse({
                league,
                source: 'sample-fallback',
                keyConfigured: Boolean(oddsKey),
                oddsApiStatus,
                bookmaker: oddsKey
                    ? 'Sample Slate (Offseason / No Active Games)'
                    : 'FanDuel-Style Sample Slate (Set ODDS_API_KEY in Cloudflare)',
                fetchedAt: new Date().toISOString(),
                games: []
            }, 200, { ...baseHeaders, 'Cache-Control': 'no-store' });
        }

        return jsonResponse({ error: 'Invalid action. Use standings or odds.' }, 400, baseHeaders);
    } catch (err) {
        return jsonResponse({ error: err.message, source: 'fallback', teams: [], games: [] }, 200, baseHeaders);
    }
}

function getStat(stats, names) {
    const wanted = names.map(n => n.toLowerCase());
    for (const s of (stats || [])) {
        const name = String(s.name || '').toLowerCase();
        const type = String(s.type || '').toLowerCase();
        const abbr = String(s.abbreviation || '').toLowerCase();
        if (wanted.includes(name) || wanted.includes(type) || wanted.includes(abbr)) {
            if (s.value !== undefined && s.value !== null && !Number.isNaN(Number(s.value))) {
                return Number(s.value);
            }
            if (s.displayValue !== undefined && !Number.isNaN(Number(s.displayValue))) {
                return Number(s.displayValue);
            }
        }
    }
    return null;
}

function parseOverallSummary(stats) {
    const overall = (stats || []).find(s => {
        const n = String(s.name || '').toLowerCase();
        const t = String(s.type || '').toLowerCase();
        return n === 'overall' || t === 'total' || n === 'record';
    });
    const text = String(overall?.displayValue || overall?.summary || '').trim();
    const parts = text.split('-').map(p => Number(p));
    if (parts.length >= 2 && parts.every(n => Number.isFinite(n))) {
        return {
            wins: parts[0],
            losses: parts[1],
            ties: parts.length >= 3 ? parts[2] : 0
        };
    }
    return null;
}

function extractEspnStandings(raw, league, totalGames) {
    const out = [];
    const seen = new Set();

    function walkNode(node, confName, depth = 0) {
        if (!node || typeof node !== 'object') return;
        const nodeLabel = node.abbreviation || node.shortName || node.name || '';
        const activeConf = depth === 1 ? (nodeLabel || confName) : (confName || nodeLabel || 'League');

        if (node.standings && Array.isArray(node.standings.entries)) {
            node.standings.entries.forEach(entry => {
                const t = entry.team || {};
                const name = t.displayName || t.shortDisplayName || t.name;
                if (!name || seen.has(name)) return;
                seen.add(name);

                const stats = entry.stats || [];
                const parsedOverall = parseOverallSummary(stats);

                const rawWins = getStat(stats, ['wins', 'w']);
                const rawLosses = getStat(stats, ['losses', 'l']);
                const rawTies = getStat(stats, ['ties', 'otlosses', 'draws', 't', 'otl', 'd']);
                const rawPoints = getStat(stats, ['points', 'pts']);
                const rawGp = getStat(stats, ['gamesplayed', 'gp']);

                const wins = Math.round(rawWins ?? parsedOverall?.wins ?? 0);
                const losses = Math.round(rawLosses ?? parsedOverall?.losses ?? 0);
                const tiesOrOt = Math.round(rawTies ?? parsedOverall?.ties ?? 0);
                const gamesPlayed = Math.round(rawGp ?? (wins + losses + tiesOrOt));
                const points = Math.round(
                    rawPoints ?? (league === 'nhl' ? wins * 2 + tiesOrOt : (league === 'mls' || league === 'nwsl' ? wins * 3 + tiesOrOt : 0))
                );
                const winPct = gamesPlayed > 0
                    ? Number(((wins + tiesOrOt * 0.5) / gamesPlayed).toFixed(3))
                    : 0;

                out.push({
                    id: t.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    abbr: t.abbreviation || name.slice(0, 3).toUpperCase(),
                    name,
                    conference: activeConf,
                    wins,
                    losses,
                    ties: tiesOrOt,
                    points,
                    gamesPlayed,
                    gamesLeft: Math.max(0, totalGames - gamesPlayed),
                    winPct
                });
            });
        }

        if (Array.isArray(node.children)) {
            node.children.forEach(child => walkNode(child, activeConf, depth + 1));
        }
    }

    walkNode(raw, '', 0);
    return out;
}

function formatOddsApiGames(events, league) {
    if (!Array.isArray(events)) return [];
    const games = [];

    for (const ev of events.slice(0, 14)) {
        const fd = (ev.bookmakers || []).find(b => b.key === 'fanduel') || (ev.bookmakers || [])[0];
        if (!fd) continue;

        const h2h = (fd.markets || []).find(m => m.key === 'h2h');
        const spreads = (fd.markets || []).find(m => m.key === 'spreads');
        const outcomes = h2h?.outcomes || [];
        if (outcomes.length < 2) continue;

        const homeOut = outcomes.find(o => o.name === ev.home_team) || outcomes[0];
        const awayOut = outcomes.find(o => o.name === ev.away_team) || outcomes[1];
        const homeSpread = (spreads?.outcomes || []).find(o => o.name === ev.home_team);

        games.push({
            id: ev.id,
            league: league.toUpperCase(),
            matchup: `${ev.away_team} @ ${ev.home_team}`,
            commenceTime: ev.commence_time || '',
            homeTeam: ev.home_team,
            awayTeam: ev.away_team,
            homeOdds: clampOdds(Number(homeOut.price)),
            awayOdds: clampOdds(Number(awayOut.price)),
            spreadLabel: homeSpread ? `${ev.home_team} ${homeSpread.point > 0 ? '+' : ''}${homeSpread.point}` : ''
        });
    }

    return games;
}

function extractEspnScoreboardOdds(raw, league) {
    const events = Array.isArray(raw?.events) ? raw.events : [];
    const games = [];

    for (const ev of events.slice(0, 12)) {
        const comp = ev.competitions?.[0];
        const oddsObj = comp?.odds?.[0];
        const home = comp?.competitors?.find(c => c.homeAway === 'home');
        const away = comp?.competitors?.find(c => c.homeAway === 'away');
        if (!home || !away || !oddsObj) continue;

        const homeMl = Number(oddsObj.homeTeamOdds?.moneyLine);
        const awayMl = Number(oddsObj.awayTeamOdds?.moneyLine);
        if (!homeMl || !awayMl || Number.isNaN(homeMl) || Number.isNaN(awayMl)) continue;

        games.push({
            id: ev.id,
            league: league.toUpperCase(),
            matchup: `${away.team?.displayName || 'Away'} @ ${home.team?.displayName || 'Home'}`,
            commenceTime: ev.date || '',
            homeTeam: home.team?.displayName || 'Home',
            awayTeam: away.team?.displayName || 'Away',
            homeOdds: clampOdds(homeMl),
            awayOdds: clampOdds(awayMl),
            spreadLabel: oddsObj.details || ''
        });
    }

    return games;
}

function clampOdds(val) {
    if (!Number.isFinite(val)) return -110;
    const rounded = Math.round(val);
    if (rounded > -100 && rounded < 100) return rounded >= 0 ? 100 : -110;
    return Math.max(-2000, Math.min(2000, rounded));
}

function jsonResponse(payload, status, headers) {
    return new Response(JSON.stringify(payload), { status, headers });
}
