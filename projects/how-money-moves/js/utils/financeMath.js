/**
 * Shared Financial Math & SVG Visualization Engine for How Money Moves
 * Pure deterministic formulas — zero external libraries required.
 */

export function fmtMoney(n, decimals = 0) {
    const num = Number(n);
    if (!Number.isFinite(num)) return '$0';
    const sign = num < 0 ? '-' : '';
    const abs = Math.abs(num);
    if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
    if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
    if (abs >= 1e6 && decimals === 0) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
    return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export function fmtExactMoney(n, decimals = 0) {
    const num = Number(n);
    if (!Number.isFinite(num)) return '$0';
    const sign = num < 0 ? '-' : '';
    return `${sign}$${Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export function fmtPct(n, decimals = 1) {
    const num = Number(n);
    if (!Number.isFinite(num)) return '0.0%';
    return `${(num * 100).toFixed(decimals)}%`;
}

export function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
}

export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Multi-year compounding trajectory with monthly additions, annual expense drag,
 * optional performance fee (2-and-20 style), optional Year-3 shock, and inflation deflation.
 */
export function simulateGrowthPath({
    principal = 10000,
    monthly = 500,
    years = 20,
    nominalRate = 0.085,
    expenseRatio = 0.0003,
    perfFee = 0,
    inflation = 0.03,
    taxDragAnnual = 0,
    endCapGainsRate = 0,
    shockAmount = 0,
    shockPenaltyRate = 0
}) {
    let bal = principal;
    let totalContrib = principal;
    let totalFees = 0;
    const series = [{ year: 0, nominal: bal, real: bal, contrib: totalContrib }];

    for (let y = 1; y <= years; y++) {
        const startBal = bal;
        // Monthly contributions & compounding
        const mRate = (nominalRate - expenseRatio - taxDragAnnual) / 12;
        for (let m = 0; m < 12; m++) {
            bal = bal * (1 + mRate) + monthly;
            totalContrib += monthly;
            totalFees += bal * (expenseRatio / 12);
        }
        // Optional performance fee on positive annual gains above 0
        if (perfFee > 0) {
            const gain = bal - startBal - monthly * 12;
            if (gain > 0) {
                const fee = gain * perfFee;
                bal -= fee;
                totalFees += fee;
            }
        }
        // Optional Year-3 emergency shock
        if (y === 3 && shockAmount > 0) {
            const draw = shockAmount * (1 + shockPenaltyRate);
            bal = Math.max(0, bal - draw);
        }
        const deflator = Math.pow(1 + inflation, y);
        series.push({
            year: y,
            nominal: bal,
            real: bal / deflator,
            contrib: totalContrib
        });
    }

    const last = series[series.length - 1];
    const gains = Math.max(0, last.nominal - totalContrib);
    const endTax = gains * endCapGainsRate;
    const afterTaxNominal = Math.max(0, last.nominal - endTax);
    const deflatorEnd = Math.pow(1 + inflation, years);
    const afterTaxReal = afterTaxNominal / deflatorEnd;

    return {
        series,
        finalNominal: last.nominal,
        finalReal: last.real,
        afterTaxNominal,
        afterTaxReal,
        totalContrib,
        totalFees,
        endTax
    };
}

/**
 * Exact monthly loan amortization simulator
 */
export function simulateDebtPayoff({ balance, apr, monthlyPayment }) {
    const r = apr / 12;
    let rem = balance;
    let totalInterest = 0;
    let months = 0;
    const yearly = [{ year: 0, balance: rem, cumInterest: 0 }];
    const minNeeded = rem * r;

    if (monthlyPayment <= minNeeded + 0.01 && rem > 0) {
        return {
            neverPaysOff: true,
            months: 600,
            years: 50,
            totalInterest: balance * apr * 15,
            totalPaid: balance * (1 + apr * 15),
            minNeeded,
            yearly: Array.from({ length: 16 }, (_, y) => ({
                year: y,
                balance: balance * Math.pow(1 + Math.max(0.01, apr - (monthlyPayment * 12) / Math.max(1, balance)), y),
                cumInterest: balance * apr * y
            }))
        };
    }

    while (rem > 0.01 && months < 600) {
        const interest = rem * r;
        const principalPaid = Math.min(rem, monthlyPayment - interest);
        rem -= principalPaid;
        totalInterest += interest;
        months++;
        if (months % 12 === 0 || rem <= 0.01) {
            yearly.push({
                year: Number((months / 12).toFixed(1)),
                balance: Math.max(0, rem),
                cumInterest: totalInterest
            });
        }
    }

    return {
        neverPaysOff: false,
        months,
        years: months / 12,
        totalInterest,
        totalPaid: balance + totalInterest,
        minNeeded,
        yearly
    };
}

/**
 * Bond Present Value (Semi-annual coupon bond pricing) + Macaulay Duration
 */
export function priceBond({ face = 1000, couponRate = 0.045, marketYield = 0.045, years = 10 }) {
    const periods = Math.max(1, Math.round(years * 2));
    const c = (face * couponRate) / 2;
    const y = Math.max(0.0001, marketYield) / 2;
    let pv = 0;
    let weightedPv = 0;

    for (let t = 1; t <= periods; t++) {
        const cf = t === periods ? c + face : c;
        const disc = cf / Math.pow(1 + y, t);
        pv += disc;
        weightedPv += (t / 2) * disc;
    }

    const macDuration = pv > 0 ? weightedPv / pv : 0;
    const modDuration = macDuration / (1 + y);
    return {
        price: pv,
        pctChange: (pv - face) / face,
        macDuration,
        modDuration
    };
}

/**
 * Progressive US-style Federal Income Tax Calculator (Single Filer stylized brackets)
 */
export function computeProgressiveTax(income, brackets) {
    let remaining = Math.max(0, income);
    let prevCap = 0;
    let totalTax = 0;
    const breakdown = [];
    let marginalRate = brackets[0]?.rate || 0;

    for (const b of brackets) {
        const width = b.cap === Infinity ? remaining : Math.max(0, Math.min(remaining, b.cap - prevCap));
        const tax = width * b.rate;
        if (width > 0) marginalRate = b.rate;
        breakdown.push({
            label: b.label,
            rate: b.rate,
            taxableInBracket: width,
            tax
        });
        totalTax += tax;
        remaining -= width;
        prevCap = b.cap;
        if (remaining <= 0) break;
    }

    return {
        totalTax,
        effectiveRate: income > 0 ? totalTax / income : 0,
        marginalRate,
        breakdown
    };
}

/**
 * Clean Responsive Multi-Line SVG Chart Builder
 */
export function buildLineChartSvg({
    seriesList, // [{ label, color, dashed, values: [{x, y}] }]
    width = 640,
    height = 250,
    yFormatter = (v) => fmtMoney(v),
    xFormatter = (v) => `Yr ${v}`,
    highlightX = null
}) {
    const pad = { top: 18, right: 18, bottom: 32, left: 68 };
    const cw = width - pad.left - pad.right;
    const ch = height - pad.top - pad.bottom;

    const allX = seriesList.flatMap(s => s.values.map(p => p.x));
    const allY = seriesList.flatMap(s => s.values.map(p => p.y));
    const minX = Math.min(...allX, 0);
    const maxX = Math.max(...allX, 1);
    const minY = Math.min(...allY, 0);
    const maxY = Math.max(...allY, 1) * 1.06;

    const sx = (x) => pad.left + ((x - minX) / Math.max(1e-6, maxX - minX)) * cw;
    const sy = (y) => pad.top + ch - ((y - minY) / Math.max(1e-6, maxY - minY)) * ch;

    const yTicks = 4;
    let grid = '';
    for (let i = 0; i <= yTicks; i++) {
        const val = minY + ((maxY - minY) * i) / yTicks;
        const y = sy(val);
        grid += `<line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="#e3dbcd" stroke-width="1" />`;
        grid += `<text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" font-family="JetBrains Mono, monospace" fill="#6c6960">${escapeHtml(yFormatter(val))}</text>`;
    }

    const xTicks = 4;
    for (let i = 0; i <= xTicks; i++) {
        const val = Math.round(minX + ((maxX - minX) * i) / xTicks);
        const x = sx(val);
        grid += `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="10.5" font-family="JetBrains Mono, monospace" fill="#6c6960">${escapeHtml(xFormatter(val))}</text>`;
    }

    let zeroLine = '';
    if (minY < 0 && maxY > 0) {
        const y0 = sy(0);
        zeroLine = `<line x1="${pad.left}" y1="${y0.toFixed(1)}" x2="${width - pad.right}" y2="${y0.toFixed(1)}" stroke="#43423d" stroke-width="1.2" stroke-dasharray="4 3" />`;
    }

    let marker = '';
    if (highlightX !== null && highlightX >= minX && highlightX <= maxX) {
        const hx = sx(highlightX);
        marker = `<line x1="${hx.toFixed(1)}" y1="${pad.top}" x2="${hx.toFixed(1)}" y2="${pad.top + ch}" stroke="#b45309" stroke-width="1.5" stroke-dasharray="4 3" />`;
    }

    const paths = seriesList.map(s => {
        if (!s.values.length) return '';
        const d = s.values.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
        const last = s.values[s.values.length - 1];
        const dash = s.dashed ? 'stroke-dasharray="6 4"' : '';
        return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.5}" ${dash} stroke-linecap="round" stroke-linejoin="round" />`
            + `<circle cx="${sx(last.x).toFixed(1)}" cy="${sy(last.y).toFixed(1)}" r="3.8" fill="${s.color}" />`;
    }).join('');

    return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Interactive financial chart" style="display:block;max-height:270px;">
        ${grid}${zeroLine}${marker}${paths}
    </svg>`;
}
