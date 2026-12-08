export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
}

export function buildCreativeBriefText({ dataset, row }) {
    return [
        'B2B CONTENT & SEO CREATIVE BRIEF',
        `Client Brand: ${dataset.brand}`,
        `Target Keyword / Query: "${row.keyword}"`,
        `Funnel Stage: ${row.funnel} | Search Intent: ${row.intent || 'Commercial / Informational'}`,
        `Est. Monthly Search Volume: ${formatNumber(row.monthlyVolume || 0)}`,
        `Current Brand Share of SERP: ${row.brandSharePct}% (${row.urgency})`,
        '==================================================',
        '',
        `TARGET ICP: ${dataset.icp}`,
        `PRIMARY COMPETITOR TO DISPLACE: ${row.dominantCompetitor}`,
        `MISSING SURFACES TO CAPTURE: ${row.missedSurfaces.join(', ') || 'Maintain current leadership'}`,
        '',
        'COMPETITOR GAP & OPPORTUNITY:',
        row.competitorGap,
        '',
        `RECOMMENDED ASSET FORMAT: ${row.recommendedFormat}`,
        'DIFFERENTIATED STRATEGIC ANGLE:',
        row.recommendedAngle,
        '',
        'RECOMMENDED H2 PAGE OUTLINE:',
        ...(row.h2Outline || []).map((h, i) => `  ${i + 1}. ${h}`),
        '',
        `PRIMARY CALL TO ACTION (CTA): ${row.cta}`,
        'AEO / GEO EXECUTION CHECKLIST:',
        '  - Answer the core buyer question directly in the first 40–60 words for AI Overview citation.',
        '  - Include at least one structured HTML comparison table with factual differentiators.',
        '  - Add verified G2/customer quotes and link to the primary demo/conversion page.'
    ].join('\n');
}

export function parseCustomImport(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) {
        throw new Error('Paste CSV rows or a JSON array before importing.');
    }

    let parsedRows = [];
    if (trimmed.startsWith('[')) {
        const json = JSON.parse(trimmed);
        if (!Array.isArray(json) || json.length === 0) {
            throw new Error('JSON must be a non-empty array of keyword objects.');
        }
        parsedRows = json;
    } else {
        const lines = trimmed.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length < 2) {
            throw new Error('CSV needs a header row plus at least one data row.');
        }
        const headers = lines[0].split(',').map(h => h.trim());
        parsedRows = lines.slice(1).map(line => {
            const cols = line.split(',').map(c => c.trim());
            const obj = {};
            headers.forEach((h, i) => { obj[h] = cols[i] || ''; });
            return obj;
        });
    }

    const validOwners = new Set(['brand', 'competitor', 'thirdParty']);
    const normOwner = (v) => validOwners.has(v) ? v : 'thirdParty';

    return parsedRows.map((r, idx) => {
        const keyword = r.keyword || `Custom Query ${idx + 1}`;
        const funnel = ['TOFU', 'MOFU', 'BOFU'].includes((r.funnel || '').toUpperCase())
            ? r.funnel.toUpperCase()
            : 'BOFU';
        const dominantCompetitor = r.dominantCompetitor || 'Primary Competitor';
        const surfaces = r.surfaces && typeof r.surfaces === 'object'
            ? {
                aiOverview: normOwner(r.surfaces.aiOverview),
                organic: normOwner(r.surfaces.organic),
                comparison: normOwner(r.surfaces.comparison),
                reviews: normOwner(r.surfaces.reviews),
                community: normOwner(r.surfaces.community)
            }
            : {
                aiOverview: normOwner(r.aiOverview),
                organic: normOwner(r.organic),
                comparison: normOwner(r.comparison),
                reviews: normOwner(r.reviews),
                community: normOwner(r.community)
            };

        return {
            id: `custom-${idx + 1}`,
            keyword,
            funnel,
            monthlyVolume: Number(r.monthlyVolume) || 1200,
            intent: funnel === 'BOFU' ? 'Commercial Evaluation' : funnel === 'MOFU' ? 'Solution Research' : 'Educational',
            dominantCompetitor,
            surfaces,
            competitorGap: r.competitorGap || `${dominantCompetitor} currently outranks your brand on high-visibility search surfaces for "${keyword}".`,
            recommendedFormat: r.recommendedFormat || (funnel === 'BOFU' ? 'Comparison / Solution Page with Structured Table' : 'AEO-Structured Playbook & Checklist'),
            recommendedAngle: r.recommendedAngle || `Lead with a direct, scannable answer in the opening 50 words, back claims with concrete metrics, and address the exact buyer objections ${dominantCompetitor} glosses over.`,
            h2Outline: Array.isArray(r.h2Outline) && r.h2Outline.length ? r.h2Outline : [
                `Direct Answer & Buyer Summary for "${keyword}"`,
                `Side-by-Side Comparison: Key Capabilities & Trade-Offs`,
                `Real Implementation Metrics & Customer Proof`,
                `Evaluation Checklist & Next Steps`
            ],
            cta: r.cta || 'Book a Tailored Product Walkthrough'
        };
    });
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Brief ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
