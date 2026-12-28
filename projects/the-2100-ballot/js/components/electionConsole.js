/**
 * Election Console Component
 * Renders the 4-Era turn selector, 6 Major Player leadership cards (each with 4 non-partisan
 * policy archetypes and candid trade-offs), Rest of World dynamic spillover monitor,
 * and Voter Backlash Reality Check meter.
 */

import { COUNTRIES, ERAS, ARCHETYPES, ARCHETYPE_BY_CODE, REST_OF_WORLD } from '../../data/countriesAndCandidates.js';

function esc(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function renderElectionConsole(container, state, simResult, callbacks) {
    if (!container) return;
    const era = ERAS[state.activeEra] || ERAS[0];
    const backlash = Math.round(simResult.voterBacklashIndex);
    const backlashTone = backlash >= 55 ? 'high' : (backlash >= 36 ? 'warn' : 'good');
    const backlashNote = backlash >= 55
        ? 'High short-term transition friction: abrupt fossil taxes or closures risk populist pushback unless paired with household rebates and worker retraining.'
        : (backlash >= 36
            ? 'Moderate political effort: industrial clean-tech investments face grid-permitting and capex debates, but build durable local-job coalitions.'
            : 'Low immediate voter friction, though avoiding early transition effort shifts much steeper disaster costs onto future voters.');

    const eraTabsHtml = ERAS.map(e => {
        const isActive = e.index === state.activeEra;
        // Count how many Big 6 are Clean-Tech or Decarbonizer in this era
        const greenCount = COUNTRIES.filter(c => (state.ballot[c.id]?.[e.index] ?? 1) >= 2).length;
        return `
            <button type="button" class="era-tab ${isActive ? 'is-active' : ''}" data-action="select-era" data-era="${e.index}" aria-pressed="${isActive}">
                <span class="era-tab-years">${esc(e.shortLabel)}</span>
                <span class="era-tab-meta">${greenCount}/6 clean pivot</span>
            </button>
        `;
    }).join('');

    const cardsHtml = COUNTRIES.map(country => {
        const activeCode = state.ballot[country.id]?.[state.activeEra] ?? 1;
        const activeArch = ARCHETYPE_BY_CODE[activeCode] || ARCHETYPE_BY_CODE[1];
        const eraDots = ERAS.map(e => {
            const cCode = state.ballot[country.id]?.[e.index] ?? 1;
            const cArch = ARCHETYPE_BY_CODE[cCode] || ARCHETYPE_BY_CODE[1];
            const isCur = e.index === state.activeEra;
            return `<span class="era-mini-dot ${isCur ? 'is-current' : ''}" style="background:${cArch.color}" title="${esc(e.label)}: ${esc(cArch.shortName)}"></span>`;
        }).join('');

        const pillsHtml = ARCHETYPES.map(arch => {
            const selected = arch.code === activeCode;
            return `
                <button type="button"
                    class="arch-btn ${selected ? 'is-selected' : ''}"
                    data-action="pick-arch"
                    data-country="${esc(country.id)}"
                    data-code="${arch.code}"
                    style="--arch-color:${arch.color};--arch-tint:${arch.bgTint}"
                    aria-pressed="${selected}">
                    <span class="arch-dot" style="background:${arch.color}"></span>
                    <span class="arch-name">${esc(arch.shortName)}</span>
                </button>
            `;
        }).join('');

        return `
            <article class="country-card" style="--card-accent:${activeArch.color}">
                <div class="country-head">
                    <div class="country-id-wrap">
                        <span class="country-flag">${esc(country.flag)}</span>
                        <div>
                            <h3 class="country-name">${esc(country.name)}</h3>
                            <p class="country-share">${country.sharePct}% of global <span class="jargon-term" data-jargon="GtCO₂e">GtCO₂e</span> &middot; 2025: ${esc(country.trend2025)}</p>
                        </div>
                    </div>
                    <div class="country-era-strip" aria-label="Selections across 4 eras">
                        ${eraDots}
                        <button type="button" class="apply-all-btn" data-action="apply-country-all" data-country="${esc(country.id)}" title="Apply ${esc(activeArch.shortName)} to all 4 eras for ${esc(country.name)}">
                            All 4 Eras
                        </button>
                    </div>
                </div>

                <div class="arch-grid" role="group" aria-label="Leadership policy for ${esc(country.name)} in ${esc(era.label)}">
                    ${pillsHtml}
                </div>

                <div class="country-policy-note" style="background:${activeArch.bgTint};border-left-color:${activeArch.color}">
                    <div class="policy-note-top">
                        <strong>${esc(activeArch.name)}</strong>
                        <span class="policy-tag" style="color:${activeArch.color}">${esc(activeArch.tag)}</span>
                    </div>
                    <p class="policy-specific">${esc(country.contextNotes[activeCode])}</p>
                    <div class="tradeoff-row">
                        <span class="tradeoff-pill upside"><strong>Upside:</strong> ${esc(activeArch.upside)}</span>
                        <span class="tradeoff-pill cost"><strong>Trade-off:</strong> ${esc(activeArch.tradeoff)}</span>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    const rowSign = simResult.rowChange2050Pct > 0 ? '+' : '';
    const rowTone = simResult.rowChange2050Pct <= -20 ? 'good' : (simResult.rowChange2050Pct <= 5 ? 'warn' : 'critical');

    container.innerHTML = `
        <div class="console-header">
            <div>
                <span class="section-eyebrow">Step 1 &bull; Cast Global Leadership Ballots</span>
                <h2 class="console-title">Choose Governing Philosophies by Era</h2>
            </div>
            <button type="button" class="ghost-mini-btn" data-action="copy-era-forward" title="Copy current era selections to all remaining eras">
                Copy Era &rarr; Future
            </button>
        </div>

        <div class="era-tabs" role="tablist" aria-label="Election eras">${eraTabsHtml}</div>

        <div class="era-context-banner">
            <strong>${esc(era.label)}: ${esc(era.headline)}</strong>
            <p>${esc(era.summary)}</p>
        </div>

        <div class="country-cards-stack">${cardsHtml}</div>

        <div class="row-reactive-box tone-${rowTone}">
            <div class="row-top">
                <div>
                    <span class="row-eyebrow">Auto-Reactive Bloc &bull; ${REST_OF_WORLD.sharePct}% of Global Emissions</span>
                    <h3>${esc(REST_OF_WORLD.name)}</h3>
                </div>
                <span class="row-badge tone-${rowTone}">${rowSign}${simResult.rowChange2050Pct}% by 2050</span>
            </div>
            <p>${esc(simResult.rowNarrative)} Powered by <span class="jargon-term" data-jargon="Wright's Law">Wright’s Law</span> cost drops and <span class="jargon-term" data-jargon="CBAM">CBAM</span> trade spillovers.</p>
        </div>

        <div class="reality-check-box tone-${backlashTone}">
            <div class="rc-top">
                <span><strong>Reality Check:</strong> Near-Term Political &amp; Transition Friction</span>
                <span class="rc-score tone-${backlashTone}">${backlash}/100</span>
            </div>
            <div class="rc-bar-track" aria-hidden="true">
                <div class="rc-bar-fill tone-${backlashTone}" style="width:${Math.min(100, Math.max(8, backlash))}%"></div>
            </div>
            <p class="rc-note">${esc(backlashNote)}</p>
        </div>
    `;

    // Event delegation
    container.onclick = (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.dataset.action;
        if (action === 'select-era') {
            callbacks.onSelectEra(Number(btn.dataset.era));
        } else if (action === 'pick-arch') {
            callbacks.onPickArchetype(btn.dataset.country, state.activeEra, Number(btn.dataset.code));
        } else if (action === 'apply-country-all') {
            callbacks.onApplyCountryAllEras(btn.dataset.country);
        } else if (action === 'copy-era-forward') {
            callbacks.onCopyEraForward(state.activeEra);
        }
    };
}
