/**
 * /api/macro-scorecard
 * Cross-device storage for your Prediction Scorecard & Watchlist Notes in MACRO_KV.
 * Falls back gracefully to browser localStorage when MACRO_KV is not bound.
 */
import { verifyMacroSession, jsonResponse } from './_macroAuthHelper.js';

const KV_KEY = 'mce_prediction_scorecard_v1';

export async function onRequestGet({ request, env }) {
    const auth = await verifyMacroSession(request, env);
    if (!auth.authenticated) {
        return jsonResponse({ unauthorized: true }, 401);
    }
    const kv = env?.MACRO_KV;
    if (!kv) {
        return jsonResponse({ kvConfigured: false, predictions: null });
    }
    try {
        const stored = await kv.get(KV_KEY, 'json');
        return jsonResponse({ kvConfigured: true, predictions: stored?.predictions || null });
    } catch {
        return jsonResponse({ kvConfigured: true, predictions: null });
    }
}

export async function onRequestPost({ request, env }) {
    const auth = await verifyMacroSession(request, env);
    if (!auth.authenticated) {
        return jsonResponse({ unauthorized: true }, 401);
    }
    let body = {};
    try {
        body = await request.json();
    } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON.' }, 400);
    }
    const predictions = Array.isArray(body.predictions) ? body.predictions.slice(0, 100) : [];
    const kv = env?.MACRO_KV;
    if (!kv) {
        return jsonResponse({ ok: true, kvConfigured: false });
    }
    try {
        await kv.put(KV_KEY, JSON.stringify({ updatedAt: new Date().toISOString(), predictions }));
        return jsonResponse({ ok: true, kvConfigured: true });
    } catch (err) {
        return jsonResponse({ ok: false, kvConfigured: true, error: err.message }, 500);
    }
}
