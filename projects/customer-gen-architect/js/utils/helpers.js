export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildThreeCampaignAssets(state) {
    const icp = state.icp.trim() || 'B2B Decision-Makers';
    const pain = state.painPoint.trim() || 'operational friction and hidden costs';
    const flaw = state.competitorFlaw.trim() || 'competitor blind spots';

    return [
        {
            stage: 'Asset 1 • Anchor BOFU Hub',
            format: 'Ungated Competitor Comparison & Proof Page',
            title: `Head-to-Head Breakdown: Solving "${pain.slice(0, 62)}${pain.length > 62 ? '…' : ''}"`,
            angle: `Expose the exact gap where competitors fall short (${flaw}) using transparent side-by-side tables, real benchmarks, and verified customer quotes.`,
            owner: 'Strategist (Brief) + Writer + Designer',
            kpi: 'BOFU Demo Conversions & AI Overview Citations'
        },
        {
            stage: 'Asset 2 • Interactive Trust Builder',
            format: 'Ungated Evaluation Rubric / ROI Template',
            title: `Buyer Committee Evaluation Kit for ${icp}`,
            angle: `Give champions a zero-gate scoring sheet and CFO-ready cost comparison addressing ${pain.toLowerCase()} so they can sell internally without friction.`,
            owner: 'Strategist + Product Marketing + Design',
            kpi: 'Template Engagement, Backlinks & Assisted SQLs'
        },
        {
            stage: 'Asset 3 • Demand Capture & Distribution',
            format: 'SME Video Teardown + LinkedIn / Paid Social Cutdowns',
            title: '3-Minute Practitioner Teardown: What Vendors Hide in Demos',
            angle: `Record a 15-minute SME interview dismantling ${flaw.toLowerCase()} and slice it into organic social, Paid Social proof ads, and sales follow-up clips.`,
            owner: 'Strategist + Client SME + Paid Social Pod',
            kpi: 'High-Intent Retargeting & Sales-Accepted Opportunities'
        }
    ];
}

export function buildCampaignBriefText(preset, state, assets) {
    return [
        `CUSTOMER GENERATION CAMPAIGN BRIEF — ${preset.campaignName.toUpperCase()}`,
        `Target ICP: ${state.icp}`,
        '==================================================',
        '',
        'CORE AUDIENCE INSIGHT (BUYER PAIN):',
        `  ${state.painPoint}`,
        '',
        'COMPETITOR WEAKNESS TO EXPLOIT:',
        `  ${state.competitorFlaw}`,
        '',
        'WHY CUSTOMER GENERATION BEATS THE MQL TRAP:',
        `  - Avoid: ${preset.oldMql.headline} (${preset.oldMql.outcome})`,
        `  - Build: ${preset.cgen.headline} (${preset.cgen.outcome})`,
        '',
        '3-ASSET CAMPAIGN EXECUTION PACK:',
        ...assets.flatMap((a, i) => [
            `  ${i + 1}. [${a.stage}] ${a.format}`,
            `     Concept: ${a.title}`,
            `     Angle: ${a.angle}`,
            `     Pod Owners: ${a.owner} | Success KPI: ${a.kpi}`,
            ''
        ])
    ].join('\n');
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
