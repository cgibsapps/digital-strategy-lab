export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatMoney(val, decimals = 2) {
    const n = Number(val);
    if (!Number.isFinite(n)) return ', ';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    }).format(n);
}

export function formatLargeUsd(val) {
    const n = Number(val);
    if (!Number.isFinite(n) || n === 0) return '$0';
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
    if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
    if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
    return `${sign}$${abs.toFixed(0)}`;
}

export function formatMarketCapB(capB) {
    const n = Number(capB);
    if (!Number.isFinite(n) || n <= 0) return ', ';
    if (n >= 1000) return `$${(n / 1000).toFixed(2)}T`;
    if (n >= 1) return `$${n.toFixed(1)}B`;
    return `$${(n * 1000).toFixed(0)}M`;
}

export function formatSignedPct(val, decimals = 1) {
    const n = Number(val);
    if (!Number.isFinite(n)) return ', ';
    return `${n > 0 ? '+' : ''}${n.toFixed(decimals)}%`;
}

export function formatMultiple(val, suffix = 'x') {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return 'N/A';
    return `${n.toFixed(1)}${suffix}`;
}

export function triggerDownload(filename, text, mime = 'application/json;charset=utf-8;') {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
