/**
 * The Pairing Engine v3 — UI Renderers
 * Renders the 4-Stage Pipeline Bar, Active Seed Spotlight, 3 Media Cards with
 * Expandable "Algorithm X-Ray" (5-signal breakdown) + 👍/👎 Rocchio Feedback,
 * 5-Color Hex Swatch Mood Board, and Rabbit-Hole Trail.
 */

import {
    DNA_AXES,
    LENS_CONFIG,
    MEDIUM_META,
    describeAxisPole,
    normalizePaletteSwatches
} from './v3EngineClient.js';

export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderMediaFrame(work, size = 'card') {
    const med = MEDIUM_META[work.medium] || MEDIUM_META.book;
    if (!work.imageUrl) {
        return `
            <div class="mat-frame mat-${size} is-plaque">
                <div class="gallery-plaque">
                    <span class="plaque-eyebrow">${escapeHtml(med.icon)} RECORD</span>
                    <strong class="plaque-title">${escapeHtml(work.title)}</strong>
                    ${work.creator ? `<span class="plaque-creator">${escapeHtml(work.creator)}${work.year ? ` · ${escapeHtml(work.year)}` : ''}</span>` : ''}
                    ${work.movement ? `<span class="plaque-sub">${escapeHtml(work.movement)}</span>` : ''}
                </div>
            </div>
        `;
    }
    const aspectClass = work.medium === 'music' ? 'art-square' : 'art-portrait';
    const safeTitle = escapeHtml(work.title);
    return `
        <div class="mat-frame mat-${size}">
            <img
                class="mat-artwork ${aspectClass}"
                src="${escapeHtml(work.imageUrl)}"
                alt="${escapeHtml(`${work.title}${work.creator ? ` by ${work.creator}` : ''}`)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                onerror="this.closest('.mat-frame').classList.add('is-plaque'); this.outerHTML='<div class=&quot;gallery-plaque&quot;><span class=&quot;plaque-eyebrow&quot;>CATALOG RECORD</span><strong class=&quot;plaque-title&quot;>${safeTitle}</strong></div>';"
            >
        </div>
    `;
}

export function renderFeaturedChips(container, works, activeId) {
    if (!container) return;
    container.innerHTML = works.map(w => {
        const med = MEDIUM_META[w.medium] || MEDIUM_META.book;
        return `
            <button type="button" class="seed-chip medium-${w.medium}${w.id === activeId ? ' is-active' : ''}" data-seed-id="${escapeHtml(w.id)}">
                <span class="chip-dot" aria-hidden="true"></span>
                <span>${escapeHtml(w.title)}</span>
                <span class="chip-med">${escapeHtml(med.icon)}</span>
            </button>
        `;
    }).join('');
}

export function renderSearchDropdown(container, results, query, isLoading, mediumFilter = 'all') {
    if (!container) return;
    if (isLoading) {
        container.hidden = false;
        container.innerHTML = `<div class="search-status"><span class="pulse-dot"></span>Searching books, films, TV &amp; music for “${escapeHtml(query)}”…</div>`;
        return;
    }

    const opts = [
        { key: 'book', label: 'Book' },
        { key: 'film', label: 'Film / TV' },
        { key: 'music', label: 'Music Artist / Song' }
    ].filter(o => mediumFilter === 'all' || o.key === mediumFilter);

    const footerHtml = query.trim().length >= 2 ? `
        <div class="search-custom-footer">
            <span class="custom-footer-label">Not listed? Send <strong>“${escapeHtml(query.trim())}”</strong> into the 4-Stage Ranker as:</span>
            <div class="custom-medium-btns">
                ${opts.map(o => `<button type="button" class="btn-custom-med medium-${o.key}" data-action="custom-seed" data-custom-medium="${o.key}">${escapeHtml(o.label)} →</button>`).join('')}
            </div>
        </div>
    ` : '';

    if (!results.length) {
        if (query.trim().length >= 2) {
            container.hidden = false;
            container.innerHTML = `<div class="search-empty">No exact catalog hit for <strong>“${escapeHtml(query)}”</strong>.</div>${footerHtml}`;
        } else {
            container.hidden = true;
            container.innerHTML = '';
        }
        return;
    }

    container.hidden = false;
    container.innerHTML = `
        <ul class="search-results-list" role="listbox">
            ${results.map((item, idx) => {
                const med = MEDIUM_META[item.medium] || MEDIUM_META.book;
                return `
                    <li role="option" class="search-result-item" data-result-index="${idx}" tabindex="0">
                        <span class="result-badge medium-${item.medium}">${escapeHtml(item.badgeLabel || med.icon)}</span>
                        <div class="result-copy">
                            <span class="result-title">${escapeHtml(item.title)}</span>
                            <span class="result-meta">${escapeHtml(item.creator || '')}${item.year ? ` · ${escapeHtml(item.year)}` : ''}</span>
                        </div>
                        <span class="result-source">${escapeHtml(item.sourceLabel || 'Catalog')}</span>
                    </li>
                `;
            }).join('')}
        </ul>
        ${footerHtml}
    `;
}

