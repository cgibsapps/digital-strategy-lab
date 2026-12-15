/**
 * Placed Ticket Vault & Free ESPN Live Score Auto-Grader Service.
 * Persists tickets + Bonus Bet budget to PARLAY_KV via /api/parlay-tickets (cross-device sync),
 * with seamless localStorage mirroring for offline/local-dev reliability.
 */

const LS_KEY = 'upe_ticket_vault_v1';

function readLocal() {
    try {
        const raw = localStorage.getItem(LS_KEY);
        if (!raw) return { budgetTotal: 20.0, defaultStake: 0.09, tickets: [] };
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.tickets)) parsed.tickets = [];
        return parsed;
    } catch {
        return { budgetTotal: 20.0, defaultStake: 0.09, tickets: [] };
    }
}

function writeLocal(vault) {
    try {
        localStorage.setItem(LS_KEY, JSON.stringify(vault));
    } catch {
        // Ignore storage quota errors
    }
}

export async function loadTicketVault() {
    const local = readLocal();
    try {
        const res = await fetch('/api/parlay-tickets', {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store'
        });
        if (res.ok) {
            const data = await res.json();
            if (data.kvConfigured) {
                const vault = {
                    kvConfigured: true,
                    budgetTotal: Number(data.budgetTotal ?? 20.0),
                    defaultStake: Number(data.defaultStake ?? 0.09),
                    tickets: Array.isArray(data.tickets) ? data.tickets : []
                };
                writeLocal(vault);
                return vault;
            }
        }
    } catch {
        // Fall back to local
    }
    return { kvConfigured: false, ...local };
}

export async function saveTicketVault(vault) {
    const clean = {
        budgetTotal: Number(Number(vault.budgetTotal ?? 20.0).toFixed(2)),
        defaultStake: Number(Number(vault.defaultStake ?? 0.09).toFixed(2)),
        tickets: Array.isArray(vault.tickets) ? vault.tickets : []
    };
    writeLocal(clean);

    try {
        const res = await fetch('/api/parlay-tickets', {
            method: 'PUT',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(clean)
        });
        if (res.ok) {
            const data = await res.json();
            return { kvConfigured: Boolean(data.kvConfigured), ...clean };
        }
    } catch {
        // Local backup already saved
    }
    return { kvConfigured: false, ...clean };
}

export function recomputeTicketStatus(ticket) {
    if (ticket.status === 'cashed_out') return ticket;
    const legs = ticket.legs || [];
    if (legs.some(l => l.status === 'loss')) {
        return { ...ticket, status: 'lost' };
    }
    if (legs.length > 0 && legs.every(l => l.status === 'win' || l.status === 'push')) {
        return { ...ticket, status: 'won' };
    }
    return { ...ticket, status: 'open' };
}

/**
 * Calls /api/parlay-scores (0 Odds API credits — keyless ESPN scoreboards)
 * and auto-grades all matching legs on open tickets!
 */
export async function syncLiveTicketScores(tickets) {
    const openTickets = tickets.filter(t => t.status === 'open');
    const uniqueLegsMap = new Map();

    for (const t of openTickets) {
        for (const l of (t.legs || [])) {
            if (l.status === 'win' || l.status === 'loss' || l.status === 'push' || l.isManual || l.sideKey === 'custom') continue;
            const lookupKey = l.espnEventId ? `ev:${l.espnEventId}` : `gm:${l.gameId}`;
            if (!uniqueLegsMap.has(lookupKey)) {
                uniqueLegsMap.set(lookupKey, {
                    lookupKey,
                    gameId: l.gameId,
                    sport: l.sport,
                    espnEventId: l.espnEventId || null,
                    espnSport: l.espnSport || null,
                    espnLeague: l.espnLeague || null,
                    homeTeam: l.homeTeam || '',
                    awayTeam: l.awayTeam || '',
                    commenceTime: l.commenceTime || ''
                });
            }
        }
    }

    const reqLegs = Array.from(uniqueLegsMap.values());
    if (!reqLegs.length) {
        return { updatedCount: 0, matchedGames: 0, tickets };
    }

    const res = await fetch('/api/parlay-scores', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ legs: reqLegs })
    });

    if (!res.ok) {
        throw new Error(`Score sync failed (HTTP ${res.status})`);
    }

    const data = await res.json();
    const scoreMap = data.results || {};
    let updatedLegs = 0;

    const updatedTickets = tickets.map(ticket => {
        if (ticket.status !== 'open') return ticket;
        const newLegs = (ticket.legs || []).map(leg => {
            const lookupKey = leg.espnEventId ? `ev:${leg.espnEventId}` : `gm:${leg.gameId}`;
            const hit = scoreMap[lookupKey];
            if (leg.isManual || leg.sideKey === 'custom' || !hit) return leg;

            let nextStatus = leg.status;
            if (hit.state === 'in') {
                nextStatus = 'live';
            } else if (hit.state === 'post' && hit.winnerSide) {
                nextStatus = hit.winnerSide === leg.sideKey ? 'win' : 'loss';
            }

            if (nextStatus !== leg.status || hit.scoreLine !== leg.liveScoreLine) {
                updatedLegs++;
            }
            return {
                ...leg,
                status: nextStatus,
                liveScoreLine: hit.scoreLine || leg.liveScoreLine || ''
            };
        });

        return recomputeTicketStatus({ ...ticket, legs: newLegs });
    });

    return {
        updatedCount: updatedLegs,
        matchedGames: data.matchedCount || 0,
        syncedAt: data.syncedAt,
        tickets: updatedTickets
    };
}
