import { AXES } from '../data/topTenFrameworks.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderObserverSidebar(root, { choices, latestChoice, profile, showWeights, stage }) {
    const latestHtml = latestChoice
        ? `
            <div class="decoder-card is-live">
                <div class="decoder-card-top">
                    <span class="live-dot" aria-hidden="true"></span>
                    <span class="decoder-kicker">Chamber ${latestChoice.chamberNumeral} Decoded Immediately</span>
                </div>
                <h3 class="decoder-headline">${escapeHtml(latestChoice.option.observer.headline)}</h3>
                <p class="decoder-quote">&ldquo;${escapeHtml(latestChoice.option.label)}&rdquo;</p>
                <p class="decoder-meaning">${escapeHtml(latestChoice.option.observer.meaning)}</p>
                <div class="decoder-tradeoff">
                    <strong>Shadow / Watch-Out:</strong> ${escapeHtml(latestChoice.option.observer.tradeoff)}
                </div>

                <div class="delta-strip" aria-label="Trait shifts from this choice">
                    ${Object.entries(latestChoice.option.weights)
                        .map(([axisId, pts]) => {
                            const ax = AXES.find((a) => a.id === axisId);
                            if (!ax) return '';
                            return `<span class="delta-pill" style="--pill-color:${ax.color}">+${pts} ${ax.shortLabel}</span>`;
                        })
                        .join('')}
                </div>

                <div class="framework-hits">
                    <span class="hits-label">Top-10 Framework Signals:</span>
                    <div class="hits-tags">
                        ${latestChoice.option.observer.frameworks
                            .map((fw) => `<span class="hit-tag">${escapeHtml(fw)}</span>`)
                            .join('')}
                    </div>
                </div>
            </div>
        `
        : `
            <div class="decoder-card is-waiting">
                <div class="decoder-card-top">
                    <span class="waiting-dot" aria-hidden="true"></span>
                    <span class="decoder-kicker">Observer Console Armed</span>
                </div>
                <h3 class="decoder-headline">Waiting for Your First Move</h3>
                <p class="decoder-meaning">
                    The instant you pick any choice on the left, this panel decodes what that instinct reveals psychologically,
                    which of the Top 10 free aptitude tests it maps to, and how your 6-axis signal shifts across all 30 ordered archetypes.
                </p>
            </div>
        `;

    const metersHtml = AXES.map((ax) => {
        const val = profile.scores[ax.id] || 0;
        const delta = latestChoice?.option?.weights?.[ax.id] || 0;
        const isPrimary = choices.length >= 1 && profile.primaryAxis.id === ax.id;
        const isSecondary = choices.length >= 1 && profile.secondaryAxis.id === ax.id;
        const rankBadge = isPrimary
            ? `<span class="rank-chip is-primary">1st</span>`
            : isSecondary
                ? `<span class="rank-chip is-secondary">2nd</span>`
                : '';

        return `
            <div class="meter-row">
                <div class="meter-head">
                    <span class="meter-label">${ax.shortLabel} ${rankBadge}</span>
                    <span class="meter-val">
                        ${val > 0 ? `${val}` : '&mdash;'}
                        ${delta ? `<em class="meter-delta" style="color:${ax.color}">+${delta}</em>` : ''}
                    </span>
                </div>
                <div class="meter-track">
                    <div class="meter-bar" style="width:${val}%; background:${ax.color}; box-shadow: 0 0 12px ${ax.glow}"></div>
                </div>
            </div>
        `;
    }).join('');

    const historyHtml =
        choices.length > 0
            ? choices
                  .slice()
                  .reverse()
                  .map(
                      (c) => `
                        <li class="trail-item">
                            <span class="trail-num">Ch. ${c.chamberNumeral}</span>
                            <div>
                                <strong>${escapeHtml(c.option.observer.headline)}</strong>
                                <span class="trail-sub">${escapeHtml(c.chamberTitle)}</span>
                            </div>
                        </li>
                    `
                  )
                  .join('')
            : `<li class="trail-empty">Your decoded choice trail will build here chamber by chamber.</li>`;

    root.innerHTML = `
        <div class="observer-shell">
            <header class="observer-header">
                <div>
                    <span class="observer-badge">Battle School Observer Console</span>
                    <h2>Live Choice Decoder</h2>
                </div>
                <button type="button" class="mini-toggle-btn" data-action="toggle-mode" title="Hide sidebar and switch to pure Immersive mode">
                    Hide Sidebar
                </button>
            </header>

            ${latestHtml}

            <section class="observer-block" aria-label="Live 6-axis telemetry">
                <div class="block-row">
                    <h3>Live 6-Axis Signal</h3>
                    <span class="block-meta">${choices.length}/12 sampled</span>
                </div>
                <div class="meters-stack">${metersHtml}</div>
                ${
                    choices.length >= 2
                        ? `
                            <div class="emerging-read">
                                <span>Emerging (1 of 30): <strong>${escapeHtml(profile.archetype.title)}</strong></span>
                                <span class="emerging-order">${escapeHtml(profile.primaryAxis.shortLabel)} &rarr; ${escapeHtml(profile.secondaryAxis.shortLabel)}</span>
                            </div>
                        `
                        : ''
                }
            </section>

            <section class="observer-block tester-deck" aria-label="Aptitude testing controls">
                <h3>Test Harness Controls</h3>
                <div class="tester-btn-row">
                    <button type="button" class="tester-chip ${showWeights ? 'is-active' : ''}" data-action="toggle-weights" aria-pressed="${showWeights ? 'true' : 'false'}">
                        ${showWeights ? 'Hide Raw Weights' : 'Show Raw Weights'}
                    </button>
                    ${
                        stage === 'playing'
                            ? `<button type="button" class="tester-chip" data-action="simulate-rest">Auto-Finish Test Run</button>`
                            : ''
                    }
                    <button type="button" class="tester-chip" data-action="restart-game">Reset Run</button>
                </div>
            </section>

            <section class="observer-block" aria-label="Choice history">
                <h3>Decoded Choice Trail</h3>
                <ul class="trail-list">${historyHtml}</ul>
            </section>
        </div>
    `;
}