export function renderPipelineTelemetry(container, stats) {
    if (!container || !stats) return;
    const aiCountTag = stats.aiVerifiedHits ? ` + ${stats.aiVerifiedHits} AI Verified` : '';
    const s1Label = stats.vectorizeActive
        ? `Stage 1 · Retrieval: ${stats.retrievedCandidates} works (${stats.vectorizeHits} Vectorize${aiCountTag} + Collab)`
        : `Stage 1 · Retrieval: ${stats.retrievedCandidates} works (Collab${aiCountTag} + Corpus)`;
    const s2Label = stats.neuralRerankerUsed
        ? `Stage 2 · Cross-Encoder: bge-reranker-base (${stats.shortlistedForRerank} scored)`
        : `Stage 2 · Multi-Objective Ranker (${stats.shortlistedForRerank} scored)`;
    const s3Label = `Stage 3 · MMR Diversity (λ=${stats.mmrLambda ?? 0.74})`;
    const s4Label = `Stage 4 · ${stats.rocchioApplied ? 'Rocchio Active' : 'Rocchio Ready'} · ${stats.d1CrowdActive ? 'D1 Crowd Live' : 'Session Learning'}`;

    container.innerHTML = `
        <span class="pipe-pill is-live">${escapeHtml(s1Label)}</span>
        <span class="pipe-arrow" aria-hidden="true">→</span>
        <span class="pipe-pill${stats.neuralRerankerUsed ? ' is-neural' : ''}">${escapeHtml(s2Label)}</span>
        <span class="pipe-arrow" aria-hidden="true">→</span>
        <span class="pipe-pill">${escapeHtml(s3Label)}</span>
        <span class="pipe-arrow" aria-hidden="true">→</span>
        <span class="pipe-pill${stats.rocchioApplied ? ' is-rocchio' : ''}">${escapeHtml(s4Label)}</span>
    `;
}

