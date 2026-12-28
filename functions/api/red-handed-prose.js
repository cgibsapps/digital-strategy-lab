/**
 * Cloudflare Pages Function: /api/red-handed-prose
 *
 * Uses your existing free Cloudflare Workers AI binding (`env.AI`) strictly as a
 * prose stylist, never as the game-logic engine, to weave optional group inside jokes
 * and personal details into smooth, atmospheric, murder-free dossier paragraphs.
 *
 * Strict Guardrails:
 *  - Never changes room names, timestamps, or witness sightings.
 *  - Rejects any output containing murder/killer/weapon spoiler terms and falls
 *    back to that player's deterministic paragraph.
 */

const SPOILER_BLOCK_RE = /\b(murder|murderer|murdered|killer|killed|killing|corpse|homicide|dead body|strangled|stabbed|poisoned|victim|weapon|crime scene|red turn|framed)\b/i;

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    });
}

async function runWorkersAi(ai, prompt) {
    const models = [
        '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
        '@cf/meta/llama-3.1-8b-instruct-fp8',
        '@cf/meta/llama-3.2-3b-instruct'
    ];
    for (const model of models) {
        try {
            const res = await ai.run(model, {
                messages: [
                    {
                        role: 'system',
                        content: 'You are an atmospheric mystery novelist rewriting short evening recaps for a live party game. STRICT RULES: (1) Keep every exact room name, timestamp, player name, and witnessed sighting intact. (2) NEVER mention murder, killing, weapons, victims, crime scenes, or who is guilty. (3) Return ONLY valid JSON matching {"paragraphs":[{"playerId":"...","paragraph":"..."}]}.'
                    },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 1800,
                temperature: 0.45
            });
            const text = typeof res?.response === 'string'
                ? res.response
                : JSON.stringify(res?.response || '');
            if (text && text.includes('{')) return { ok: true, model, text };
        } catch {
            // Try next model in fallback chain
        }
    }
    return { ok: false, text: '' };
}

function extractJsonObject(raw) {
    const first = raw.indexOf('{');
    const last = raw.lastIndexOf('}');
    if (first === -1 || last === -1 || last <= first) return null;
    try {
        return JSON.parse(raw.slice(first, last + 1));
    } catch {
        return null;
    }
}

export async function onRequestPost(context) {
    const ai = context.env?.AI;
    if (!ai) {
        return json({ ok: false, reason: 'Workers AI binding not present; using deterministic engine.' }, 200);
    }

    let body;
    try {
        body = await context.request.json();
    } catch {
        return json({ ok: false, reason: 'Invalid JSON.' }, 400);
    }

    const dossiers = Array.isArray(body?.dossiers) ? body.dossiers.slice(0, 20) : [];
    if (dossiers.length === 0) {
        return json({ ok: false, reason: 'No dossiers provided.' }, 400);
    }

    const themeName = String(body.themeName || 'Mystery Evening').slice(0, 80);
    const groupNotes = String(body.groupNotes || '').slice(0, 240);

    // Batch up to 10 players per prompt so even 20-player games stay fast and within token limits
    const batches = [];
    for (let i = 0; i < dossiers.length; i += 10) {
        batches.push(dossiers.slice(i, i + 10));
    }

    const finalParagraphs = [];

    for (const batch of batches) {
        const prompt = [
            `Theme: ${themeName}`,
            groupNotes ? `Optional Group Context to sprinkle lightly where natural: ${groupNotes}` : '',
            'Rewrite each player draft below into one vivid, natural 3-to-5 sentence third-person paragraph starting with their name (e.g. "Maya started the evening...").',
            'Keep EVERY room, timestamp, and witnessed sighting accurate. ZERO murder/killer/weapon references.',
            'Input JSON:',
            JSON.stringify(batch.map(d => ({
                playerId: d.playerId,
                playerName: d.playerName,
                facts: d.facts,
                draft: d.draftParagraph
            })))
        ].filter(Boolean).join('\n');

        const aiAttempt = await runWorkersAi(ai, prompt);
        const parsed = aiAttempt.ok ? extractJsonObject(aiAttempt.text) : null;
        const returned = Array.isArray(parsed?.paragraphs) ? parsed.paragraphs : [];
        const byId = new Map(returned.map(x => [x.playerId, String(x.paragraph || '').trim()]));

        for (const d of batch) {
            const rewritten = byId.get(d.playerId) || '';
            const safe = rewritten.length >= 60 && !SPOILER_BLOCK_RE.test(rewritten)
                ? rewritten
                : d.draftParagraph;
            finalParagraphs.push({ playerId: d.playerId, paragraph: safe });
        }
    }

    return json({ ok: true, paragraphs: finalParagraphs });
}
