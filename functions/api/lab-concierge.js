/**
 * Digital Strategy Lab — Semantic Concierge Reranker (/api/lab-concierge)
 *
 * Accepts a visitor's free-form sentence (problem, job skill, mood, or curiosity)
 * plus up to 36 short candidate passages from the client registry, and ranks them
 * via Cloudflare Workers AI (@cf/baai/bge-reranker-base) in ~200–400ms at $0 cost.
 * Falls back gracefully with HTTP 200 { mode: 'fallback', scores: [] } if env.AI
 * is unavailable (e.g., local static dev server).
 */

const RERANK_MODEL = '@cf/baai/bge-reranker-base';
const MAX_CANDIDATES = 36;
const MAX_TEXT_CHARS = 380;

function jsonResponse(body, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    });
}

function withTimeout(promise, ms) {
    return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
    ]);
}

export async function onRequestPost(context) {
    const { request, env } = context;

    let payload;
    try {
        payload = await request.json();
    } catch {
        return jsonResponse({ mode: 'fallback', error: 'Invalid JSON body', scores: [] }, 400);
    }

    const query = String(payload?.query || '').trim().slice(0, 280);
    const rawCandidates = Array.isArray(payload?.candidates) ? payload.candidates : [];

    if (!query || !rawCandidates.length) {
        return jsonResponse({ mode: 'fallback', scores: [] }, 200);
    }

    if (!env || !env.AI || typeof env.AI.run !== 'function') {
        return jsonResponse({ mode: 'fallback', reason: 'no-ai-binding', scores: [] }, 200);
    }

    const candidates = rawCandidates.slice(0, MAX_CANDIDATES).map((c, idx) => ({
        id: String(c?.id || idx),
        text: String(c?.text || '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT_CHARS)
    })).filter(c => c.text.length > 0);

    if (!candidates.length) {
        return jsonResponse({ mode: 'fallback', scores: [] }, 200);
    }

    try {
        const aiRes = await withTimeout(
            env.AI.run(RERANK_MODEL, {
                query,
                contexts: candidates.map(c => ({ text: c.text }))
            }),
            3800
        );

        const rawList = Array.isArray(aiRes?.response)
            ? aiRes.response
            : Array.isArray(aiRes?.data)
                ? aiRes.data
                : Array.isArray(aiRes)
                    ? aiRes
                    : [];

        const scores = rawList
            .map(item => {
                const idx = Number(item?.id ?? item?.index);
                const score = Number(item?.score ?? 0);
                if (!Number.isInteger(idx) || idx < 0 || idx >= candidates.length) return null;
                return { id: candidates[idx].id, score };
            })
            .filter(Boolean)
            .sort((a, b) => b.score - a.score);

        return jsonResponse({
            mode: scores.length ? 'neural-rerank' : 'fallback',
            model: RERANK_MODEL,
            scores
        }, 200);
    } catch (err) {
        return jsonResponse({
            mode: 'fallback',
            reason: err?.message || 'rerank-error',
            scores: []
        }, 200);
    }
}

export async function onRequestGet() {
    return jsonResponse({
        ok: true,
        endpoint: '/api/lab-concierge',
        usage: 'POST { query: string, candidates: [{ id, text }] }'
    }, 200);
}