export function renderSeedSpotlight(container, boardState, audioState) {
    if (!container || !boardState?.seed) return;
    const { seed, lens } = boardState;
    const med = MEDIUM_META[seed.medium] || MEDIUM_META.book;
    const lensMeta = LENS_CONFIG[lens] || LENS_CONFIG.echo;
    const dna = seed.dna || {};

    const isPlayingSeed = audioState?.playing && audioState.activeId === seed.id;
    const seedAudioPct = isPlayingSeed ? Math.round((audioState.progress || 0) * 100) : 0;

    container.innerHTML = `
        <div class="seed-spotlight-grid">
            <div class="seed-visual-col">
                ${renderMediaFrame(seed, 'seed')}
            </div>
            <div class="seed-meta-col">
                <div class="seed-badges-row">
                    <span class="medium-pill medium-${seed.medium}">ACTIVE SEED · ${escapeHtml(med.label.toUpperCase())}</span>
                    <span class="layer-pill">4-Stage Recommender v3</span>
                </div>
                <h2 class="seed-title">${escapeHtml(seed.title)}</h2>
                <p class="seed-byline">
                    ${seed.creator ? `<strong>${escapeHtml(seed.creator)}</strong>` : ''}
                    ${seed.year ? `<span>· ${escapeHtml(seed.year)}</span>` : ''}
                    ${seed.movement ? `<span>· ${escapeHtml(seed.movement)}</span>` : ''}
                </p>
                ${seed.telemetryLabel ? `
                    <div class="signals-read-strip">
                        <span class="signals-read-label">Signals Read</span>
                        <span class="signals-read-vals">${escapeHtml(seed.telemetryLabel)}</span>
                    </div>
                ` : ''}
                ${seed.essence ? `<p class="seed-essence">${escapeHtml(seed.essence)}</p>` : ''}
                ${seed.medium === 'music' && seed.previewUrl ? `
                    <div class="audio-preview-bar seed-audio-bar ${isPlayingSeed ? 'is-playing' : ''}">
                        <button type="button" class="btn-audio-play" data-action="toggle-audio" data-track-id="${escapeHtml(seed.id)}" data-preview-url="${escapeHtml(seed.previewUrl)}">
                            ${isPlayingSeed ? '❚❚ Pause Seed 30s Preview' : '▶ Listen to Seed · 30s Preview'}
                        </button>
                        <div class="audio-progress-rail"><div class="audio-progress-fill" style="width:${seedAudioPct}%"></div></div>
                    </div>
                ` : ''}
                <div class="seed-lens-callout">
                    <strong>${escapeHtml(lensMeta.label)} Lens (${escapeHtml(lensMeta.subtitle)}):</strong>
                    ${escapeHtml(lensMeta.desc)}
                </div>
            </div>
            <div class="seed-dna-col">
                <div class="dna-panel-header">
                    <h3>Seed Taste Profile</h3>
                    <span class="dna-panel-sub">8 DNA Axes</span>
                </div>
                <div class="dna-bars-grid">
                    ${DNA_AXES.map(ax => {
                        const val = dna[ax.key] ?? 50;
                        const pole = describeAxisPole(ax.key, val);
                        return `
                            <div class="dna-row" title="${escapeHtml(ax.desc)}">
                                <div class="dna-row-head">
                                    <span class="dna-axis-name">${escapeHtml(ax.label)}</span>
                                    <span class="dna-axis-pole">${escapeHtml(pole)}</span>
                                    <span class="dna-axis-val">${val}</span>
                                </div>
                                <div class="dna-track">
                                    <span class="dna-pole-end">${escapeHtml(ax.low)}</span>
                                    <div class="dna-bar-rail">
                                        <div class="dna-bar-fill" style="width:${val}%"></div>
                                        <span class="dna-bar-pin" style="left:${val}%"></span>
                                    </div>
                                    <span class="dna-pole-end is-high">${escapeHtml(ax.high)}</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;
}

function renderXrayBar(label, value, accentClass = '') {
    if (value === null || value === undefined) return '';
    const v = Math.max(0, Math.min(100, Math.round(value)));
    return `
        <div class="xray-row">
            <span class="xray-label">${escapeHtml(label)}</span>
            <div class="xray-bar-rail"><div class="xray-bar-fill ${accentClass}" style="width:${v}%"></div></div>
            <span class="xray-val">${v}%</span>
        </div>
    `;
}

