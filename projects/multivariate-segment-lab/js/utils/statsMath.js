export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Two-proportion z-test comparing a variant rate against control
export function computeSignificance(controlPct, winnerPct, samplePerCell) {
    const p1 = controlPct / 100;
    const p2 = winnerPct / 100;
    const n = Math.max(50, Math.round(samplePerCell));
    const pooled = (p1 + p2) / 2;
    const se = Math.sqrt(pooled * (1 - pooled) * (2 / n));
    if (se <= 0) return { z: 0, significant95: false, confidencePct: 50 };
    const z = Math.abs(p2 - p1) / se;
    const significant95 = z >= 1.96;
    const confidencePct = z >= 2.58 ? 99 : z >= 1.96 ? 95 : z >= 1.64 ? 90 : Math.min(89, Math.round(50 + z * 24));
    return { z: Number(z.toFixed(2)), significant95, confidencePct };
}

// Unequal sample-size two-proportion z-test + 80% power sample-size estimator for real BYO campaign numbers
export function evaluateCustomVariants(rows, primaryMetric = 'ctr') {
    const safeRows = rows.map(r => {
        const sends = Math.max(1, Math.round(Number(r.sends) || 0));
        const clicks = Math.max(0, Math.min(sends, Math.round(Number(r.clicks) || 0)));
        const convs = Math.max(0, Math.min(sends, Math.round(Number(r.conversions) || 0)));
        const ctrPct = (clicks / sends) * 100;
        const convPct = (convs / sends) * 100;
        return { ...r, sends, clicks, conversions: convs, ctrPct, convPct };
    });

    const control = safeRows[0];
    const metricKey = primaryMetric === 'conv' ? 'convPct' : 'ctrPct';
    const countKey = primaryMetric === 'conv' ? 'conversions' : 'clicks';

    const evaluated = safeRows.map((row, idx) => {
        if (idx === 0) {
            return { ...row, liftPct: 0, z: 0, confidencePct: 0, significant95: false, neededPerCell: 0 };
        }

        const p1 = control[countKey] / control.sends;
        const p2 = row[countKey] / row.sends;
        const pooled = (control[countKey] + row[countKey]) / (control.sends + row.sends);
        const se = Math.sqrt(Math.max(1e-12, pooled * (1 - pooled) * (1 / control.sends + 1 / row.sends)));
        const z = (p2 - p1) / se; // signed z (+ means beats control)
        const absZ = Math.abs(z);
        const significant95 = absZ >= 1.96;
        const confidencePct = absZ >= 2.58 ? 99 : absZ >= 1.96 ? 95 : absZ >= 1.64 ? 90 : Math.min(89, Math.round(50 + absZ * 24));
        const liftPct = p1 > 0 ? ((p2 - p1) / p1) * 100 : 0;

        // Required sample per cell for 95% confidence & 80% power given observed difference
        const diff = Math.abs(p2 - p1);
        const neededPerCell = diff > 0.0005
            ? Math.ceil(((1.96 + 0.84) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2))) / (diff ** 2))
            : 0;

        return {
            ...row,
            liftPct: Number(liftPct.toFixed(1)),
            z: Number(z.toFixed(2)),
            confidencePct,
            significant95,
            neededPerCell
        };
    });

    const bestVariant = [...evaluated].sort((a, b) => b[metricKey] - a[metricKey])[0];
    return { control: evaluated[0], evaluated, bestVariant, metricKey };
}

