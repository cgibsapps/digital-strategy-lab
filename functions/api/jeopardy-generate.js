/**
 * Cloudflare Pages Function: /api/jeopardy-generate
 *
 * Uses existing free Cloudflare Workers AI binding (env.AI) to generate
 * a fresh 60 clue Jeopardy board + Final Jeopardy from 12 selected categories
 * (scaled across Easy, Medium, and Hard difficulty designations).
 *
 * Runs Round 1 (6 categories) and Round 2 (6 categories + Final) in parallel
 * so full boards generate in just a few seconds.
 */

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    });
}

function extractJsonObject(raw) {
    const str = String(raw || '').trim();
    const first = str.indexOf('{');
    const last = str.lastIndexOf('}');
    if (first === -1 || last === -1 || last <= first) return null;
    try {
        return JSON.parse(str.slice(first, last + 1));
    } catch {
        return null;
    }
}

async function callWorkersAi(ai, systemPrompt, userPrompt) {
    const models = [
        '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
        '@cf/meta/llama-3.1-8b-instruct-fp8'
    ];
    for (const model of models) {
        try {
            const res = await ai.run(model, {
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                max_tokens: 3200,
                temperature: 0.65
            });
            const text = typeof res?.response === 'string'
                ? res.response
                : JSON.stringify(res?.response || '');
            const parsed = extractJsonObject(text);
            if (parsed) return { ok: true, model, data: parsed };
        } catch {
            // Try fallback model
        }
    }
    return { ok: false, model: null, data: null };
}

function buildRoundPrompt(roundNum, cats, values, includeFinal) {
    const catList = cats.map((c, i) =>
        `${i + 1}. "${c.title}" (Difficulty: ${c.difficulty}, Topic: ${c.topic}${c.hint ? `, Angle: ${c.hint}` : ''})`
    ).join('\n');

    const finalNote = includeFinal
        ? '\nAlso include a "finalJeopardy" object: {"category":"...","question":"...","answer":"What is ...?"} that is a clever, fair championship clue.'
        : '';

    return `Generate Round ${roundNum} of a Jeopardy trivia game for these exact 6 categories:
${catList}

Rules:
- Each category MUST have exactly 5 clues in ascending order of difficulty matching dollar values ${values.join(', ')}.
- Honor each category's Difficulty label (Easy = accessible crowd pleaser, Medium = smart pub trivia, Hard = tournament level).
- Write authentic, factual, concise Jeopardy clues (1 to 2 sentences max, no spoilers of the answer inside the clue).
- Phrase every answer in classic question form ("What is ...?", "Who is ...?", "Where is ...?").
- Return ONLY valid JSON matching:
{"categories":[{"title":"EXACT CATEGORY TITLE","clues":[{"question":"...","answer":"..."}]}]}${finalNote}`;
}

export async function onRequestPost(context) {
    const ai = context.env?.AI;
    if (!ai) {
        return json({
            ok: false,
            fallback: true,
            error: 'Cloudflare Workers AI binding (env.AI) is not available here.'
        }, 503);
    }

    let body = null;
    try {
        body = await context.request.json();
    } catch {
        return json({ ok: false, error: 'Invalid JSON body.' }, 400);
    }

    const categories = Array.isArray(body?.categories) ? body.categories : [];
    if (categories.length !== 12) {
        return json({ ok: false, error: 'Please supply exactly 12 categories (6 for Round 1 and 6 for Round 2).' }, 400);
    }

    const r1Cats = categories.slice(0, 6);
    const r2Cats = categories.slice(6, 12);
    const r1Values = Array.isArray(body.r1Values) && body.r1Values.length === 5 ? body.r1Values : [200, 400, 600, 800, 1000];
    const r2Values = Array.isArray(body.r2Values) && body.r2Values.length === 5 ? body.r2Values : [400, 800, 1200, 1600, 2000];

    const systemPrompt = 'You are an expert television quiz show head writer creating factual, witty, unambiguous Jeopardy clues. Output strict valid JSON only with no markdown fences and no commentary.';

    const [r1Res, r2Res] = await Promise.all([
        callWorkersAi(ai, systemPrompt, buildRoundPrompt(1, r1Cats, r1Values, false)),
        callWorkersAi(ai, systemPrompt, buildRoundPrompt(2, r2Cats, r2Values, true))
    ]);

    if (!r1Res.ok && !r2Res.ok) {
        return json({
            ok: false,
            fallback: true,
            error: 'Workers AI could not generate clues right now. Switched to local bank.'
        }, 502);
    }

    const normalizeRound = (res, expectedCats) => {
        const list = Array.isArray(res?.data?.categories) ? res.data.categories : [];
        return expectedCats.map((cat, idx) => {
            const found = list[idx] || list.find(x => String(x?.title || '').toLowerCase() === String(cat.title).toLowerCase());
            const rawClues = Array.isArray(found?.clues) ? found.clues : [];
            const clues = [0, 1, 2, 3, 4].map(row => {
                const item = rawClues[row];
                if (item && typeof item.question === 'string' && item.question.trim().length > 6 && typeof item.answer === 'string' && item.answer.trim().length > 1) {
                    return {
                        question: item.question.trim(),
                        answer: item.answer.trim(),
                        generatedByAi: true
                    };
                }
                return null;
            });
            return {
                title: cat.title,
                difficulty: cat.difficulty,
                clues
            };
        });
    };

    const round1 = normalizeRound(r1Res, r1Cats);
    const round2 = normalizeRound(r2Res, r2Cats);
    const rawFj = r2Res?.data?.finalJeopardy;
    const finalJeopardy = (rawFj && rawFj.question && rawFj.answer)
        ? {
            category: String(rawFj.category || 'Final Jeopardy').trim(),
            clueText: String(rawFj.question).trim(),
            answer: String(rawFj.answer).trim()
        }
        : null;

    return json({
        ok: true,
        model: r1Res.model || r2Res.model,
        round1,
        round2,
        finalJeopardy
    });
}