export function renderQuadrantBoard(container, boardState, altOffsets, audioState, feedbackMap, isLoading) {
    if (!container) return;

    if (isLoading) {
        container.innerHTML = ['book', 'film', 'music', 'palette'].map(m => {
            const lbl = m === 'palette' ? '5-Color Palette' : (MEDIUM_META[m]?.label || m);
            return `
                <article class="pairing-card is-loading medium-${m}">
                    <div class="card-top-bar"><span class="medium-tag">${escapeHtml(lbl)}</span><span class="skeleton-pill">Ranking…</span></div>
                    <div class="mat-frame mat-card skeleton-shimmer"></div>
                    <div class="card-body"><div class="skeleton-line w-75"></div><div class="skeleton-line w-50"></div><div class="skeleton-line w-100"></div></div>
                </article>
            `;
        }).join('');
        return;
    }

    if (!boardState?.quadrants) return;
    const { seed, lens, quadrants } = boardState;
    const lensMeta = LENS_CONFIG[lens] || LENS_CONFIG.echo;

    const mediaCardsHtml = ['book', 'film', 'music'].map(mediumKey => {
        const list = quadrants[mediumKey] || [];
        const med = MEDIUM_META[mediumKey];
        const isCompanion = seed.medium === mediumKey;
        const idx = list.length ? (altOffsets[mediumKey] || 0) % list.length : 0;
        const item = list[idx];

        if (!item) {
            return `<article class="pairing-card medium-${mediumKey}"><div class="card-top-bar"><span class="medium-tag">${escapeHtml(med.label)}</span></div><p class="card-empty">No ranked candidate available.</p></article>`;
        }

        const isPlayingThis = audioState?.playing && audioState.activeId === item.id;
        const audioPct = isPlayingThis ? Math.round((audioState.progress || 0) * 100) : 0;
        const fbState = feedbackMap.get(item.id) || null; // 'positive' | 'negative' | null
        const xray = item.xray || {};

        const audioHtml = item.medium === 'music' && item.previewUrl
            ? `
                <div class="audio-preview-bar ${isPlayingThis ? 'is-playing' : ''}">
                    <button type="button" class="btn-audio-play" data-action="toggle-audio" data-track-id="${escapeHtml(item.id)}" data-preview-url="${escapeHtml(item.previewUrl)}">
                        ${isPlayingThis ? '❚❚ Pause 30s Preview' : '▶ Listen · 30s Preview'}
                    </button>
                    <div class="audio-progress-rail"><div class="audio-progress-fill" style="width:${audioPct}%"></div></div>
                </div>
            `
            : '';

        return `
            <article class="pairing-card medium-${mediumKey} just-loaded" data-card-medium="${mediumKey}">
                <div class="card-top-bar">
                    <div class="card-top-left">
                        <span class="medium-tag">${escapeHtml(isCompanion ? med.companionLabel : med.label)}</span>
                        <span class="rank-pill">MMR #${idx + 1}</span>
                        ${lens === 'lineage' && item.lineageRel ? `<span class="lineage-tag">${item.lineageRel === 'root' ? '← Root' : 'Ripple →'}</span>` : ''}
                    </div>
                    <span class="match-badge" title="5-signal Multi-Objective Rank Score">${escapeHtml(item.matchScore ?? 88)}% Rank</span>
                </div>

                ${renderMediaFrame(item, 'card')}

                <div class="card-body">
                    <div class="card-heading-block">
                        <h3 class="card-title">${escapeHtml(item.title)}</h3>
                        ${(item.creator && !/^(Unknown|Feature Film|TV Series)/i.test(item.creator))
                            ? `<p class="card-creator">${escapeHtml(item.creator)}${item.year ? ` <span class="card-year">· ${escapeHtml(item.year)}</span>` : ''}</p>`
                            : (item.year ? `<p class="card-creator"><span class="card-year">${escapeHtml(item.year)}</span></p>` : '')}
                        ${item.subLabel ? `<p class="card-sublabel">${escapeHtml(item.subLabel)}</p>` : ''}
                    </div>

                    ${item.essence && item.essence !== item.rationale ? `<p class="card-essence">${escapeHtml(item.essence)}</p>` : ''}

                    ${audioHtml}

                    <div class="rationale-box">
                        <span class="rationale-label">Why It Was Chosen (#${idx + 1})</span>
                        <p class="rationale-text">${escapeHtml(item.rationale || item.essence || '')}</p>
                    </div>

                    <!-- Stage 2/3 Algorithm X-Ray Drawer -->
                    <details class="xray-drawer">
                        <summary class="xray-summary">
                            <span>Algorithm X-Ray (5-Signal Score Breakdown)</span>
                            <span class="xray-cue">Inspect ▾</span>
                        </summary>
                        <div class="xray-body">
                            ${renderXrayBar('Audio DSP Match (Mender)', xray.audioDsp, 'is-dsp')}
                            ${renderXrayBar('Neural Cross-Encoder', xray.neuralRerank, 'is-neural')}
                            ${renderXrayBar('Semantic Vector', xray.semanticVector, 'is-vec')}
                            ${renderXrayBar('Collaborative Graph', xray.collabGraph, 'is-collab')}
                            ${renderXrayBar('8-Axis DNA Lens Fit', xray.dnaLensFit, 'is-dna')}
                            ${renderXrayBar('Discovery Spectrum Fit', xray.discoveryFit, 'is-pop')}
                            ${renderXrayBar('D1 Crowd Engagement', xray.crowdSignal, 'is-crowd')}
                            <div class="xray-meta-row">
                                <span>Sources: <strong>${escapeHtml((xray.generators || [item.sourceLabel || 'Catalog']).join(' + '))}</strong></span>
                                ${xray.vibePenaltyPts > 0 ? `<span>Pacing guard: −${escapeHtml(xray.vibePenaltyPts)} pts</span>` : ''}
                                ${xray.crowdImpressions ? `<span>${escapeHtml(xray.crowdImpressions)} logged impressions</span>` : ''}
                            </div>
                        </div>
                    </details>

                    <!-- Stage 4 Closed-Loop Feedback (Rocchio Live Re-Rank + D1 Log) -->
                    <div class="feedback-bar" role="group" aria-label="Steer recommendations with feedback">
                        <button type="button" class="btn-fb btn-fb-pos ${fbState === 'positive' ? 'is-selected' : ''}" data-action="feedback" data-fb-type="positive" data-medium="${mediumKey}" data-alt-index="${idx}">
                            👍 Spot On
                        </button>
                        <button type="button" class="btn-fb btn-fb-neg ${fbState === 'negative' ? 'is-selected' : ''}" data-action="feedback" data-fb-type="negative" data-medium="${mediumKey}" data-alt-index="${idx}">
                            👎 Not This Vibe
                        </button>
                    </div>

                    <div class="card-footer-actions">
                        <button type="button" class="btn-pivot" data-action="pivot-seed" data-medium="${mediumKey}" data-alt-index="${idx}">
                            Make This the Seed →
                        </button>
                        ${list.length > 1 ? `
                            <button type="button" class="btn-swap" data-action="swap-alt" data-medium="${mediumKey}">
                                Swap ↻ <span class="swap-count">${idx + 1}/${list.length}</span>
                            </button>
                        ` : ''}
                    </div>
                </div>
            </article>
        `;
    }).join('');

    const palette = normalizePaletteSwatches(boardState.palette, seed.dna, lens);
    const paletteCardHtml = `
        <article class="pairing-card medium-palette just-loaded" data-card-medium="palette">
            <div class="card-top-bar">
                <div class="card-top-left">
                    <span class="medium-tag">5-Color Palette</span>
                    <span class="lineage-tag">${escapeHtml(lensMeta.label)} Vibe</span>
                </div>
                <span class="match-badge">5 Hex Swatches</span>
            </div>
            <div class="palette-swatch-strip" role="group" aria-label="5 hex color swatches matching ${escapeHtml(seed.title)}">
                ${palette.map(sw => `
                    <button type="button" class="palette-chip" data-copy-hex="${escapeHtml(sw.hex)}" style="background:${escapeHtml(sw.hex)}" title="Copy ${escapeHtml(sw.hex)} — ${escapeHtml(sw.name)}">
                        <span class="palette-chip-hex">${escapeHtml(sw.hex)}</span>
                    </button>
                `).join('')}
            </div>
            <div class="card-body">
                <div class="card-heading-block">
                    <h3 class="card-title">Color Mood Board</h3>
                    <p class="card-creator">${escapeHtml(seed.title)} <span class="card-year">· ${escapeHtml(lensMeta.subtitle)}</span></p>
                </div>
                <ul class="palette-hex-list">
                    ${palette.map(sw => `
                        <li class="palette-hex-row">
                            <button type="button" class="palette-row-btn" data-copy-hex="${escapeHtml(sw.hex)}">
                                <span class="palette-mini-dot" style="background:${escapeHtml(sw.hex)}"></span>
                                <code class="palette-hex-code">${escapeHtml(sw.hex)}</code>
                                <span class="palette-hex-name">${escapeHtml(sw.name)}</span>
                                ${sw.role ? `<span class="palette-hex-role">${escapeHtml(sw.role)}</span>` : ''}
                            </button>
                        </li>
                    `).join('')}
                </ul>
                <div class="rationale-box">
                    <span class="rationale-label">Why This Palette Fits</span>
                    <p class="rationale-text">Five hex tones calibrated to ${escapeHtml(seed.title)} under the <strong>${escapeHtml(lensMeta.label)}</strong> lens. Tap any swatch or hex code to copy.</p>
                </div>
            </div>
        </article>
    `;

    container.innerHTML = mediaCardsHtml + paletteCardHtml;
}

