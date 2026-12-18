import { escapeHtml } from '../utils/helpers.js';

const MOTIF_SVGS = {
    threshold: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M16 54V28a16 16 0 0 1 32 0v26" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M24 54V32a8 8 0 0 1 16 0v22" stroke="currentColor" stroke-width="1.5" opacity="0.6"/><circle cx="32" cy="22" r="3" fill="currentColor"/></svg>`,
    goblets: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M12 18h14l-3 14a4 4 0 0 1-8 0l-3-14Zm7 18v14m-6 0h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M38 18h14l-3 14a4 4 0 0 1-8 0l-3-14Zm7 18v14m-6 0h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M32 10v6m-3-3h6" stroke="currentColor" stroke-width="1.6" opacity="0.7"/></svg>`,
    horizon: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M8 42c10-12 18-12 24-4 8-14 16-14 24 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="20" r="7" stroke="currentColor" stroke-width="2"/><path d="M8 50h48" stroke="currentColor" stroke-width="1.5" opacity="0.55"/></svg>`,
    bridge: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M8 38c14-14 34-14 48 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 46h40M20 33v13M32 30v16M44 33v13" stroke="currentColor" stroke-width="1.6" opacity="0.7"/></svg>`,
    orchard: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="14" stroke="currentColor" stroke-width="2"/><circle cx="32" cy="32" r="5" stroke="currentColor" stroke-width="1.8"/><path d="M32 10v8M32 46v8M10 32h8M46 32h8M17 17l5 5M42 42l5 5M47 17l-5 5M22 42l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    lanterns: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M22 20h20l4 18-14 14-14-14 4-18Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M32 10v10" stroke="currentColor" stroke-width="2"/><circle cx="32" cy="34" r="4" fill="currentColor" opacity="0.85"/></svg>`,
    campfire: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M32 14c7 10 12 16 12 24a12 12 0 1 1-24 0c0-8 5-14 12-24Z" stroke="currentColor" stroke-width="2"/><path d="M32 28c3 4 5 7 5 11a5 5 0 1 1-10 0c0-4 2-7 5-11Z" fill="currentColor" opacity="0.65"/></svg>`,
    library: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M14 16h14a6 6 0 0 1 4 2 6 6 0 0 1 4-2h14v32H36a6 6 0 0 0-4 2 6 6 0 0 0-4-2H14V16Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M32 18v32" stroke="currentColor" stroke-width="1.6" opacity="0.7"/></svg>`,
    gravity: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="16" y="16" width="32" height="32" rx="4" transform="rotate(45 32 32)" stroke="currentColor" stroke-width="2"/><circle cx="32" cy="32" r="5" fill="currentColor"/><path d="M32 8v8M32 48v8M8 32h8M48 32h8" stroke="currentColor" stroke-width="1.5" opacity="0.6"/></svg>`,
    tower: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M24 52l4-30h8l4 30M20 52h24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="15" r="4" fill="currentColor"/><path d="M16 15a16 16 0 0 1 32 0M21 15a11 11 0 0 1 22 0" stroke="currentColor" stroke-width="1.5" opacity="0.65"/></svg>`,
    crown: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M12 44L16 22l10 10 6-14 6 14 10-10 4 22H12Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 50h36" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    mirror: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><ellipse cx="32" cy="32" rx="16" ry="22" stroke="currentColor" stroke-width="2"/><path d="M24 22l12-8M22 34l18-12" stroke="currentColor" stroke-width="1.5" opacity="0.65" stroke-linecap="round"/></svg>`
};

