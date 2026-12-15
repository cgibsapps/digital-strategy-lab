import {
    resolvePasswordConfig,
    verifySessionCookie,
    jsonResp
} from './_parlayAuthHelper.js';

/**
 * Auth-gated Placed Ticket Vault & Bonus Bet Budget persistence in PARLAY_KV.
 * Syncs logged tickets seamlessly across phone & laptop.
 * If PARLAY_KV is not bound locally, returns kvConfigured: false so the client uses localStorage cleanly.
 */

const VAULT_KV_KEY = 'upe-ticket-vault-v1';
const MAX_TICKETS = 250;

function defaultVault() {
    return {
        budgetTotal: 20.0,
        defaultStake: 0.09,
        updatedAt: new Date().toISOString(),
        tickets: []
    };
}

async function readVault(kv) {
    if (!kv) return null;
    try {
        const raw = await kv.get(VAULT_KV_KEY);
        if (!raw) return defaultVault();
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.tickets)) parsed.tickets = [];
        return parsed;
    } catch {
        return defaultVault();
    }
}

async function writeVault(kv, vault) {
    if (!kv) return false;
    vault.updatedAt = new Date().toISOString();
    vault.tickets = (vault.tickets || []).slice(0, MAX_TICKETS);
    await kv.put(VAULT_KV_KEY, JSON.stringify(vault));
    return true;
}

export async function onRequest(context) {
    const { request, env } = context;
    const method = request.method.toUpperCase();

    if (method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: { 'Allow': 'GET, POST, PUT, PATCH, DELETE, OPTIONS' } });
    }

    const cfg = resolvePasswordConfig(env, request);
    const authed = cfg.password ? await verifySessionCookie(request, cfg.password) : false;
    if (!authed) {
        return jsonResp({ error: 'UNAUTHORIZED // SESSION REQUIRED' }, 401);
    }

    const kv = env?.PARLAY_KV || null;
    if (!kv) {
        return jsonResp({
            kvConfigured: false,
            ...defaultVault()
        }, 200);
    }

    if (method === 'GET') {
        const vault = await readVault(kv);
        return jsonResp({ kvConfigured: true, ...vault }, 200);
    }

    let body = {};
    try {
        body = await request.json();
    } catch {
        return jsonResp({ error: 'Malformed JSON body' }, 400);
    }

    const vault = await readVault(kv);

    // PUT replaces full vault (used after batch score auto-grading or budget update)
    if (method === 'PUT') {
        if (Number.isFinite(Number(body.budgetTotal)) && Number(body.budgetTotal) >= 0) {
            vault.budgetTotal = Number(Number(body.budgetTotal).toFixed(2));
        }
        if (Number.isFinite(Number(body.defaultStake)) && Number(body.defaultStake) > 0) {
            vault.defaultStake = Number(Number(body.defaultStake).toFixed(2));
        }
        if (Array.isArray(body.tickets)) {
            vault.tickets = body.tickets.slice(0, MAX_TICKETS);
        }
        await writeVault(kv, vault);
        return jsonResp({ kvConfigured: true, ...vault }, 200);
    }

    // POST adds 1 ticket or an array of tickets
    if (method === 'POST') {
        const incoming = Array.isArray(body.tickets) ? body.tickets : (body.ticket ? [body.ticket] : []);
        const existingIds = new Set(vault.tickets.map(t => t.id));
        let added = 0;
        for (const t of incoming) {
            if (!t || !t.id || existingIds.has(t.id)) continue;
            vault.tickets.unshift(t);
            existingIds.add(t.id);
            added++;
        }
        await writeVault(kv, vault);
        return jsonResp({ kvConfigured: true, added, ...vault }, 200);
    }

    // PATCH updates a single ticket or budget
    if (method === 'PATCH') {
        if (Number.isFinite(Number(body.budgetTotal))) {
            vault.budgetTotal = Number(Number(body.budgetTotal).toFixed(2));
        }
        if (body.ticketId && body.patch && typeof body.patch === 'object') {
            vault.tickets = vault.tickets.map(t => t.id === body.ticketId ? { ...t, ...body.patch } : t);
        }
        await writeVault(kv, vault);
        return jsonResp({ kvConfigured: true, ...vault }, 200);
    }

    // DELETE removes a single ticket or clears settled/all tickets
    if (method === 'DELETE') {
        if (body.clearAll) {
            vault.tickets = [];
        } else if (body.clearSettled) {
            vault.tickets = vault.tickets.filter(t => t.status === 'open');
        } else if (body.ticketId) {
            vault.tickets = vault.tickets.filter(t => t.id !== body.ticketId);
        }
        await writeVault(kv, vault);
        return jsonResp({ kvConfigured: true, ...vault }, 200);
    }

    return jsonResp({ error: 'Method Not Allowed' }, 405);
}
