export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export const POINT_PRESETS = [
    { id: 'hyatt', label: 'Hyatt Sweet Spot ($380 / 15k pts)', cash: 380, points: 15000, fees: 0, baseline: 1.7 },
    { id: 'intl-econ', label: 'Solid Europe Flight ($740 / 45k pts)', cash: 740, points: 45000, fees: 86, baseline: 1.4 },
    { id: 'bad-trade', label: 'Poor Trade ($260 / 32k pts + $45)', cash: 260, points: 32000, fees: 45, baseline: 1.3 }
];

export function evaluatePointsDeal({ cash, points, fees, baseline }) {
    const netCashSaved = Math.max(0, cash - fees);
    const cpp = points > 0 ? (netCashSaved / points) * 100 : 0;
    const estPointBankValue = (points * baseline) / 100;
    const valueDiff = netCashSaved - estPointBankValue;

    let grade = 'Fair Redemption';
    let tone = 'fair';
    let advice = 'Solid everyday value — comfortable to book with points if you want to save cash today.';

    if (cpp >= 1.8) {
        grade = 'Steal — Burn Your Points!';
        tone = 'steal';
        advice = `At ${cpp.toFixed(2)}¢/point, you are beating the ${baseline.toFixed(1)}¢ baseline by a wide margin. Great use of points.`;
    } else if (cpp < 1.0) {
        grade = 'Poor Trade — Pay Cash Instead';
        tone = 'poor';
        advice = `At only ${cpp.toFixed(2)}¢/point (below 1.0¢), you are getting less than basic cash-back value. Pay cash and save those points for a better trip.`;
    } else if (cpp < baseline - 0.15) {
        grade = 'Below Average — Consider Cash';
        tone = 'poor';
        advice = `At ${cpp.toFixed(2)}¢/point, this sits below your program's typical ~${baseline.toFixed(1)}¢ target. Only use points if keeping cash is your top priority.`;
    }

    return {
        netCashSaved,
        cpp,
        estPointBankValue,
        valueDiff,
        grade,
        tone,
        advice
    };
}

export function calculateHiddenFees(opt, nights) {
    const baseTotal = opt.baseRate * nights;
    const mandatoryExtras = (opt.resortFeePerNight + opt.parkingPerNight) * nights + opt.bagsAndSeats + opt.transferCost;
    const allIn = baseTotal + mandatoryExtras;
    const hiddenPct = baseTotal > 0 ? (mandatoryExtras / baseTotal) * 100 : 0;
    return { baseTotal, mandatoryExtras, allIn, hiddenPct };
}

export function buildDealAuditExport(state) {
    if (state.mode === 'points') {
        const res = evaluatePointsDeal(state.points);
        return [
            'TRAVEL DEAL AUDIT — POINTS VS. CASH CHECK',
            `Cash Price: $${state.points.cash} | Points: ${state.points.points.toLocaleString('en-US')} | Taxes/Fees: $${state.points.fees}`,
            `Result: ${res.cpp.toFixed(2)}¢ per point — ${res.grade}`,
            `Takeaway: ${res.advice}`,
            '(Audited via cgibsonlab.com/projects/travel-deal-auditor/)'
        ].join('\n');
    }

    const a = calculateHiddenFees(state.optA, state.nights);
    const b = calculateHiddenFees(state.optB, state.nights);
    const winner = a.allIn <= b.allIn ? state.optA.name : state.optB.name;
    const diff = Math.abs(a.allIn - b.allIn);
    return [
        `TRAVEL DEAL AUDIT — HIDDEN-FEE STRIPPER (${state.nights} NIGHTS)`,
        `Option A (${state.optA.name}): Base $${a.baseTotal} + Hidden Fees $${a.mandatoryExtras} = $${a.allIn} ALL-IN`,
        `Option B (${state.optB.name}): Base $${b.baseTotal} + Hidden Fees $${b.mandatoryExtras} = $${b.allIn} ALL-IN`,
        `TRUE WINNER: ${winner} (Saves $${diff.toFixed(0)} after stripping hidden fees)`,
        '(Audited via cgibsonlab.com/projects/travel-deal-auditor/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Deal Audit ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
