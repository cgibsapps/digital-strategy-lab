/**
 * Lightweight Jargon Tooltip Fallback
 * Activates automatically ONLY if cgibsonlab.com's global /assets/lab-jargon-tooltips.js
 * is not present (e.g., standalone local preview).
 */

import { escapeHtml } from "../utils/formatters.js";

let dictionary = null;
let popoverEl = null;

async function loadLocalDict() {
  if (dictionary) return dictionary;
  try {
    const res = await fetch("/projects/place-ledger/data/jargonAdditions.json");
    if (res.ok) {
      dictionary = await res.json();
      return dictionary;
    }
  } catch (e) {
    // Fallback relative path if served directly inside projects/place-ledger/
    try {
      const res2 = await fetch("./data/jargonAdditions.json");
      if (res2.ok) {
        dictionary = await res2.json();
        return dictionary;
      }
    } catch (e2) {
      dictionary = {};
    }
  }
  return dictionary || {};
}

function ensurePopover() {
  if (popoverEl) return popoverEl;
  popoverEl = document.createElement("div");
  popoverEl.id = "plJargonPopover";
  popoverEl.className = "pl-jargon-popover";
  popoverEl.setAttribute("role", "tooltip");
  popoverEl.hidden = true;
  document.body.appendChild(popoverEl);
  return popoverEl;
}

export function initTooltipFallback() {
  // Always enable interactive click/hover on .pl-jargon tags so tooltips work seamlessly everywhere
  const pop = ensurePopover();

  const showFor = async target => {
    const key = target.dataset.jargon;
    if (!key) return;
    const dict = await loadLocalDict();
    const entry = dict[key];
    if (!entry) return;

    pop.innerHTML = `
      <div class="pl-jp-title">${escapeHtml(entry.title)}</div>
      <p class="pl-jp-plain">${escapeHtml(entry.plain)}</p>
      <p class="pl-jp-why"><strong>Why it matters:</strong> ${escapeHtml(entry.why)}</p>
      ${entry.analogy ? `<p class="pl-jp-analogy"><em>Think of it like:</em> ${escapeHtml(entry.analogy)}</p>` : ""}
    `;
    pop.hidden = false;

    const rect = target.getBoundingClientRect();
    const popW = Math.min(320, window.innerWidth - 24);
    let left = rect.left + window.scrollX;
    if (left + popW > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - popW - 12);
    }
    let top = rect.bottom + window.scrollY + 8;
    if (rect.bottom + 210 > window.innerHeight && rect.top > 220) {
      top = rect.top + window.scrollY - pop.offsetHeight - 8;
    }
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  };

  const hide = () => { pop.hidden = true; };

  document.addEventListener("mouseover", e => {
    const tag = e.target.closest(".pl-jargon");
    if (tag) showFor(tag);
  });
  document.addEventListener("mouseout", e => {
    if (e.target.closest(".pl-jargon")) hide();
  });
  document.addEventListener("click", e => {
    const tag = e.target.closest(".pl-jargon");
    if (tag) {
      e.preventDefault();
      e.stopPropagation();
      showFor(tag);
    } else if (!e.target.closest("#plJargonPopover")) {
      hide();
    }
  });
  document.addEventListener("focusin", e => {
    const tag = e.target.closest(".pl-jargon");
    if (tag) showFor(tag);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") hide();
  });
}
