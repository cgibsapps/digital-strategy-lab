const USER_AGENT = 'DigitalStrategyLabSports/1.0 (https://cgibsonlab.com)';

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

            const espnUrl = `https://site.web.api.espn.com/apis/v2/sports/${meta.sport}/${meta.league}/standings`;
            const res = await fetch(espnUrl, {
                headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' },
                cf: { cacheTtl: 900, cacheEverything: true }
            });

            if (!res.ok) {
                return jsonResponse({
                    league,
                    source: 'fallback',
                    teams: [],
                    _upstreamStatus: res.status
                }, 200, { ...baseHeaders, 'Cache-Control': 'public, max-age=300' });
            }

            const raw = await res.json();
            const teams = extractEspnStandings(raw, league, meta.totalGames);

            return jsonResponse({
                league,
                source: teams.length ? 'espn-live' : 'fallback',
                fetchedAt: new Date().toISOString(),
                teams
            }, 200, { ...baseHeaders, 'Cache-Control': 'public, max-age=900' });
        }

        // 2. Real FanDuel Pre-Match Lines via The Odds API (ODDS_API_KEY Secret) + Keyless ESPN Fallback
        if (action === 'odds') {
            const oddsKey = context.env?.ODDS_API_KEY || '';
            const sportKey = ODDS_API_SPORTS[league] || ODDS_API_SPORTS.nfl;

            if (oddsKey) {
                const oddsUrl = `https://api.the-odds-api.com/v4/sports/${encodeURIComponent(sportKey)}/odds/?apiKey=${encodeURIComponent(oddsKey)}&regions=us&markets=h2h,spreads&bookmakers=fanduel&oddsFormat=american`;
                const res = await fetch(oddsUrl, {
                    headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' },
                    cf: { cacheTtl: 5400, cacheEverything: true }
                });

                if (res.ok) {
                    const events = await res.json();
                    const remainingRequests = res.headers.get('x-requests-remaining') || null;
                    const games = formatOddsApiGames(events, league);
                    if (games.length > 0) {
                        return jsonResponse({
                            league,
                            source: 'fanduel-live',
                            bookmaker: 'FanDuel (The Odds API)',
                            remainingCredits: remainingRequests,
                            fetchedAt: new Date().toISOString(),
                            games
                        }, 200, { ...baseHeaders, 'Cache-Control': 'public, max-age=5400' });
                    }
                }
            }

            // Graceful Keyless Fallback: ESPN Scoreboard Odds
            const meta = ESPN_LEAGUES[league] || ESPN_LEAGUES.nfl;
            const sbUrl = `https://site.api.espn.com/apis/site/v2/sports/${meta.sport}/${meta.league}/scoreboard`;
            const sbRes = await fetch(sbUrl, {
                headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' },
                cf: { cacheTtl: 1800, cacheEverything: true }
            });

            if (sbRes.ok) {
                const sbRaw = await sbRes.json();
                const espnGames = extractEspnScoreboardOdds(sbRaw, league);
                if (espnGames.length > 0) {
                    return jsonResponse({
                        league,
                        source: 'espn-scoreboard',
                        bookmaker: oddsKey ? 'ESPN Scoreboard (No Active FanDuel Slate)' : 'ESPN Keyless Scoreboard (Add ODDS_API_KEY for FanDuel)',
                        fetchedAt: new Date().toISOString(),
                        games: espnGames
                    }, 200, { ...baseHeaders, 'Cache-Control': 'public, max-age=1800' });
                }
            }

            return jsonResponse({
                league,
                source: 'sample-fallback',
                bookmaker: oddsKey ? 'Sample Slate (Offseason / No Active Games)' : 'FanDuel-Style Sample Slate (Set ODDS_API_KEY in Cloudflare)',
                fetchedAt: new Date().toISOString(),
                games: []
            }, 200, { ...baseHeaders, 'Cache-Control': 'public, max-age=600' });
        }

        return jsonResponse({ error: 'Invalid action. Use standings or odds.' }, 400, baseHeaders);
    } catch (err) {
        return jsonResponse({ error: err.message, source: 'fallback' }, 200, baseHeaders);
    }
}

function getStat(stats, names) {
    for (const name of names) {
        const hit = (stats || []).find(s => s.name === name || s.type === name || s.abbreviation === name);
        if (hit && hit.value !== undefined && hit.value !== null) {
            return Number(hit.value);
        }
    }
    return 0;
}

function extractEspnStandings(raw, league, totalGames) {
    const out = [];
    const seen = new Set();

    function walkNode(node, confName) {
        if (!node || typeof node !== 'object') return;
        const currentConf = node.abbreviation || node.shortName || node.name || confName || 'League';

        if (node.standings && Array.isArray(node.standings.entries)) {
            node.standings.entries.forEach(entry => {
                const t = entry.team || {};
                const name = t.displayName || t.shortDisplayName || t.name;
                if (!name || seen.has(name)) return;
                seen.add(name);

                const stats = entry.stats || [];
                const wins = Math.round(getStat(stats, ['wins', 'W']));
                const losses = Math.round(getStat(stats, ['losses', 'L']));
                const tiesOrOt = Math.round(getStat(stats, ['ties', 'otLosses', 'draws', 'T', 'OTL', 'D']));
                const points = Math.round(getStat(stats, ['points', 'PTS']));
                const gamesPlayed = Math.round(getStat(stats, ['gamesPlayed', 'GP'])) || (wins + losses + tiesOrOt);
                const winPct = gamesPlayed > 0
                    ? Number(((wins + tiesOrOt * 0.5) / gamesPlayed).toFixed(3))
                    : 0;

                out.push({
                    id: t.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    abbr: t.abbreviation || name.slice(0, 3).toUpperCase(),
                    name,
                    conference: confName || currentConf,
                    wins,
                    losses,
                    ties: tiesOrOt,
                    points: points || (league === 'nhl' ? wins * 2 + tiesOrOt : (league === 'mls' || league === 'nwsl' ? wins * 3 + tiesOrOt : 0)),
                    gamesPlayed,
                    gamesLeft: Math.max(0, totalGames - gamesPlayed),
                    winPct
                });
            });
        }

        if (Array.isArray(node.children)) {
            node.children.forEach(child => walkNode(child, child.name || confName));
        }
    }

    walkNode(raw, '');
    return out;
}

function formatOddsApiGames(events, league) {
    if (!Array.isArray(events)) return [];
    const games = [];

    for (const ev of events.slice(0, 12)) {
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

    for (const ev of events.slice(0, 10)) {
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
    return Math.max(-1000, Math.min(1000, rounded));
}

function jsonResponse(payload, status, headers) {
    return new Response(JSON.stringify(payload), { status, headers });
}