export function parseByoPaste(rawText = '') {
    const lines = String(rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const parsed = [];
    lines.forEach((line, idx) => {
        if (idx === 0 && /sends|clicks|variant/i.test(line)) return; // skip header row
        const parts = line.split(/,|\t|\|/).map(p => p.trim());
        if (parts.length < 3) return;
        const name = parts[0] || `Variant ${String.fromCharCode(65 + parsed.length)}`;
        const sends = Number(parts[1].replace(/,/g, '')) || 0;
        const clicks = Number(parts[2].replace(/,/g, '')) || 0;
        const conversions = parts[3] ? (Number(parts[3].replace(/,/g, '')) || 0) : 0;
        if (sends > 0) {
            parsed.push({ id: `V${parsed.length + 1}`, name, sends, clicks, conversions });
        }
    });
    return parsed.slice(0, 6);
}

export function buildStrategyMemo(seg, state, sig) {
    const openRate = state.filterMpp ? seg.trueOpenPct : seg.rawOpenPct;
    const winner = seg.variants[seg.variants.length - 1];
    const control = seg.variants[0];
    const liftPct = Math.round(((winner.ctrPct - control.ctrPct) / control.ctrPct) * 100);
    const cellSample = Math.round((seg.size * (state.samplePct / 100)) / 4);

    return [
        `SEGMENT MULTIVARIATE STRATEGY MEMO — ${seg.label.toUpperCase()}`,
        `Segment Size: ${seg.size.toLocaleString('en-US')} | Test Sample: ${state.samplePct}% (${cellSample.toLocaleString('en-US')}/cell)`,
        `Open Rate (${state.filterMpp ? 'Apple MPP Filtered — True Human' : 'Raw Unfiltered incl. Apple Bots'}): ${openRate.toFixed(1)}%`,
        '==================================================',
        '',
        `WINNING CELL: ${winner.name}`,
        `  • CTR: ${winner.ctrPct.toFixed(2)}% (+${liftPct}% lift vs. Control ${control.ctrPct.toFixed(2)}%)`,
        `  • Paid Conversion Rate: ${winner.convPct.toFixed(2)}% (vs. Control ${control.convPct.toFixed(2)}%)`,
        `  • Statistical Confidence: ${sig.confidencePct}% (z = ${sig.z}) — ${sig.significant95 ? 'CLEARED FOR 80% HOLDOUT ROLLOUT' : 'HOLD — INCREASE SAMPLE SIZE BEFORE CALLING WINNER'}`,
        '',
        `STRATEGIC RECOMMENDATION:`,
        `  ${seg.recommendation}`,
        '',
        '(Analyzed via cgibsonlab.com/projects/multivariate-segment-lab/)'
    ].join('\n');
}

export function buildCustomCampaignMemo(evalRes, primaryMetric) {
    const metricLabel = primaryMetric === 'conv' ? 'Conversion Rate' : 'Click-Through Rate (CTR)';
    const best = evalRes.bestVariant;
    const isControlBest = best.id === evalRes.control.id;
    const verdict = isControlBest
        ? 'KEEP CONTROL — No test variant outperformed Control.'
        : best.significant95 && best.z > 0
            ? `ROLL OUT WINNER (${best.name}) — Statistically significant +${best.liftPct}% lift (${best.confidencePct}% confidence, z=${best.z}).`
            : `INCONCLUSIVE — ${best.name} leads by +${best.liftPct}% (${best.confidencePct}% confidence), needs ~${best.neededPerCell.toLocaleString('en-US')} total sends/cell for 95% certainty.`;

    return [
        `CUSTOM A/B & MULTIVARIATE TEST VERDICT (PRIMARY KPI: ${metricLabel.toUpperCase()})`,
        '==================================================',
        `DECISION: ${verdict}`,
        '',
        'VARIANT BREAKDOWN:',
        ...evalRes.evaluated.map(v => `  • ${v.name}: ${v.sends.toLocaleString('en-US')} sends | ${v.clicks} clicks (${v.ctrPct.toFixed(2)}% CTR) | ${v.conversions} conv (${v.convPct.toFixed(2)}%) ${v.id === evalRes.control.id ? '[CONTROL]' : `[${v.liftPct >= 0 ? '+' : ''}${v.liftPct}% lift, ${v.confidencePct}% conf]`}`),
        '',
        '(Calculated via cgibsonlab.com/projects/multivariate-segment-lab/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Strategy Memo ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
