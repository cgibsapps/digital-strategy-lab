/**
 * AUTOMATIC PLAIN-ENGLISH JARGON TOOLTIP SYSTEM
 * Scans plain text for 50+ financial/macro terms and wraps them in accessible,
 * hover-and-tap dotted-underline triggers that open a viewport-clamped floating card.
 */

import { JARGON_GLOSSARY, JARGON_ALIASES } from '../../data/jargonGlossary.js';
import { escapeHtml } from './domHelpers.js';

function resolveGlossaryKey(rawTerm) {
    const key = String(rawTerm || '').trim().toLowerCase();
    if (JARGON_GLOSSARY[key]) return key;
    if (JARGON_ALIASES[key] && JARGON_GLOSSARY[JARGON_ALIASES[key]]) {
        return JARGON_ALIASES[key];
    }
    return null;
}

// Precompute longest-first regex across all glossary terms + aliases
const ALL_MATCHABLE = Array.from(new Set([
    ...Object.keys(JARGON_GLOSSARY),
    ...Object.keys(JARGON_ALIASES)
])).sort((a, b) => b.length - a.length);

function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const JARGON_REGEX = new RegExp(
    `(?<![A-Za-z0-9_])(${ALL_MATCHABLE.map(escapeRegex).join('|')})(?![A-Za-z0-9_])`,
    'gi'
);

/**
 * Explicit tooltip helper for labels/KPIs:
 * jt('roic', 'ROIC') -> interactive dotted-underline span
 */
export function jt(termKey, label) {
    const resolved = resolveGlossaryKey(termKey);
    const text = escapeHtml(label || termKey);
    if (!resolved) return text;
    return `<span class="jargon-tip" tabindex="0" role="button" data-jargon-key="${escapeHtml(resolved)}" aria-label="Explain ${escapeHtml(resolved)}">${text}</span>`;
}

/**
 * Automatically escapes plain text, turns **bold** into <strong>,
 * and annotates the FIRST occurrence of each jargon term inside that text block
 * with an interactive plain-English tooltip (keeping paragraphs clean and uncluttered).
 */
export function autoJargon(rawText) {
    const escaped = escapeHtml(rawText || '');
    // Convert **bold** markdown cleanly first into placeholders so we don't match inside tags
    const seenInBlock = new Set();

    const withJargon = escaped.replace(JARGON_REGEX, (match) => {
        const resolved = resolveGlossaryKey(match);
        if (!resolved || seenInBlock.has(resolved)) return match;
        seenInBlock.add(resolved);
        return `<span class="jargon-tip" tabindex="0" role="button" data-jargon-key="${escapeHtml(resolved)}" aria-label="Explain ${escapeHtml(resolved)}">${match}</span>`;
    });

    return withJargon.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

let popoverEl = null;
let activeTrigger = null;
let hideTimer = null;

function ensurePopover() {
    if (popoverEl) return popoverEl;
    popoverEl = document.createElement('div');
    popoverEl.id = 'jargonPopover';
    popoverEl.className = 'jargon-popover';
    popoverEl.setAttribute('role', 'tooltip');
    popoverEl.hidden = true;
    document.body.appendChild(popoverEl);

    popoverEl.addEventListener('mouseenter', () => {
        if (hideTimer) clearTimeout(hideTimer);
    });
    popoverEl.addEventListener('mouseleave', () => {
        scheduleHide(140);
    });
    return popoverEl;
}

function positionPopover(triggerEl) {
    const pop = ensurePopover();
    const rect = triggerEl.getBoundingClientRect();
    const pad = 12;

    pop.style.left = '0px';
    pop.style.top = '0px';
    pop.hidden = false;

    const popRect = pop.getBoundingClientRect();
    let left = rect.left + (rect.width / 2) - (popRect.width / 2);
    left = Math.max(pad, Math.min(window.innerWidth - popRect.width - pad, left));

    let top = rect.bottom + 8;
    if (top + popRect.height > window.innerHeight - pad) {
        top = rect.top - popRect.height - 8;
    }
    if (top < pad) {
        top = pad;
    }

    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
}

function showForTrigger(triggerEl) {
    if (hideTimer) clearTimeout(hideTimer);
    const key = triggerEl.dataset.jargonKey;
    const entry = JARGON_GLOSSARY[key];
    if (!entry) return;

    activeTrigger = triggerEl;
    const pop = ensurePopover();
    pop.innerHTML = `
        <div class="jp-head">
            <span class="jp-tag">PLAIN ENGLISH</span>
            <strong>${escapeHtml(entry.title)}</strong>
        </div>
        <p class="jp-plain">${escapeHtml(entry.plain)}</p>
        <p class="jp-why"><strong>Why analysts care:</strong> ${escapeHtml(entry.whyCares)}</p>
    `;
    positionPopover(triggerEl);
}

function hidePopoverNow() {
    if (popoverEl) popoverEl.hidden = true;
    activeTrigger = null;
}

function scheduleHide(delay = 160) {
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(hidePopoverNow, delay);
}

export function initJargonTooltipSystem() {
    ensurePopover();

    document.addEventListener('mouseover', (e) => {
        const trigger = e.target.closest?.('.jargon-tip[data-jargon-key]');
        if (trigger) showForTrigger(trigger);
    });

    document.addEventListener('mouseout', (e) => {
        const trigger = e.target.closest?.('.jargon-tip[data-jargon-key]');
        if (trigger) scheduleHide(160);
    });

    document.addEventListener('focusin', (e) => {
        const trigger = e.target.closest?.('.jargon-tip[data-jargon-key]');
        if (trigger) showForTrigger(trigger);
    });

    document.addEventListener('focusout', (e) => {
        const trigger = e.target.closest?.('.jargon-tip[data-jargon-key]');
        if (trigger) scheduleHide(140);
    });

    // Mobile & click toggle support
    document.addEventListener('click', (e) => {
        const trigger = e.target.closest?.('.jargon-tip[data-jargon-key]');
        if (trigger) {
            e.preventDefault();
            e.stopPropagation();
            if (activeTrigger === trigger && popoverEl && !popoverEl.hidden) {
                hidePopoverNow();
            } else {
                showForTrigger(trigger);
            }
            return;
        }
        if (popoverEl && !popoverEl.hidden && !popoverEl.contains(e.target)) {
            hidePopoverNow();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') hidePopoverNow();
    });

    window.addEventListener('scroll', () => {
        if (activeTrigger && popoverEl && !popoverEl.hidden) {
            positionPopover(activeTrigger);
        }
    }, { passive: true });
}