export function renderTrailBar(container, trail, currentSeedId) {
    if (!container) return;
    if (!trail.length) { container.innerHTML = ''; return; }
    container.innerHTML = trail.map((node, idx) => {
        const isCurrent = node.id === currentSeedId && idx === trail.length - 1;
        const med = MEDIUM_META[node.medium] || MEDIUM_META.book;
        return `
            ${idx > 0 ? '<span class="trail-arrow" aria-hidden="true">→</span>' : ''}
            <button type="button" class="trail-node medium-${node.medium} ${isCurrent ? 'is-current' : ''}" data-trail-index="${idx}">
                <span class="trail-med">${escapeHtml(med.icon)}</span>
                <span>${escapeHtml(node.title)}</span>
            </button>
        `;
    }).join('');
}

export function buildCultureMenuMarkdown(boardState, altOffsets, trail) {
    const { seed, lens, quadrants } = boardState;
    const lensMeta = LENS_CONFIG[lens] || LENS_CONFIG.echo;
    const lines = [
        `# Pairing Engine v3 Menu — Seeded by *${seed.title}*`,
        `**Lens:** ${lensMeta.label} (${lensMeta.subtitle}) · **Discovery Spectrum:** ${boardState.discoverySpectrum}/100`,
        '',
        '## Ranked Recommendations'
    ];
    for (const m of ['book', 'film', 'music']) {
        const list = quadrants[m] || [];
        const item = list[(altOffsets[m] || 0) % Math.max(1, list.length)];
        if (!item) continue;
        const med = MEDIUM_META[m];
        lines.push(`- **${seed.medium === m ? med.companionLabel : med.label}:** *${item.title}*${item.creator ? ` — ${item.creator}` : ''} (${item.matchScore}% Rank)`);
        lines.push(`  - *Why:* ${item.rationale}`);
    }
    const palette = normalizePaletteSwatches(boardState.palette, seed.dna, lens);
    if (palette.length) {
        lines.push(`- **5-Color Palette (${lensMeta.label}):** ${palette.map(s => `${s.hex} (${s.name})`).join(' · ')}`);
    }
    if (trail.length > 1) lines.push('', `**Trail:** ${trail.map(t => t.title).join(' → ')}`);
    lines.push('', '---', '*Generated with Pairing Engine v3 — cgibsonlab.com/curation-studio*');
    return lines.join('\n');
}
