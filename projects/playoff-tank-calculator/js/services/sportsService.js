import { LEAGUES } from '../data/leaguesData.js';

const ESPN_PATHS = {
    nfl: { sport: 'football', league: 'nfl' },
    nba: { sport: 'basketball', league: 'nba' },
    nhl: { sport: 'hockey', league: 'nhl' },
    mlb: { sport: 'baseball', league: 'mlb' },
    wnba: { sport: 'basketball', league: 'wnba' },
    mls: { sport: 'soccer', league: 'usa.1' },
    nwsl: { sport: 'soccer', league: 'usa.nwsl' }
};

const cache = new Map();

function getStatClient(stats, names) {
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

function parseOverallClient(stats) {
    const overall = (stats || []).find(s => {
        const n = String(s.name || '').toLowerCase();
        const t = String(s.type || '').toLowerCase();
        return n === 'overall' || t === 'total' || n === 'record';
    });
    const text = String(overall?.displayValue || overall?.summary || '').trim();
    const parts = text.split('-').map(p => Number(p));
    if (parts.length >= 2 && parts.every(n => Number.isFinite(n))) {
        return { wins: parts[0], losses: parts[1], ties: parts.length >= 3 ? parts[2] : 0 };
    }
    return null;
}

function parseEspnClientStandings(raw, leagueId, totalGames) {
    const out = [];
    const seen = new Set();

    function walk(node, confName, depth = 0) {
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
                const overall = parseOverallClient(stats);
                const wins = Math.round(getStatClient(stats, ['wins', 'w']) ?? overall?.wins ?? 0);
                const losses = Math.round(getStatClient(stats, ['losses', 'l']) ?? overall?.losses ?? 0);
                const ties = Math.round(getStatClient(stats, ['ties', 'otlosses', 'draws', 't', 'otl', 'd']) ?? overall?.ties ?? 0);
                const gp = Math.round(getStatClient(stats, ['gamesplayed', 'gp']) ?? (wins + losses + ties));
                const pts = Math.round(
                    getStatClient(stats, ['points', 'pts']) ?? (leagueId === 'nhl' ? wins * 2 + ties : (leagueId === 'mls' || leagueId === 'nwsl' ? wins * 3 + ties : 0))
                );

                out.push({
                    id: t.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    abbr: t.abbreviation || name.slice(0, 3).toUpperCase(),
                    name,
                    conference: activeConf,
                    wins,
                    losses,
                    ties,
                    points: pts,
                    gamesPlayed: gp,
                    gamesLeft: Math.max(0, totalGames - gp)
                });
            });
        }

        if (Array.isArray(node.children)) {
            node.children.forEach(child => walk(child, activeConf, depth + 1));
        }
    }

    walk(raw, '', 0);
    return out;
}

export async function fetchLeagueStandings(leagueId, { forceRefresh = false } = {}) {
    const cfg = LEAGUES[leagueId] || LEAGUES.nfl;
    if (!forceRefresh && cache.has(leagueId)) {
        return cache.get(leagueId);
    }

    // Tier 1: Cloudflare Pages Function (/api/sports)
    try {
        const qs = forceRefresh ? '&refresh=1' : '';
        const res = await fetch(`/api/sports?action=standings&league=${encodeURIComponent(leagueId)}${qs}`);
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.teams) && data.teams.length >= 8) {
                const payload = {
                    teams: data.teams,
                    sourceLabel: 'Live ESPN Standings (/api/sports)',
                    sourceMode: 'live',
                    fetchedAt: data.fetchedAt || new Date().toISOString()
                };
                cache.set(leagueId, payload);
                return payload;
            }
        }
    } catch {
        // Proceed to Tier 2 browser-direct CORS fetch
    }

    // Tier 2: Direct Browser CORS Fetch to ESPN Public Standings API
    const meta = ESPN_PATHS[leagueId];
    if (meta) {
        const directUrls = [
            `https://site.api.espn.com/apis/v2/sports/${meta.sport}/${meta.league}/standings`,
            `https://site.web.api.espn.com/apis/v2/sports/${meta.sport}/${meta.league}/standings?region=us&lang=en&contentorigin=espn`
        ];
        for (const url of directUrls) {
            try {
                const res = await fetch(url, { headers: { Accept: 'application/json' } });
                if (!res.ok) continue;
                const raw = await res.json();
                const parsed = parseEspnClientStandings(raw, leagueId, cfg.totalGames);
                if (parsed.length >= 8) {
                    const payload = {
                        teams: parsed,
                        sourceLabel: 'Live ESPN Standings (Direct Browser Feed)',
                        sourceMode: 'live',
                        fetchedAt: new Date().toISOString()
                    };
                    cache.set(leagueId, payload);
                    return payload;
                }
            } catch {
                // Try next URL
            }
        }
    }

    // Tier 3: Clearly flagged hardcoded offline fallback
    return {
        teams: cfg.sampleTeams.map(t => ({ ...t })),
        sourceLabel: 'Hardcoded Reference Standings (Live API Unavailable)',
        sourceMode: 'fallback',
        fetchedAt: ''
    };
}
