/**
 * Stampbook Stage 2 — Optional Cloudflare Pages Function (`/api/stampbook-lists`)
 *
 * TO ACTIVATE GLOBAL "USER-CREATED" COMMUNITY LISTS LATER:
 * 1. Create a D1 database in Cloudflare (`stampbook-db`) and run `docs/stampbook-d1-schema.sql`.
 * 2. Bind it in Cloudflare Pages -> Settings -> Bindings as `STAMPBOOK_DB`.
 * 3. Copy this file to `functions/api/stampbook-lists.js` and push to GitHub.
 * 4. Stampbook's `StorageAdapter` will auto-detect the live endpoint on load and
 *    flip its badge from "Local Mode (D1-Ready)" to green "Live Cloud Sync (Cloudflare D1)".
 */

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    });
}

export async function onRequestGet(context) {
    const { request, env } = context;
    const url = new URL(request.url);
    const db = env?.STAMPBOOK_DB;

    if (url.searchParams.get('health') === '1') {
        if (!db) {
            return jsonResponse({ ok: true, d1Bound: false, schemaReady: false });
        }
        try {
            await db.prepare('SELECT 1 FROM stampbook_public_lists LIMIT 1').all();
            return jsonResponse({ ok: true, d1Bound: true, schemaReady: true });
        } catch {
            return jsonResponse({ ok: true, d1Bound: true, schemaReady: false });
        }
    }

    if (!db) {
        return jsonResponse({ ok: false, error: 'STAMPBOOK_DB binding not configured', lists: [] }, 503);
    }

    try {
        const { results } = await db
            .prepare('SELECT id, title, category, icon, creator, description, items_json, created_at FROM stampbook_public_lists ORDER BY created_at DESC LIMIT 100')
            .all();

        const lists = (results || []).map(row => ({
            id: row.id,
            title: row.title,
            category: row.category,
            icon: row.icon,
            creator: row.creator,
            description: row.description,
            visibility: 'public',
            createdAt: String(row.created_at || '').slice(0, 10),
            items: JSON.parse(row.items_json || '[]')
        }));

        return jsonResponse({ ok: true, lists });
    } catch (err) {
        return jsonResponse({ ok: false, error: err.message || 'Query failed', lists: [] }, 500);
    }
}

export async function onRequestPost(context) {
    const { request, env } = context;
    const db = env?.STAMPBOOK_DB;
    if (!db) {
        return jsonResponse({ ok: false, error: 'STAMPBOOK_DB binding not configured' }, 503);
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON payload' }, 400);
    }

    const title = String(body?.title || '').trim().slice(0, 80);
    const items = Array.isArray(body?.items) ? body.items.slice(0, 100) : [];
    if (!title || !items.length) {
        return jsonResponse({ ok: false, error: 'Title and at least 1 stop are required.' }, 400);
    }

    const id = `d1pub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const category = String(body?.category || 'Personal Goal').slice(0, 40);
    const icon = String(body?.icon || '📌').slice(0, 8);
    const creator = String(body?.creator || '@traveler').trim().slice(0, 32) || '@traveler';
    const description = String(body?.description || '').trim().slice(0, 220);

    try {
        await db.prepare(
            `INSERT INTO stampbook_public_lists (id, title, category, icon, creator, description, items_json)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(id, title, category, icon, creator, description, JSON.stringify(items)).run();

        return jsonResponse({
            ok: true,
            list: {
                id,
                title,
                category,
                icon,
                creator,
                description,
                visibility: 'public',
                isOwnedByUser: true,
                createdAt: new Date().toISOString().slice(0, 10),
                items
            }
        }, 201);
    } catch (err) {
        return jsonResponse({ ok: false, error: err.message || 'Insert failed' }, 500);
    }
}
