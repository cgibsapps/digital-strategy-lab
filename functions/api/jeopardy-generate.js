/**
 * Cloudflare Pages Function: /api/jeopardy-generate
 *
 * Optional Custom AI Board Writer powered by Cloudflare Workers AI (env.AI).
 * Supports two payloads:
 *   1. { customTopics: string[], difficulty: string, r1Values, r2Values }
 *      Invents 12 punchy board categories (6 Round 1 + 6 Round 2), 60 scaled clues,
 *      and a Final Jeopardy clue based on user provided custom topics.
 *   2. { categories: [{ title, difficulty, topic, hint }], r1Values, r2Values }
 *      Writes 60 scaled clues and Final Jeopardy for 12 explicit categories.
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
                max_tokens: 3400,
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

function buildCustomTopicsPrompt(roundNum, topics, difficulty, values, includeFinal) {
    const diffDesc = difficulty === 'mixed'
        ? (roundNum === 1 ? 'a mix of Easy and Medium' : 'a mix of Medium, Hard, and Very Hard')
        : difficulty;
    const topicLines = topics.map((t, i) => `${i + 1}. ${t}`).join('\n');
    const finalNote = includeFinal
        ? '\nAlso include a "finalJeopardy" object: {"category":"...","question":"...","answer":"What is ...?"} inspired by the custom topics.'
        : '';

    return `Create Round ${roundNum} (exactly 6 distinct Jeopardy categories) inspired by these custom user topics:
${topicLines}

Rules:
- Create exactly 6 distinct categories for Round ${roundNum}. If fewer than 6 topics were listed, invent clever sub angles within those topics so every column feels fresh and distinct.
- Keep every category "title" short and punchy (1 to 4 words max) so it fits cleanly on a television game board.
- Target difficulty level: ${diffDesc}.
- Each category MUST have exactly 5 factual, concise clues in ascending order of difficulty matching dollar values ${values.join(', ')}.
- Write clear, unambiguous 1 to 2 sentence clues with no spoilers of the answer inside the clue.
- Phrase every answer in classic question form ("What is ...?", "Who is ...?", "Where is ...?") with a concise 1 to 4 word answer.
- Return ONLY valid JSON matching:
{"categories":[{"title":"SHORT BOARD TITLE","difficulty":"easy|medium|hard|very hard","clues":[{"question":"...","answer":"..."}]}]}${finalNote}`;
}

function buildExplicitCategoriesPrompt(roundNum, cats, values, includeFinal) {
    const catList = cats.map((c, i) =>
        `${i + 1}. "${c.title}" (Difficulty: ${c.difficulty}, Topic: ${c.topic || 'General'}${c.hint ? `, Angle: ${c.hint}` : ''})`
    ).join('\n');

    const finalNote = includeFinal
        ? '\nAlso include a "finalJeopardy" object: {"category":"...","question":"...","answer":"What is ...?"} that is a clever, fair championship clue.'
        : '';

    return `Generate Round ${roundNum} of a Jeopardy trivia game for these exact 6 categories:
${catList}

Rules:
- Each category MUST have exactly 5 clues in ascending order of difficulty matching dollar values ${values.join(', ')}.
- Honor each category's Difficulty label (Easy = accessible crowd pleaser, Medium = smart pub trivia, Hard = tournament level, Very Hard = deep cut expert).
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

    const r1Values = Array.isArray(body.r1Values) && body.r1Values.length === 5 ? body.r1Values : [200, 400, 600, 800, 1000];
    const r2Values = Array.isArray(body.r2Values) && body.r2Values.length === 5 ? body.r2Values : [400, 800, 1200, 1600, 2000];
    const systemPrompt = 'You are an expert television quiz show head writer creating factual, witty, unambiguous Jeopardy clues. Output strict valid JSON only with no markdown fences and no commentary.';

    const customTopics = Array.isArray(body?.customTopics)
        ? body.customTopics.map(s => String(s || '').trim()).filter(Boolean).slice(0, 12)
        : [];
    const categories = Array.isArray(body?.categories) ? body.categories : [];

    if (!customTopics.length && categories.length !== 12) {
        return json({ ok: false, error: 'Provide either 1 to 12 customTopics or exactly 12 categories.' }, 400);
    }

    let r1Prompt;
    let r2Prompt;
    let r1Expected = null;
    let r2Expected = null;
    const requestedDiff = String(body?.difficulty || 'mixed').toLowerCase();

    if (customTopics.length) {
        const r1Topics = customTopics.length >= 6 ? customTopics.slice(0, 6) : customTopics;
        const r2Topics = customTopics.length > 6 ? customTopics.slice(6, 12) : customTopics;
        r1Prompt = buildCustomTopicsPrompt(1, r1Topics, requestedDiff, r1Values, false);
        r2Prompt = buildCustomTopicsPrompt(2, r2Topics, requestedDiff, r2Values, true);
    } else {
        r1Expected = categories.slice(0, 6);
        r2Expected = categories.slice(6, 12);
        r1Prompt = buildExplicitCategoriesPrompt(1, r1Expected, r1Values, false);
        r2Prompt = buildExplicitCategoriesPrompt(2, r2Expected, r2Values, true);
    }

    const [r1Res, r2Res] = await Promise.all([
        callWorkersAi(ai, systemPrompt, r1Prompt),
        callWorkersAi(ai, systemPrompt, r2Prompt)
    ]);

    if (!r1Res.ok && !r2Res.ok) {
        return json({
            ok: false,
            fallback: true,
            error: 'Workers AI could not generate clues right now. Switched to local bank.'
        }, 502);
    }

    const normalizeRound = (res, expectedCats, roundNum) => {
        const list = Array.isArray(res?.data?.categories) ? res.data.categories : [];
        return [0, 1, 2, 3, 4, 5].map(idx => {
            const expected = expectedCats ? expectedCats[idx] : null;
            const found = list[idx] || (expected ? list.find(x => String(x?.title || '').toLowerCase() === String(expected.title).toLowerCase()) : null);
            const rawClues = Array.isArray(found?.clues) ? found.clues : [];
            const title = expected
                ? expected.title
                : String(found?.title || customTopics[idx % Math.max(1, customTopics.length)] || `Custom R${roundNum}.${idx + 1}`).trim();
            const difficulty = expected
                ? expected.difficulty
                : String(found?.difficulty || (requestedDiff === 'mixed' ? (roundNum === 1 ? 'medium' : 'hard') : requestedDiff)).toLowerCase();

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
            return { title, difficulty, clues };
        });
    };

    const round1 = normalizeRound(r1Res, r1Expected, 1);
    const round2 = normalizeRound(r2Res, r2Expected, 2);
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
