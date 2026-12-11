export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Two-proportion z-test comparing winning cell against Cell A (control)
export function computeSignificance(controlPct, winnerPct, samplePerCell) {
    const p1 = controlPct / 100;
    const p2 = winnerPct / 100;
    const n = Math.max(50, Math.round(samplePerCell));
    const pooled = (p1 + p2) / 2;
    const se = Math.sqrt(pooled * (1 - pooled) * (2 / n));
    if (se <= 0) return { z: 0, significant95: false, confidencePct: 50 };
    const z = Math.abs(p2 - p1) / se;
    // Approximate two-tailed confidence from z-score
    const significant95 = z >= 1.96;
    const confidencePct = z >= 2.58 ? 99 : z >= 1.96 ? 95 : z >= 1.64 ? 90 : Math.min(89, Math.round(50 + z * 24));
    return { z: Number(z.toFixed(2)), significant95, confidencePct };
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
