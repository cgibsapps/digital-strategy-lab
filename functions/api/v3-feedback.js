/**
 * Cloudflare Pages Edge Function — The Pairing Engine v3 Closed-Loop Feedback Logger
 * Route: POST /api/v3-feedback
 * Privacy: Zero PII, zero user IDs, zero IP addresses — logs aggregate anonymized item counts only.
 *
 * Optional Binding:
 *   env.PAIRING_V3_DB (Cloudflare D1 database initialized with docs/pairing-v3-d1-schema.sql)
 */

import { jsonResponse, normalizeText } from './_pairingCatalogs.js';

const VALID_ACTIONS = new Set(['positive', 'negative', 'pivot', 'save', 'play', 'impression']);

export async function onRequestPost(context) {
    let body = null;
    try {
        body = await context.request.json();
    } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400);
    }

    const seedKey = normalizeText(body?.seedKey || '').replace(/\s+/g, '-').slice(0, 80);
    const candidateId = String(body?.candidateId || '').trim().slice(0, 80);
    const candidateTitle = String(body?.candidateTitle || '').trim().slice(0, 120);
    const candidateMed = ['book', 'film', 'music'].includes(body?.candidateMed) ? body.candidateMed : 'music';
    const lens = ['echo', 'counterpoint', 'lineage'].includes(body?.lens) ? body.lens : 'echo';
    const action = String(body?.action || '').trim().toLowerCase();

    if (!seedKey || !candidateId || !VALID_ACTIONS.has(action)) {
        return jsonResponse({ ok: false, error: 'Missing seedKey, candidateId, or valid action.' }, 400);
    }

    const db = context.env?.PAIRING_V3_DB;
    if (!db) {
        return jsonResponse({
            ok: true,
            persisted: false,
            mode: 'session-only',
            message: 'Session Rocchio vector updated (bind PAIRING_V3_DB in Cloudflare D1 to persist global crowd learning).'
        });
    }

    const inc = {
        imp: action === 'impression' ? 1 : 0,
        pos: action === 'positive' ? 1 : 0,
        neg: action === 'negative' ? 1 : 0,
        piv: action === 'pivot' ? 1 : 0,
        sav: action === 'save' ? 1 : 0,
        ply: action === 'play' ? 1 : 0
    };

    try {
        await db.batch([
            db.prepare(`
                INSERT INTO pairing_v3_feedback
                    (seed_key, candidate_id, candidate_title, candidate_med, lens, impressions, positive_clicks, negative_clicks, pivots, saves, plays, updated_at)
                VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, datetime('now'))
                ON CONFLICT(seed_key, candidate_id, lens) DO UPDATE SET
                    impressions     = impressions     + excluded.impressions,
                    positive_clicks = positive_clicks + excluded.positive_clicks,
                    negative_clicks = negative_clicks + excluded.negative_clicks,
                    pivots          = pivots          + excluded.pivots,
                    saves           = saves           + excluded.saves,
                    plays           = plays           + excluded.plays,
                    updated_at      = datetime('now')
            `).bind(seedKey, candidateId, candidateTitle || candidateId, candidateMed, lens, inc.imp, inc.pos, inc.neg, inc.piv, inc.sav, inc.ply),

            db.prepare(`
                INSERT INTO pairing_v3_item_stats
                    (candidate_id, candidate_med, total_impressions, total_positive, total_negative, updated_at)
                VALUES (?1, ?2, ?3, ?4, ?5, datetime('now'))
                ON CONFLICT(candidate_id) DO UPDATE SET
                    total_impressions = total_impressions + excluded.total_impressions,
                    total_positive    = total_positive    + excluded.total_positive,
                    total_negative    = total_negative    + excluded.total_negative,
                    updated_at        = datetime('now')
            `).bind(candidateId, candidateMed, inc.imp, inc.pos + inc.piv + inc.sav, inc.neg)
        ]);

        return jsonResponse({ ok: true, persisted: true, mode: 'd1-global', action });
    } catch (err) {
        return jsonResponse({
            ok: true,
            persisted: false,
            mode: 'd1-error-fallback',
            warning: String(err?.message || err).slice(0, 120)
        });
    }
}
