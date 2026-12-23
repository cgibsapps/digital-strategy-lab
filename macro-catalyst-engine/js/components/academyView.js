/**
 * MODULE 01: PLAIN-ENGLISH PLAYBOOK ("WHAT / WHY / HOW" + PRINCIPLES + JARGON DICTIONARY)
 * Translates the entire 7-Skill Macro & Asymmetric Intelligence Stack into clear,
 * everyday conversational English with interactive tooltips everywhere.
 */

import { ACADEMY_CONTENT, CORE_PRINCIPLES } from '../../data/strategiesAndPrinciples.js';
import { MACRO_BASELINE_DEC_2026 } from '../../data/sectorsAndTickers.js';
import { JARGON_GLOSSARY } from '../../data/jargonGlossary.js';
import { escapeHtml } from '../utils/domHelpers.js';
import { autoJargon } from '../utils/jargonTooltips.js';

export function renderAcademyView(rootEl, state, callbacks) {
    if (!rootEl) return;

    const searchQ = (state.glossaryQuery || '').trim().toLowerCase();
    const allTerms = Object.entries(JARGON_GLOSSARY).sort((a, b) => a[1].title.localeCompare(b[1].title));
    const filteredTerms = searchQ
        ? allTerms.filter(([k, v]) =>
            k.includes(searchQ) ||
            v.title.toLowerCase().includes(searchQ) ||
            v.plain.toLowerCase().includes(searchQ)
        )
        : allTerms;

    rootEl.innerHTML = `
        <div class="module-hero-card">
            <div>
                <p class="terminal-kicker">MODULE_01 // PLAIN-ENGLISH PLAYBOOK &amp; SYSTEM GUIDE</p>
                <h2 class="section-title">${escapeHtml(ACADEMY_CONTENT.whatItMeans.title)}</h2>
                <p class="section-sub">${autoJargon(ACADEMY_CONTENT.whatItMeans.lead)}</p>
                <p class="tip-hint-strip">
                    <strong>Tip:</strong> Anywhere you see a <span class="jargon-tip" tabindex="0" role="button" data-jargon-key="asymmetry">dotted green word</span> in this workbench, hover or tap it for an instant plain-English definition.
                </p>
            </div>
            <div class="hero-quick-actions">
                <button type="button" class="matrix-btn is-primary" data-jump-tab="daily">[SEE TODAY&rsquo;S TOP SETUPS &rarr;]</button>
                <button type="button" class="matrix-btn is-ghost" data-jump-tab="xray">[LOOK UP ANY TICKER &rarr;]</button>
            </div>
        </div>

        <!-- WHAT THIS MEANS -->
        <section class="panel-card">
            <h3 class="panel-heading">&gt; 01. THE BIG IDEA: HOW SMART MACRO INVESTING ACTUALLY WORKS</h3>
            <div class="three-col-grid">
                ${ACADEMY_CONTENT.whatItMeans.points.map((pt, i) => `
                    <article class="sub-card">
                        <span class="step-pill">CORE IDEA 0${i + 1}</span>
                        <h4>${escapeHtml(pt.label)}</h4>
                        <p>${autoJargon(pt.body)}</p>
                    </article>
                `).join('')}
            </div>
        </section>

        <!-- WHY IT MATTERS -->
        <section class="panel-card">
            <h3 class="panel-heading">&gt; 02. ${escapeHtml(ACADEMY_CONTENT.whyItMatters.title.toUpperCase())}</h3>
            <div class="three-col-grid">
                ${ACADEMY_CONTENT.whyItMatters.cards.map(c => `
                    <article class="sub-card is-accent-left">
                        <h4>${escapeHtml(c.title)}</h4>
                        <p>${autoJargon(c.body)}</p>
                    </article>
                `).join('')}
            </div>
        </section>

        <!-- HOW TO DO IT PROPERLY (THE 5-STEP INTELLIGENCE CHAIN) -->
        <section class="panel-card">
            <div class="panel-head-row">
                <h3 class="panel-heading">&gt; 03. HOW TO DO IT PROPERLY: THE 5-STEP SUNDAY INTELLIGENCE CHAIN</h3>
                <button type="button" class="matrix-btn is-sm is-primary" data-jump-tab="chain">[⚡ RUN THIS 5-STEP CHAIN AUTOMATICALLY &rarr;]</button>
            </div>
            <p class="panel-lead">Instead of guessing off headlines or social media tips, run every idea through these five steps in order. Takes 15 minutes a week and filters out 90% of bad bets.</p>
            <div class="pipeline-grid">
                ${ACADEMY_CONTENT.howToDoIt.map(st => `
                    <article class="pipeline-step">
                        <div class="pipe-top">
                            <span class="step-pill is-solid">${escapeHtml(st.step)}</span>
                            <span class="pipe-skill">${escapeHtml(st.skill)}</span>
                        </div>
                        <h4>${escapeHtml(st.title)}</h4>
                        <p>${autoJargon(st.body)}</p>
                    </article>
                `).join('')}
            </div>
        </section>


        <!-- MODE_06 WEATHER -> OIL CAUSAL PROXY PLAYBOOK -->
        ${ACADEMY_CONTENT.causalProxyBox ? `
            <section class="panel-card is-highlight-panel">
                <div class="panel-head-row">
                    <h3 class="panel-heading">&gt; 04B. ${escapeHtml(ACADEMY_CONTENT.causalProxyBox.title.toUpperCase())}</h3>
                    <span class="meta-chip is-good">MODE_06 // CAUSAL PROXY</span>
                </div>
                <p class="panel-lead">${autoJargon(ACADEMY_CONTENT.causalProxyBox.lead)}</p>
                <div class="two-col-grid">
                    ${ACADEMY_CONTENT.causalProxyBox.pairs.map(pair => `
                        <article class="sub-card is-accent-left">
                            <span class="step-pill">REAL-WORLD SIGNAL</span>
                            <h4>${escapeHtml(pair.signal)} &rarr; <span class="is-good">${escapeHtml(pair.target)}</span></h4>
                            <p>${autoJargon(pair.why)}</p>
                        </article>
                    `).join('')}
                </div>
            </section>
        ` : ''}


        <!-- 16-FACTOR PLANET & HUMAN ENVIRONMENT SCORE EXPLAINER -->
        <section class="panel-card is-highlight-panel">
            <div class="panel-head-row">
                <h3 class="panel-heading">&gt; 04C. THE 16-FACTOR PLANET &amp; HUMAN ENVIRONMENT SCORE (WHY WE BUILT OUR OWN)</h3>
                <span class="meta-chip is-good">PHYSICAL + MENTAL + CIVIC</span>
            </div>
            <p class="panel-lead">
                Paid Wall Street ${autoJargon('ESG')} scores are locked behind paywalls—and worse, they usually only measure financial risk <em>to the company</em>, often giving oil giants or addictive social-media companies flattering ratings. Our transparent <strong>0–100 Planet &amp; Human Environment Score</strong> audits every ticker across <strong>16 explained factors</strong> (and enforces a <strong>Severe Harm Cap</strong> so heavy harm in any one area can never be hidden). Flip on <strong>MODE_07 // PLANET &amp; HUMAN FIRST</strong> to weight this score at 40% of all rankings, or toggle <strong>&gt;75 ENV ONLY</strong> in the top bar to hide every ticker scoring 75 or below everywhere:
            </p>
            <div class="three-col-grid">
                <article class="sub-card is-accent-left">
                    <span class="step-pill is-solid">PILLAR 1 &bull; 45% (6 FACTORS)</span>
                    <h4>Physical &amp; Ecological Planet</h4>
                    <p>Carbon &amp; fossil footprint, clean-transition enabler role, water/soil/toxics, land &amp; biodiversity, circularity/e-waste, and EPA safety compliance. <em>(Low scores: crude oil &amp; heavy polluters like XOM.)</em></p>
                </article>
                <article class="sub-card is-accent-left">
                    <span class="step-pill is-solid">PILLAR 2 &bull; 30% (5 FACTORS)</span>
                    <h4>Mental, Emotional &amp; Attention</h4>
                    <p>Addictive dopamine loops, youth &amp; everyday mental health, behavioral surveillance tracking, manipulative ${autoJargon('dark patterns')}, and worker dignity. <em>(Low scores: social-ad giants like META.)</em></p>
                </article>
                <article class="sub-card is-accent-left">
                    <span class="step-pill is-solid">PILLAR 3 &bull; 25% (5 FACTORS)</span>
                    <h4>Information, Civic &amp; Social Ethics</h4>
                    <p>Propaganda/outrage amplification, Senate lobbying &amp; ${autoJargon('regulatory capture')} (cross-checked live with Finnhub Senate filings!), ${autoJargon('greenwashing')} honesty, conflict/weapons impact, and real community utility.</p>
                </article>
            </div>
        </section>

        <!-- WORLD GEOPOLITICAL SNAPSHOT -->
        <section class="panel-card">
            <div class="panel-head-row">
                <h3 class="panel-heading">&gt; 04. GLOBAL GEOPOLITICAL BASELINE (${escapeHtml(MACRO_BASELINE_DEC_2026.asOf.toUpperCase())})</h3>
                <span class="meta-chip is-cyan">WHY THESE SECTORS NOW</span>
            </div>
            <p class="panel-lead">${autoJargon(MACRO_BASELINE_DEC_2026.summary)}</p>
            <div class="two-col-grid">
                ${MACRO_BASELINE_DEC_2026.pillars.map(p => `
                    <article class="sub-card">
                        <span class="step-pill">${escapeHtml(p.region.toUpperCase())}</span>
                        <h4>${escapeHtml(p.signal)}</h4>
                        <p>${autoJargon(p.detail)}</p>
                    </article>
                `).join('')}
            </div>
        </section>

        <!-- THE 11 INVESTMENT PRINCIPLES -->
        <section class="panel-card">
            <h3 class="panel-heading">&gt; 05. THE 11 INVESTMENT PRINCIPLES POWERING THIS WORKBENCH</h3>
            <p class="panel-lead">Great investors often clash because they prioritize different principles. Inside the Daily Board and Ticker X-Ray, you will always see a <strong>Principle Conflict Resolver</strong> telling you which rule is winning right now—and why.</p>
            <div class="principles-grid">
                ${CORE_PRINCIPLES.map(pr => `
                    <article class="principle-card">
                        <span class="principle-badge">${escapeHtml(pr.badge)}</span>
                        <h4>${escapeHtml(pr.name)}</h4>
                        <p>${autoJargon(pr.plain)}</p>
                    </article>
                `).join('')}
            </div>
        </section>

        <!-- SEARCHABLE PLAIN-ENGLISH JARGON DICTIONARY -->
        <section class="panel-card">
            <div class="panel-head-row">
                <h3 class="panel-heading">&gt; 06. SEARCHABLE PLAIN-ENGLISH JARGON DICTIONARY (${allTerms.length} TERMS)</h3>
                <input
                    type="search"
                    id="glossarySearchInput"
                    class="matrix-input"
                    placeholder="Filter jargon (e.g., P/E, ROIC, GOES, Barbell)..."
                    value="${escapeHtml(state.glossaryQuery || '')}"
                    aria-label="Search jargon dictionary"
                >
            </div>
            <div class="glossary-grid">
                ${filteredTerms.length === 0 ? '<p class="muted-note">No matching term found—try clearing your filter.</p>' : filteredTerms.map(([, item]) => `
                    <article class="glossary-item">
                        <h4>${escapeHtml(item.title)}</h4>
                        <p class="gl-plain">${escapeHtml(item.plain)}</p>
                        <p class="gl-why"><strong>Why it matters:</strong> ${escapeHtml(item.whyCares)}</p>
                    </article>
                `).join('')}
            </div>
        </section>
    `;

    rootEl.querySelectorAll('[data-jump-tab]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onJumpTab(btn.dataset.jumpTab));
    });

    const input = rootEl.querySelector('#glossarySearchInput');
    if (input) {
        input.addEventListener('input', (e) => {
            const pos = e.target.selectionStart;
            callbacks.onUpdateGlossaryQuery(e.target.value, pos);
        });
    }
}
