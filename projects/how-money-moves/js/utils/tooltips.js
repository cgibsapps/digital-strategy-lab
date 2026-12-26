import { FINANCE_GLOSSARY } from '../../data/jargonGlossary.js';
import { escapeHtml } from './financeMath.js';

const glossaryMap = new Map(FINANCE_GLOSSARY.map(item => [item.term.toLowerCase(), item]));
let activeTarget = null;

/**
 * Wraps the first occurrence of known financial jargon terms inside an element
 * with accessible, hover/tap dotted-underline spans.
 */
export function decorateJargon(rootEl) {
    if (!rootEl) return;
    // Also notify global lab tooltip engine if present
    if (window.CGIBSONLAB_JARGON && typeof window.CGIBSONLAB_JARGON.annotate === 'function') {
        try { window.CGIBSONLAB_JARGON.annotate(rootEl); } catch { /* ignore */ }
    }

    const seenTerms = new Set();
    const sortedTerms = [...FINANCE_GLOSSARY].sort((a, b) => b.term.length - a.term.length);
    const patternStr = sortedTerms.map(t => t.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const regex = new RegExp(`\\b(${patternStr})\\b`, 'gi');

    const skipTags = new Set(['SCRIPT', 'STYLE', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'CODE', 'SVG', 'OPTION', 'H1']);
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        const parent = node.parentElement;
        if (!parent || skipTags.has(parent.tagName) || parent.closest('.ftm-jargon, .lab-jargon-term, button, svg')) continue;
        textNodes.push(node);
    }

    for (const tn of textNodes) {
        const text = tn.nodeValue;
        regex.lastIndex = 0;
        if (!regex.test(text)) continue;

        regex.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        let match;
        let replacedAny = false;

        while ((match = regex.exec(text)) !== null) {
            const key = match[1].toLowerCase();
            if (seenTerms.has(key)) continue;
            const entry = glossaryMap.get(key);
            if (!entry) continue;

            seenTerms.add(key);
            replacedAny = true;

            if (match.index > lastIdx) {
                frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
            }
            const span = document.createElement('span');
            span.className = 'ftm-jargon';
            span.tabIndex = 0;
            span.dataset.term = key;
            span.textContent = match[0];
            frag.appendChild(span);
            lastIdx = match.index + match[0].length;
        }

        if (replacedAny) {
            if (lastIdx < text.length) {
                frag.appendChild(document.createTextNode(text.slice(lastIdx)));
            }
            tn.parentNode.replaceChild(frag, tn);
        }
    }
}

export function initTooltipController() {
    const popover = document.getElementById('ftmTooltipPopover');
    if (!popover) return;

    function showFor(el) {
        const key = el.dataset.term;
        const item = glossaryMap.get(key);
        if (!item) return;
        activeTarget = el;

        popover.innerHTML = `
            <div class="ftm-tooltip-title">${escapeHtml(item.title)}</div>
            <div>${escapeHtml(item.plain)}</div>
            <div style="margin-top:0.35rem;color:#e8e3d6;"><strong>Why it matters:</strong> ${escapeHtml(item.why)}</div>
            <div class="ftm-tooltip-analogy"><strong>Think of it like:</strong> ${escapeHtml(item.analogy)}</div>
        `;
        popover.hidden = false;

        const rect = el.getBoundingClientRect();
        const popRect = popover.getBoundingClientRect();
        let top = rect.bottom + 8;
        if (top + popRect.height > window.innerHeight - 12) {
            top = Math.max(10, rect.top - popRect.height - 8);
        }
        let left = Math.min(window.innerWidth - popRect.width - 12, Math.max(12, rect.left));
        popover.style.top = `${top}px`;
        popover.style.left = `${left}px`;
    }

    function hide() {
        popover.hidden = true;
        activeTarget = null;
    }

    document.addEventListener('mouseover', (e) => {
        const el = e.target.closest('.ftm-jargon');
        if (el) showFor(el);
    });

    document.addEventListener('mouseout', (e) => {
        const el = e.target.closest('.ftm-jargon');
        if (el && el === activeTarget) hide();
    });

    document.addEventListener('focusin', (e) => {
        const el = e.target.closest('.ftm-jargon');
        if (el) showFor(el);
    });

    document.addEventListener('focusout', (e) => {
        if (e.target.closest('.ftm-jargon')) hide();
    });

    document.addEventListener('click', (e) => {
        const el = e.target.closest('.ftm-jargon');
        if (el) {
            e.preventDefault();
            if (activeTarget === el && !popover.hidden) hide();
            else showFor(el);
        } else if (!e.target.closest('#ftmTooltipPopover')) {
            hide();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') hide();
    });
}
