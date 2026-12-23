/**
 * Stampbook Stage 2 — Cloudflare Pages Function + D1 Community Directory API
 * Endpoint: /api/stampbook-lists
 *
 * Free Stage 2 Capabilities ($0/month on Cloudflare D1 Free Tier):
 *  - GET    ?health=1              : Live health check (auto-flips UI badge to Live Cloud Sync)
 *  - GET    ?id=sb_...             : Fetch a single public list for clean short share links (?list=sb_...)
 *  - GET    ?theme=...&sort=...    : Global Community Hub directory (trending | adopted | upvoted | newest)
 *  - POST                          : Publish a Public ("User-Created") list with salted SHA-256 4-digit Edit PIN,
 *                                    profanity/spam guardrails, and zero-PII hashed-IP hourly rate limiting
 *  - PUT    ?id=sb_...             : Author Edit-PIN (or optional STAMPBOOK_ADMIN_KEY) verified update
 *  - DELETE ?id=sb_...             : Author Edit-PIN (or optional STAMPBOOK_ADMIN_KEY) verified delete
 *  - PATCH  ?id=sb_...             : Live global engagement counters (adopt/unadopt, upvote/unupvote, report/auto-hide)
 *
 * Privacy Boundary:
 *  Personal stamps, memories, wishlists, and Private lists NEVER touch this endpoint.
 */

const ALLOWED_THEMES = new Set([
    'Geography',
    'Attractions',
    'Nature',
    'Sports',
    'Culture',
    'Journeys',
    'Personal Goal'
]);

const MAX_PUBLISH_PER_HOUR = 8;
const AUTO_HIDE_REPORT_THRESHOLD = 3;

// Lightweight spam & profanity guardrail (blocks blatant abuse & URL spam without heavy dependencies)
const SPAM_URL_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(ru|cn|xyz|top|click|loan|gq)\b)/i;
const BLOCKED_TERMS_RE = /\b(f+u+c+k+|s+h+i+t+h+e+a+d+|b+i+t+c+h+|c+u+n+t+|n+i+g+g+[ae]+r?|f+a+g+g?o+t+|k+i+k+e+|c+h+i+n+k+|s+p+i+c+|r+e+t+a+r+d+|p+o+r+n+|x+x+x+|v+i+a+g+r+a+|c+a+s+i+n+o+\s*b+o+n+u+s+|c+r+y+p+t+o+\s*g+i+v+e+a+w+a+y+)\b/i;

function jsonResp(payload, status = 200) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    });
}

