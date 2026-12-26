/**
 * Plain-English Methodology, Hope vs. Reality Guide, Sources, & Local Jargon Popover Fallback
 */

import { EXPLAINER_SECTIONS, JARGON_GLOSSARY } from '../../data/explainerAndPresets.js';
import { PUBLISHED_BENCHMARKS } from '../../data/climateCalibration.js';

function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderExplainerDrawer(container) {
    if (!container) return;

    const sectionsHtml = EXPLAINER_SECTIONS.map(sec => `
        <article class="explainer-card">
            <h3>${esc(sec.title)}</h3>
            ${sec.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}
        </article>
    `).join('');

    const benchRows = PUBLISHED_BENCHMARKS.map(b => `
        <tr>
            <td><strong>${esc(b.source)}</strong></td>
            <td>${esc(b.scenario)}</td>
            <td><code>${esc(b.warming2100)}</code></td>
            <td>${esc(b.note)}</td>
        </tr>
    `).join('');

    const glossaryItems = Object.entries(JARGON_GLOSSARY).map(([term, item]) => `
        <div class="glossary-item">
            <h4>${esc(item.title)}</h4>
            <p>${esc(item.plain)}</p>
            <p class="glossary-why"><strong>Why it matters:</strong> ${esc(item.whyCares)}</p>
        </div>
    `).join('');

    container.innerHTML = `
        <details class="methodology-details">
            <summary class="methodology-summary">
                <span><strong>How This Model Works, Calibration Sources &amp; Plain-English Climate Glossary</strong></span>
                <span class="summary-hint">Open Objective Primer &darr;</span>
            </summary>
            <div class="methodology-body">
                <div class="explainer-grid">${sectionsHtml}</div>

                <div class="benchmarks-box">
                    <h3>Late-2026 Published Scientific Benchmarks Used for Calibration</h3>
                    <div class="table-scroll">
                        <table class="bench-table">
                            <thead>
                                <tr>
                                    <th>Source</th>
                                    <th>Scenario</th>
                                    <th>2100 Warming</th>
                                    <th>Key Finding</th>
                                </tr>
                            </thead>
                            <tbody>${benchRows}</tbody>
                        </table>
                    </div>
                </div>

                <div class="glossary-box">
                    <h3>Plain-English Climate &amp; Markets Glossary</h3>
                    <div class="glossary-grid">${glossaryItems}</div>
                </div>
            </div>
        </details>
    `;
}

/**
 * Lightweight local hover/tap tooltip fallback for [data-jargon] spans so tooltips work
 * seamlessly even if opened offline or before terms are merged into /assets/lab-jargon-tooltips.js
 */
export function initLocalJargonFallback() {
    let tipEl = document.getElementById('localClimateTooltip');
    if (!tipEl) {
        tipEl = document.createElement('div');
        tipEl.id = 'localClimateTooltip';
        tipEl.className = 'local-jargon-popover';
        tipEl.setAttribute('role', 'tooltip');
        tipEl.hidden = true;
        document.body.appendChild(tipEl);
    }

    const showTip = (target) => {
        const key = target.dataset.jargon;
        const entry = JARGON_GLOSSARY[key];
        if (!entry) return;
        tipEl.innerHTML = `
            <strong>${esc(entry.title)}</strong>
            <p>${esc(entry.plain)}</p>
            <p class="ljp-why"><em>Why it matters:</em> ${esc(entry.whyCares)}</p>
        `;
        tipEl.hidden = false;
        const rect = target.getBoundingClientRect();
        const top = Math.max(12, rect.bottom + 8 + window.scrollY);
        const left = Math.max(12, Math.min(window.innerWidth - 320, rect.left + window.scrollX));
        tipEl.style.top = `${top}px`;
        tipEl.style.left = `${left}px`;
    };

    const hideTip = () => {
        tipEl.hidden = true;
    };

    document.addEventListener('mouseover', (e) => {
        const term = e.target.closest('.jargon-term[data-jargon]');
        if (term) showTip(term);
    });
    document.addEventListener('mouseout', (e) => {
        if (e.target.closest('.jargon-term[data-jargon]')) hideTip();
    });
    document.addEventListener('click', (e) => {
        const term = e.target.closest('.jargon-term[data-jargon]');
        if (term) {
            e.stopPropagation();
            showTip(term);
        } else {
            hideTip();
        }
    });
}