export function renderIntro(root, { totalChambers }) {
    root.innerHTML = `
        <section class="dream-stage intro-stage" aria-labelledby="introTitle">
            <div class="orb-crest" aria-hidden="true">
                <div class="orb-ring"></div>
                <div class="orb-core"></div>
            </div>
            <p class="eyebrow-dream">Track 03 &bull; Aptitude Labyrinth &bull; Inspired by Ender&rsquo;s Mind Game</p>
            <h1 id="introTitle" class="dream-title">The Mind Game</h1>
            <p class="dream-lead">
                Twelve connected, dreamlike chambers built from the <strong>Top 10 free aptitude tests</strong>
                (O*NET, Big Five, VIA, CareerExplorer, HIGH5, MAPP, Truity, 16Personalities, 123test &amp; CareerFitter).
                Every choice shapes how you step into the next room, with zero &ldquo;right&rdquo; answers and 30 ordered archetypes waiting at the Mirror.
            </p>

            <div class="version-picker" role="group" aria-label="Choose Mind Game version">
                <button type="button" class="version-card v-immersive" data-start-mode="immersive">
                    <span class="version-tag">Version 1 &bull; Pure Experience</span>
                    <h2>Enter the Mind Game</h2>
                    <p>Full-screen dreamlike journey with no spoilers. Drift through all ${totalChambers} connected chambers until the Mirror at the End of the World reveals your full profile.</p>
                    <span class="version-cta">Begin Immersive Run &rarr;</span>
                </button>

                <button type="button" class="version-card v-observer" data-start-mode="observer">
                    <span class="version-tag">Version 2 &bull; Live Decoder Console</span>
                    <h2>Play With the Observer Sidebar</h2>
                    <p>Opens a live decoder panel on the right that immediately explains what every choice reveals, which of the Top 10 tests it connects to, and how your 6 axes shift in real time.</p>
                    <span class="version-cta">Launch With Right Sidebar &rarr;</span>
                </button>
            </div>

            <div class="framework-ribbon" aria-label="Synthesized free aptitude frameworks">
                <span class="ribbon-label">Distilled From 10 Free Frameworks:</span>
                <span>O*NET RIASEC</span>
                <span>Big Five</span>
                <span>VIA Strengths</span>
                <span>CareerExplorer</span>
                <span>HIGH5</span>
                <span>MAPP</span>
                <span>Truity</span>
                <span>16Personalities</span>
                <span>123test</span>
                <span>CareerFitter</span>
            </div>
        </section>
    `;
}

export function renderChamber(root, { chamber, index, total, options, selectedOptionId, showWeights, awaitingAdvance, mode, transitionBridge }) {
    const pct = Math.round((index / total) * 100);
    const svg = MOTIF_SVGS[chamber.motif] || MOTIF_SVGS.threshold;
    const bridgeHtml = transitionBridge
        ? `<p class="chamber-transition">${escapeHtml(transitionBridge)}</p>`
        : '';

    root.innerHTML = `
        <article class="dream-stage chamber-stage" style="--chamber-accent: ${chamber.accent}">
            <div class="chamber-progress-row">
                <div class="chamber-meta">
                    <span class="chamber-numeral">Chamber ${chamber.number} of ${total}</span>
                    <span class="chamber-realm">${escapeHtml(chamber.realm)}</span>
                </div>
                <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Mind Game progress">
                    <div class="progress-fill" style="width: ${Math.max(4, pct)}%"></div>
                </div>
            </div>

            <div class="chamber-header">
                <div class="chamber-motif" style="color: ${chamber.accent}">${svg}</div>
                <div>
                    <h1 class="chamber-title">${escapeHtml(chamber.title)}</h1>
                </div>
            </div>

            ${bridgeHtml}
            <p class="chamber-narrative">${escapeHtml(chamber.narrative)}</p>

            <div class="choices-grid" role="group" aria-label="Choose your response">
                ${options
                    .map((opt, idx) => {
                        const letter = String.fromCharCode(65 + idx);
                        const isSelected = selectedOptionId === opt.id;
                        const weightPills = showWeights
                            ? `<span class="raw-weights">${Object.entries(opt.weights)
                                  .map(([k, v]) => `${k} +${v}`)
                                  .join(' · ')}</span>`
                            : '';
                        return `
                            <button
                                type="button"
                                class="choice-card ${isSelected ? 'is-selected' : ''}"
                                data-choose-option="${opt.id}"
                                aria-pressed="${isSelected ? 'true' : 'false'}"
                            >
                                <span class="choice-key">${letter}</span>
                                <span class="choice-body">
                                    <span class="choice-text">${escapeHtml(opt.label)}</span>
                                    ${weightPills}
                                </span>
                            </button>
                        `;
                    })
                    .join('')}
            </div>

            <div class="chamber-footer-bar">
                <button type="button" class="ghost-dream-btn" data-action="prev-chamber" ${index === 0 ? 'disabled' : ''}>
                    &larr; Previous Chamber
                </button>

                ${
                    mode === 'observer' && awaitingAdvance
                        ? `<button type="button" class="primary-dream-btn pulse-cta" data-action="next-chamber">
                               ${index + 1 === total ? 'Step Before the Mirror &rarr;' : 'Continue to Chamber ' + (chamber.number + 1) + ' &rarr;'}
                           </button>`
                        : `<span class="chamber-hint">
                               ${
                                   mode === 'observer'
                                       ? 'Pick a choice to read its live meaning on the right &rarr;'
                                       : 'Trust your first honest instinct. Every path is balanced.'
                               }
                           </span>`
                }
            </div>
        </article>
    `;
}
