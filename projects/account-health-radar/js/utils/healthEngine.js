export function evaluateAccount(acc) {
    let riskPoints = 0;
    const signals = [];

    if (acc.nsmAttainment < 80) {
        riskPoints += 40;
        signals.push({ text: `NSM behind pace (${acc.nsmAttainment}%)`, type: 'red' });
    } else if (acc.nsmAttainment < 95) {
        riskPoints += 18;
        signals.push({ text: `NSM slightly off pace (${acc.nsmAttainment}%)`, type: 'amber' });
    } else {
        signals.push({ text: `Exceeding NSM (${acc.nsmAttainment}%)`, type: 'green' });
    }

    if (acc.csat < 4.0) {
        riskPoints += 35;
        signals.push({ text: `Low CSAT (${acc.csat.toFixed(1)} / 5.0)`, type: 'red' });
    } else if (acc.csat < 4.3) {
        riskPoints += 15;
        signals.push({ text: `Borderline CSAT (${acc.csat.toFixed(1)})`, type: 'amber' });
    } else if (acc.csat >= 4.9) {
        signals.push({ text: `5.0 Promoter CSAT — Referral Window`, type: 'green' });
    } else {
        signals.push({ text: `Healthy CSAT (${acc.csat.toFixed(1)})`, type: 'green' });
    }

    if (acc.pocStatus === 'left_company') {
        riskPoints += 30;
        signals.push({ text: 'Primary champion departed', type: 'red' });
    } else if (acc.pocStatus === 'new_job_alumni') {
        signals.push({ text: 'Champion started new role (Warm Referral!)', type: 'blue' });
    }

    if (acc.slackHealth === 'slow') {
        riskPoints += 20;
        signals.push({ text: 'Unresponsive in shared Slack', type: 'red' });
    } else if (acc.slackHealth === 'quiet') {
        riskPoints += 10;
        signals.push({ text: 'Low Slack engagement between calls', type: 'amber' });
    }

    let status = 'green';
    let statusLabel = 'Expansion Ready';
    let churnProbability = 0.02;
    let expansionValue = 0;

    if (riskPoints >= 50) {
        status = 'red';
        statusLabel = 'At Risk (Escalate Now)';
        churnProbability = 0.35;
    } else if (riskPoints >= 22) {
        status = 'amber';
        statusLabel = 'Watchlist (Stabilize)';
        churnProbability = 0.12;
    } else {
        const isHighExpansion = acc.csat >= 4.7 || acc.pocStatus === 'new_job_alumni' || (acc.nsmAttainment >= 105 && acc.services.length === 1);
        statusLabel = isHighExpansion ? 'Expansion Ready' : 'Healthy & Retained';
        expansionValue = isHighExpansion ? 5500 : 0;
    }

    const playbook = buildPlaybook(acc, status);

    return {
        ...acc,
        riskPoints,
        status,
        statusLabel,
        churnProbability,
        mrrAtRisk: Math.round(acc.mrr * churnProbability),
        expansionValue,
        signals,
        playbook
    };
}

function buildPlaybook(acc, status) {
    if (status === 'red') {
        return {
            type: 'Internal Leadership Escalation Brief',
            title: `Immediate Save Plan for ${acc.name} ($${acc.mrr.toLocaleString('en-US')}/mo MRR)`,
            summary: `Flag this account proactively to your Associate Director before the next bi-weekly call. With ${acc.renewalDays} days until renewal, waiting for the monthly report puts $${acc.mrr.toLocaleString('en-US')}/mo in recurring revenue at serious risk.`,
            steps: [
                'Send the Internal Escalation Brief below to your Associate Director today and book a 15-minute pod alignment huddle.',
                acc.pocStatus === 'left_company'
                    ? 'Map the new incoming marketing leader on LinkedIn and send a concise 1-page "Value Delivered & 30-Day Quick Wins" onboarding briefing.'
                    : 'Audit why deliverables stalled in Asana and remove client approval bottlenecks.',
                'Refocus the next 30 days on 2–3 high-intent BOFU quick wins to lift NSM pacing ahead of the renewal conversation.',
                'Shift Slack cadence to proactive Loom video updates every Tuesday and Friday so executive stakeholders see visible momentum.'
            ]
        };
    }

    if (status === 'amber') {
        return {
            type: 'Proactive Stabilization Plan',
            title: `Tighten Alignment & Rebuild Momentum on ${acc.name}`,
            summary: `This account is not in immediate churn danger, but early friction signals need proactive attention before they compound into a renewal objection.`,
            steps: [
                'Flag the pacing dip transparently to your Associate Director as a "Moment of Change" update.',
                'Send a mid-week Slack Loom highlighting one concrete win plus a single prioritized action item to re-engage the client team.',
                'Review GA4 and SEMrush funnel drop-offs before the next bi-weekly call and propose a focused 4-week sprint adjustment.',
                'Confirm deliverable timelines and Asana ownership across writers, designers, and client reviewers.'
            ]
        };
    }

    const triggers = [];
    if (acc.csat >= 4.9) triggers.push('a 5.0 CSAT promoter score');
    if (acc.pocStatus === 'new_job_alumni') triggers.push('a former champion starting a new leadership role');
    if (acc.services.length === 1 && acc.nsmAttainment >= 100) triggers.push('100%+ NSM attainment on a single service line');

    const triggerText = triggers.length
        ? triggers.join(' and ')
        : 'consistent goal delivery and strong executive trust';

    return {
        type: 'Account Expansion & Referral Playbook',
        title: `Growth & Referral Opportunity on ${acc.name}`,
        summary: `Strong performance unlocked ${triggerText}. Loop in your Associate Director to pitch ${acc.availableCrossSell} and capture a warm referral while sentiment is at its peak.`,
        steps: [
            acc.pocStatus === 'new_job_alumni'
                ? 'Send a personal congratulatory note to your former point of contact at their new company and offer a complimentary Share of SERP audit for their new team.'
                : 'Thank the client for their high CSAT rating and ask if there is a peer in their B2B network who could use similar pipeline growth.',
            `Prepare a 2-slide QBR expansion proposal pitching: ${acc.availableCrossSell}.`,
            'Tie the expansion directly to existing organic wins (e.g., turning top-converting SEO comparison pages into Paid Search landing pages).',
            'Document the expansion opportunity in CRM/leadership reporting so the pod gets credit for net revenue retention.'
        ]
    };
}

export function evaluatePod(evaluatedAccounts) {
    const totalMrr = evaluatedAccounts.reduce((s, a) => s + a.mrr, 0);
    const totalMrrAtRisk = evaluatedAccounts.reduce((s, a) => s + a.mrrAtRisk, 0);
    const projectedRetentionPct = totalMrr > 0
        ? Number((((totalMrr - totalMrrAtRisk) / totalMrr) * 100).toFixed(1))
        : 100;

    const avgCsat = Number(
        (evaluatedAccounts.reduce((s, a) => s + a.csat, 0) / evaluatedAccounts.length).toFixed(2)
    );
    const avgNsm = Math.round(
        evaluatedAccounts.reduce((s, a) => s + a.nsmAttainment, 0) / evaluatedAccounts.length
    );
    const expansionPipeline = evaluatedAccounts.reduce((s, a) => s + a.expansionValue, 0);
    const atRiskCount = evaluatedAccounts.filter(a => a.status === 'red').length;

    return {
        totalMrr,
        totalMrrAtRisk,
        projectedRetentionPct,
        avgCsat,
        avgNsm,
        expansionPipeline,
        atRiskCount
    };
}