function bytesToHex(buf) {
    return Array.from(new Uint8Array(buf))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

async function sha256Hex(input) {
    const data = new TextEncoder().encode(String(input));
    const digest = await crypto.subtle.digest('SHA-256', data);
    return bytesToHex(digest);
}

function generateShortId(prefix = 'sb_') {
    const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    let out = prefix;
    for (let i = 0; i < bytes.length; i++) {
        out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
}

function generateSalt() {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return bytesToHex(bytes);
}

async function hashPin(pin, salt) {
    return sha256Hex(`${salt}:stampbook_pin_v2:${pin}`);
}

async function getDailyActorHash(request, scope = 'global') {
    const ip = request.headers.get('CF-Connecting-IP')
        || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim()
        || 'local-dev';
    const dayKey = new Date().toISOString().slice(0, 10);
    return sha256Hex(`sb-actor:${scope}:${dayKey}:${ip}`);
}

async function getHourlyRateBucket(request, action = 'publish') {
    const ip = request.headers.get('CF-Connecting-IP')
        || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim()
        || 'local-dev';
    const hourKey = new Date().toISOString().slice(0, 13); // YYYY-MM-DDTHH
    const hash = await sha256Hex(`sb-rate:${action}:${hourKey}:${ip}`);
    return `${action}:${hourKey}:${hash.slice(0, 24)}`;
}

function containsAbuseOrSpam(text) {
    const s = String(text || '');
    return SPAM_URL_RE.test(s) || BLOCKED_TERMS_RE.test(s);
}

function sanitizeItems(rawItems) {
    if (!Array.isArray(rawItems)) return [];
    const cleaned = [];
    const seen = new Set();
    for (const raw of rawItems.slice(0, 100)) {
        if (!raw || typeof raw !== 'object') continue;
        const label = String(raw.label || '').trim().slice(0, 80);
        if (!label) continue;
        const placeId = raw.placeId ? String(raw.placeId).trim().slice(0, 80) : null;
        const id = placeId || String(raw.id || `custom-${cleaned.length + 1}`).trim().slice(0, 80);
        const dedupeKey = placeId || label.toLowerCase();
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        cleaned.push({
            id,
            placeId,
            label,
            region: String(raw.region || 'Custom').trim().slice(0, 32)
        });
    }
    return cleaned;
}

function sanitizeListPayload(body) {
    const title = String(body?.title || '').trim().slice(0, 80);
    const themeRaw = String(body?.theme || body?.category || 'Personal Goal').trim();
    const theme = ALLOWED_THEMES.has(themeRaw) ? themeRaw : 'Personal Goal';
    const icon = String(body?.icon || '📌').trim().slice(0, 8) || '📌';
    let creator = String(body?.creator || '@traveler').trim().slice(0, 28) || '@traveler';
    if (!creator.startsWith('@')) creator = `@${creator}`;
    creator = creator.replace(/[^a-zA-Z0-9_@.-]/g, '').slice(0, 28) || '@traveler';
    const description = String(body?.description || '').trim().slice(0, 220);
    const items = sanitizeItems(body?.items);

    if (title.length < 3) {
        return { error: 'List title must be at least 3 characters.' };
    }
    if (!items.length) {
        return { error: 'Add at least 1 stop before publishing a public list.' };
    }

    const fullCheckText = `${title} ${creator} ${description} ${items.map(i => i.label).join(' ')}`;
    if (containsAbuseOrSpam(fullCheckText)) {
        return { error: 'Public lists cannot contain links/URLs or restricted language. Please edit and try again.' };
    }

    return { title, theme, icon, creator, description, items };
}

function rowToClientList(row) {
    let items = [];
    try {
        items = JSON.parse(row.items_json || '[]');
    } catch {
        items = [];
    }
    return {
        id: row.id,
        title: row.title,
        theme: row.theme || 'Personal Goal',
        category: row.theme || 'Personal Goal',
        icon: row.icon || '📌',
        creator: row.creator || '@traveler',
        description: row.description || '',
        visibility: 'public',
        storageSource: 'd1',
        hasEditPin: Boolean(row.edit_pin_hash),
        adoptionsCount: Number(row.adoptions_count || 0),
        upvotesCount: Number(row.upvotes_count || 0),
        createdAt: String(row.created_at || '').slice(0, 10),
        updatedAt: String(row.updated_at || row.created_at || '').slice(0, 10),
        items
    };
}

function isAdminAuthorized(request, env) {
    const adminSecret = String(env?.STAMPBOOK_ADMIN_KEY || '').trim();
    if (!adminSecret) return false;
    const provided = String(request.headers.get('X-Stampbook-Admin') || '').trim();
    return Boolean(provided && provided === adminSecret);
}

async function verifyEditPinOrAdmin(request, env, row, providedPin) {
    if (isAdminAuthorized(request, env)) return true;
    const pin = String(providedPin || '').trim();
    if (!row.edit_pin_hash) return false;
    if (!/^\d{4}$/.test(pin)) return false;
    const candidate = await hashPin(pin, row.pin_salt || '');
    return candidate === row.edit_pin_hash;
}

async function checkAndIncrementRateLimit(db, bucketKey, maxHits) {
    try {
        const existing = await db
            .prepare('SELECT hit_count FROM stampbook_rate_limits WHERE bucket_key = ?')
            .bind(bucketKey)
            .first();
        if (existing && Number(existing.hit_count) >= maxHits) {
            return { allowed: false, count: Number(existing.hit_count) };
        }
        if (existing) {
            await db
                .prepare("UPDATE stampbook_rate_limits SET hit_count = hit_count + 1, updated_at = datetime('now') WHERE bucket_key = ?")
                .bind(bucketKey)
                .run();
            return { allowed: true, count: Number(existing.hit_count) + 1 };
        }
        await db
            .prepare('INSERT INTO stampbook_rate_limits (bucket_key, hit_count) VALUES (?, 1)')
            .bind(bucketKey)
            .run();
        return { allowed: true, count: 1 };
    } catch {
        // Fail open if optional rate-limit table hasn't been created yet
        return { allowed: true, count: 1 };
    }
}

export async function onRequest(context) {
    const { request, env } = context;
    const method = request.method.toUpperCase();

    if (method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: {
                Allow: 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
            }
        });
    }

    const url = new URL(request.url);
    const db = env?.STAMPBOOK_DB;

    // ------------------------------------------------------------------------
    // 1. Live Health Probe (?health=1)
    // ------------------------------------------------------------------------
    if (method === 'GET' && url.searchParams.get('health') === '1') {
        if (!db) {
            return jsonResp({
                ok: true,
                d1Bound: false,
                schemaReady: false,
                localFallback: true,
                reason: 'STAMPBOOK_DB binding not configured on this deployment yet.'
            }, 200);
        }
        try {
            const countRow = await db
                .prepare("SELECT COUNT(*) AS cnt FROM stampbook_public_lists WHERE status = 'active'")
                .first();
            // Also verify upgraded Stage 2 columns exist
            await db
                .prepare('SELECT theme, pin_salt, upvotes_count, reports_count FROM stampbook_public_lists LIMIT 1')
                .all();
            return jsonResp({
                ok: true,
                d1Bound: true,
                schemaReady: true,
                localFallback: false,
                publicCount: Number(countRow?.cnt || 0),
                features: ['global-community', 'author-edit-pin', 'upvotes', 'adoptions', 'short-links', 'flag-moderation']
            }, 200);
        } catch (err) {
            return jsonResp({
                ok: true,
                d1Bound: true,
                schemaReady: false,
                localFallback: true,
                reason: 'STAMPBOOK_DB is bound, but Stage 2 schema SQL needs to be executed (docs/stampbook-d1-schema.sql).'
            }, 200);
        }
    }

    if (!db) {
        return jsonResp({
            ok: false,
            localFallback: true,
            error: 'STAMPBOOK_DB binding not configured',
            lists: []
        }, 503);
    }

    // ------------------------------------------------------------------------
    // 2. GET: Single List (?id=...) OR Filtered/Sorted Global Community Directory
    // ------------------------------------------------------------------------
    if (method === 'GET') {
        const singleId = String(url.searchParams.get('id') || '').trim();
        if (singleId) {
            try {
                const row = await db
                    .prepare("SELECT * FROM stampbook_public_lists WHERE id = ? AND status = 'active'")
                    .bind(singleId)
                    .first();
                if (!row) {
                    return jsonResp({ ok: false, error: 'Public list not found or no longer available.' }, 404);
                }
                return jsonResp({ ok: true, list: rowToClientList(row) }, 200);
            } catch (err) {
                return jsonResp({ ok: false, error: err.message || 'Could not load list.' }, 500);
            }
        }

        const theme = String(url.searchParams.get('theme') || 'ALL').trim();
        const sort = String(url.searchParams.get('sort') || 'trending').trim().toLowerCase();
        const q = String(url.searchParams.get('q') || '').trim().toLowerCase();

        const orderByMap = {
            trending: '(upvotes_count * 3 + adoptions_count * 2) DESC, created_at DESC',
            adopted: 'adoptions_count DESC, upvotes_count DESC, created_at DESC',
            upvoted: 'upvotes_count DESC, adoptions_count DESC, created_at DESC',
            newest: 'created_at DESC'
        };
        const orderSql = orderByMap[sort] || orderByMap.trending;

        try {
            let stmt;
            if (theme !== 'ALL' && ALLOWED_THEMES.has(theme)) {
                stmt = db
                    .prepare(`SELECT * FROM stampbook_public_lists WHERE status = 'active' AND theme = ? ORDER BY ${orderSql} LIMIT 120`)
                    .bind(theme);
            } else {
                stmt = db.prepare(`SELECT * FROM stampbook_public_lists WHERE status = 'active' ORDER BY ${orderSql} LIMIT 120`);
            }
            const { results } = await stmt.all();
            let lists = (results || []).map(rowToClientList);

            if (q) {
                lists = lists.filter(l => {
                    const hay = `${l.title} ${l.creator} ${l.description} ${l.theme} ${l.items.map(i => i.label).join(' ')}`.toLowerCase();
                    return hay.includes(q);
                });
            }

            return jsonResp({ ok: true, count: lists.length, lists }, 200);
        } catch (err) {
            return jsonResp({ ok: false, error: err.message || 'Community query failed.', lists: [] }, 500);
        }
    }

    // ------------------------------------------------------------------------
    // 3. POST: Publish a New Public ("User-Created") Bucket List
    // ------------------------------------------------------------------------
    if (method === 'POST') {
        let body;
        try {
            body = await request.json();
        } catch {
            return jsonResp({ ok: false, error: 'Invalid JSON request body.' }, 400);
        }

        const bucket = await getHourlyRateBucket(request, 'publish');
        const rate = await checkAndIncrementRateLimit(db, bucket, MAX_PUBLISH_PER_HOUR);
        if (!rate.allowed) {
            return jsonResp({
                ok: false,
                error: 'Rate limit reached (max 8 public lists per hour). Please wait a little while before publishing another list.'
            }, 429);
        }

        const cleaned = sanitizeListPayload(body);
        if (cleaned.error) {
            return jsonResp({ ok: false, error: cleaned.error }, 400);
        }

        const rawPin = String(body?.editPin || '').trim();
        if (rawPin && !/^\d{4}$/.test(rawPin)) {
            return jsonResp({ ok: false, error: 'Author Edit PIN must be exactly 4 digits (or left blank).' }, 400);
        }

        const id = generateShortId('sb_');
        const pinSalt = rawPin ? generateSalt() : '';
        const editPinHash = rawPin ? await hashPin(rawPin, pinSalt) : '';

        try {
            await db.prepare(
                `INSERT INTO stampbook_public_lists
                 (id, title, theme, icon, creator, description, items_json, pin_salt, edit_pin_hash, adoptions_count, upvotes_count, reports_count, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 'active')`
            ).bind(
                id,
                cleaned.title,
                cleaned.theme,
                cleaned.icon,
                cleaned.creator,
                cleaned.description,
                JSON.stringify(cleaned.items),
                pinSalt,
                editPinHash
            ).run();

            const createdRow = await db
                .prepare('SELECT * FROM stampbook_public_lists WHERE id = ?')
                .bind(id)
                .first();

            return jsonResp({
                ok: true,
                list: {
                    ...rowToClientList(createdRow),
                    isOwnedByUser: true
                }
            }, 201);
        } catch (err) {
            return jsonResp({ ok: false, error: err.message || 'Could not publish list to D1.' }, 500);
        }
    }

    // All remaining methods require ?id=<listId>
    const listId = String(url.searchParams.get('id') || '').trim();
    if (!listId) {
        return jsonResp({ ok: false, error: 'Missing required ?id= parameter.' }, 400);
    }

    const existingRow = await db
        .prepare('SELECT * FROM stampbook_public_lists WHERE id = ?')
        .bind(listId)
        .first();

    if (!existingRow) {
        return jsonResp({ ok: false, error: 'Public list not found.' }, 404);
    }

    // ------------------------------------------------------------------------
    // 4. PUT: Author-PIN-Verified Edit of a Public List
    // ------------------------------------------------------------------------
    if (method === 'PUT') {
        let body;
        try {
            body = await request.json();
        } catch {
            return jsonResp({ ok: false, error: 'Invalid JSON request body.' }, 400);
        }

        const authorized = await verifyEditPinOrAdmin(request, env, existingRow, body?.editPin);
        if (!authorized) {
            return jsonResp({
                ok: false,
                error: existingRow.edit_pin_hash
                    ? 'Incorrect 4-digit Author Edit PIN.'
                    : 'This list was published without an Author Edit PIN and cannot be edited remotely.'
            }, 403);
        }

        const cleaned = sanitizeListPayload(body);
        if (cleaned.error) {
            return jsonResp({ ok: false, error: cleaned.error }, 400);
        }

        try {
            await db.prepare(
                `UPDATE stampbook_public_lists
                 SET title = ?, theme = ?, icon = ?, creator = ?, description = ?, items_json = ?, updated_at = datetime('now')
                 WHERE id = ?`
            ).bind(
                cleaned.title,
                cleaned.theme,
                cleaned.icon,
                cleaned.creator,
                cleaned.description,
                JSON.stringify(cleaned.items),
                listId
            ).run();

            const updatedRow = await db
                .prepare('SELECT * FROM stampbook_public_lists WHERE id = ?')
                .bind(listId)
                .first();

            return jsonResp({ ok: true, list: { ...rowToClientList(updatedRow), isOwnedByUser: true } }, 200);
        } catch (err) {
            return jsonResp({ ok: false, error: err.message || 'Could not update list.' }, 500);
        }
    }

    // ------------------------------------------------------------------------
    // 5. DELETE: Author-PIN-Verified Delete of a Public List
    // ------------------------------------------------------------------------
    if (method === 'DELETE') {
        let body = {};
        try {
            body = await request.json();
        } catch {
            body = {};
        }

        const authorized = await verifyEditPinOrAdmin(request, env, existingRow, body?.editPin);
        if (!authorized) {
            return jsonResp({
                ok: false,
                error: existingRow.edit_pin_hash
                    ? 'Incorrect 4-digit Author Edit PIN.'
                    : 'This list was published without an Author Edit PIN and cannot be deleted remotely.'
            }, 403);
        }

        try {
            await db.prepare('DELETE FROM stampbook_public_lists WHERE id = ?').bind(listId).run();
            await db.prepare('DELETE FROM stampbook_reactions WHERE list_id = ?').bind(listId).run().catch(() => {});
            return jsonResp({ ok: true, deletedId: listId }, 200);
        } catch (err) {
            return jsonResp({ ok: false, error: err.message || 'Could not delete list.' }, 500);
        }
    }

    // ------------------------------------------------------------------------
    // 6. PATCH: Community Adoptions, Upvotes & Self-Moderation Reports
    // ------------------------------------------------------------------------
    if (method === 'PATCH') {
        let body;
        try {
            body = await request.json();
        } catch {
            return jsonResp({ ok: false, error: 'Invalid JSON request body.' }, 400);
        }

        const action = String(body?.action || '').trim().toLowerCase();

        if (action === 'adopt' || action === 'unadopt') {
            const sql = action === 'adopt'
                ? 'UPDATE stampbook_public_lists SET adoptions_count = adoptions_count + 1 WHERE id = ?'
                : 'UPDATE stampbook_public_lists SET adoptions_count = CASE WHEN adoptions_count > 0 THEN adoptions_count - 1 ELSE 0 END WHERE id = ?';
            await db.prepare(sql).bind(listId).run();
            const row = await db.prepare('SELECT adoptions_count, upvotes_count FROM stampbook_public_lists WHERE id = ?').bind(listId).first();
            return jsonResp({
                ok: true,
                adoptionsCount: Number(row?.adoptions_count || 0),
                upvotesCount: Number(row?.upvotes_count || 0)
            }, 200);
        }

        if (action === 'upvote' || action === 'unupvote') {
            const sql = action === 'upvote'
                ? 'UPDATE stampbook_public_lists SET upvotes_count = upvotes_count + 1 WHERE id = ?'
                : 'UPDATE stampbook_public_lists SET upvotes_count = CASE WHEN upvotes_count > 0 THEN upvotes_count - 1 ELSE 0 END WHERE id = ?';
            await db.prepare(sql).bind(listId).run();
            const row = await db.prepare('SELECT adoptions_count, upvotes_count FROM stampbook_public_lists WHERE id = ?').bind(listId).first();
            return jsonResp({
                ok: true,
                adoptionsCount: Number(row?.adoptions_count || 0),
                upvotesCount: Number(row?.upvotes_count || 0)
            }, 200);
        }

        if (action === 'report') {
            const reason = String(body?.reason || 'Inappropriate or spam').trim().slice(0, 120);
            const actorHash = await getDailyActorHash(request, 'report');
            const reactionKey = `${listId}:report:${actorHash.slice(0, 24)}`;

            try {
                const already = await db
                    .prepare('SELECT reaction_key FROM stampbook_reactions WHERE reaction_key = ?')
                    .bind(reactionKey)
                    .first();
                if (already) {
                    return jsonResp({ ok: true, alreadyReported: true, message: 'Already reported — thank you for helping keep the Community Hub clean.' }, 200);
                }

                await db
                    .prepare('INSERT INTO stampbook_reactions (reaction_key, list_id, action, reason) VALUES (?, ?, ?, ?)')
                    .bind(reactionKey, listId, 'report', reason)
                    .run();

                const nextReports = Number(existingRow.reports_count || 0) + 1;
                const nextStatus = nextReports >= AUTO_HIDE_REPORT_THRESHOLD ? 'flagged' : existingRow.status;

                await db
                    .prepare('UPDATE stampbook_public_lists SET reports_count = ?, status = ? WHERE id = ?')
                    .bind(nextReports, nextStatus, listId)
                    .run();

                return jsonResp({
                    ok: true,
                    hidden: nextStatus === 'flagged',
                    message: nextStatus === 'flagged'
                        ? 'Thanks — this list reached the community review threshold and has been hidden from the feed.'
                        : 'Report recorded — thank you for helping keep Stampbook clean.'
                }, 200);
            } catch (err) {
                return jsonResp({ ok: false, error: err.message || 'Could not record report.' }, 500);
            }
        }

        return jsonResp({ ok: false, error: 'Unsupported PATCH action.' }, 400);
    }

    return jsonResp({ ok: false, error: `Method ${method} not allowed.` }, 405);
}
