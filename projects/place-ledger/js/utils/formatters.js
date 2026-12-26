/**
 * Formatting & Micro-UI Utilities
 */

export function fmtMoney(val, { signed = false, decimals = 0 } = {}) {
  const num = Number(val) || 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  if (num < 0) return `-$${formatted}`;
  if (signed && num > 0) return `+$${formatted}`;
  return `$${formatted}`;
}

export function fmtCompactMoney(val) {
  const num = Number(val) || 0;
  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}k`;
  return `${sign}$${Math.round(abs)}`;
}

export function fmtPct(val, decimals = 0) {
  return `${(Number(val) || 0).toFixed(decimals)}%`;
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function computeAfterTaxHourly(grossIncome, adults = 1) {
  const inc = Math.max(25000, Number(grossIncome) || 100000);
  // Blended effective federal + FICA + state estimate (22%–31%)
  const effTaxRate = clamp(0.18 + (inc / 1_000_000) * 0.45, 0.20, 0.34);
  const annualWorkHrs = 2000 * Math.max(1, Number(adults) || 1);
  return (inc * (1 - effTaxRate)) / annualWorkHrs;
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

let toastTimer = null;
export function showToast(message) {
  const el = document.getElementById("plToast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
}

export async function copyToClipboard(text, successMsg = "Copied to clipboard") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
    return true;
  } catch (err) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
      return true;
    } catch (e) {
      showToast("Copy unavailable in this browser");
      return false;
    } finally {
      document.body.removeChild(ta);
    }
  }
}

export function jargonTag(term, label = term) {
  return `<span class="pl-jargon" data-jargon="${escapeHtml(term)}" tabindex="0">${escapeHtml(label)}</span>`;
}
