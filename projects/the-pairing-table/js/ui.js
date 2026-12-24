/**
 * UI Renderers for The Pairing Table (v1.2)
 * Renders the Search Dropdown (with thumbnails, entity badges & 4-medium escape hatch),
 * Seed Spotlight, 8-Axis Aesthetic DNA Meter (+ WCAG Table), 4-Quadrant Pairing Salon,
 * Archival Gallery Plaques, Inline 30s Audio Preview, Rabbit-Hole Trail & Culture Menu Exporter.
 */

import { DNA_AXES, MEDIUM_META } from '../data/anchor-graph.js';
import { LENS_CONFIG, describeAxisPole, buildSignalsReadout, normalizePaletteSwatches } from './dnaEngine.js';

export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function renderMediaFrame(work, size = 'card') {
    const med = MEDIUM_META[work.medium] || MEDIUM_META.art;
    const isPlaque = Boolean(work.plaqueOnly || !work.imageUrl);
    const frameClass = `mat-frame mat-${size} mat-medium-${work.medium}`;

    if (isPlaque) {
        const plaqueTag = work.entityKind === 'artist'
            ? `${med.label.toUpperCase()} ARTIST DOSSIER`
            : (work.medium === 'art' ? 'ARCHIVAL GALLERY PLAQUE' : `${med.icon} CATALOG RECORD`);
        const subtitle = work.movement || work.subLabel || med.label;
        const catalogLink = work.museumUrl || work.externalUrl || '';
        return `
            <div class="${frameClass} is-plaque">
                <div class="gallery-plaque">
                    <span class="plaque-eyebrow">${escapeHtml(plaqueTag)}</span>
                    <strong class="plaque-title">${escapeHtml(work.title)}</strong>
                    ${work.creator && !/^(Unknown|Feature Film|TV Series|Style of)/i.test(work.creator) ? `<span class="plaque-creator">${escapeHtml(work.creator)}${work.year ? ` · ${escapeHtml(work.year)}` : ''}</span>` : (work.year ? `<span class="plaque-creator">${escapeHtml(work.year)}</span>` : '')}
                    ${subtitle && subtitle !== work.creator && subtitle !== work.title ? `<span class="plaque-sub">${escapeHtml(subtitle)}</span>` : ''}
                    ${work.plaqueNote ? `<span class="plaque-note">${escapeHtml(work.plaqueNote)}</span>` : ''}
                    ${catalogLink ? `<a class="plaque-link" href="${escapeHtml(catalogLink)}" target="_blank" rel="noopener noreferrer">View Official Catalog ↗</a>` : ''}
                </div>
            </div>
        `;
    }

    const aspectClass = work.medium === 'music' ? 'art-square' : (work.medium === 'art' ? 'art-canvas' : 'art-portrait');
    const fallbackTitle = escapeHtml(work.title);
    const fallbackCreator = escapeHtml(work.creator || '');
    return `
        <div class="${frameClass}">
            <img
                class="mat-artwork ${aspectClass}"
                src="${escapeHtml(work.imageUrl)}"
                alt="${escapeHtml(`${work.title} by ${work.creator || med.label}`)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                onerror="this.closest('.mat-frame').classList.add('is-plaque'); this.outerHTML='<div class=&quot;gallery-plaque&quot;><span class=&quot;plaque-eyebrow&quot;>ARCHIVAL PLAQUE</span><strong class=&quot;plaque-title&quot;>${fallbackTitle}</strong><span class=&quot;plaque-creator&quot;>${fallbackCreator}</span></div>';"
            >
        </div>
    `;
}

export function renderFeaturedChips(container, works, activeSeedId) {
    if (!container) return;
    container.innerHTML = works.map(w => {
        const med = MEDIUM_META[w.medium] || MEDIUM_META.art;
        const active = w.id === activeSeedId ? ' is-active' : '';
        return `
            <button type="button" class="seed-chip medium-${w.medium}${active}" data-seed-id="${escapeHtml(w.id)}">
                <span class="chip-dot" aria-hidden="true"></span>
                <span class="chip-title">${escapeHtml(w.title)}</span>
                <span class="chip-med">${escapeHtml(med.icon)}</span>
            </button>
        `;
    }).join('');
}

function renderCustomSeedFooter(query, mediumFilter = 'all') {
    const clean = query.trim();
    if (clean.length < 2) return '';

    const options = [
        { key: 'book', label: 'Book' },
        { key: 'film', label: 'Film / TV' },
        { key: 'music', label: 'Music Artist / Song' },
        { key: 'art', label: 'Visual Art' }
    ];

    const buttons = (mediumFilter !== 'all'
        ? options.filter(o => o.key === mediumFilter)
        : options
    ).map(o => `
        <button type="button" class="btn-custom-med medium-${o.key}" data-action="custom-seed" data-custom-medium="${o.key}">
            ${escapeHtml(o.label)} →
        </button>
    `).join('');

    return `
        <div class="search-custom-footer">
            <span class="custom-footer-label">Not listed? Pair <strong>“${escapeHtml(clean)}”</strong> directly as:</span>
            <div class="custom-medium-btns">${buttons}</div>
        </div>
    `;
}

export function renderSearchDropdown(container, results, query, isLoading, mediumFilter = 'all') {
    if (!container) return;
    if (isLoading) {
        container.hidden = false;
        container.innerHTML = `
            <div class="search-status">
                <span class="pulse-dot" aria-hidden="true"></span>
                Searching books, films, TV, musical artists, songs &amp; museum archives for “${escapeHtml(query)}”…
            </div>
        `;
        return;
    }

    if (!results.length) {
        if (query.trim().length >= 2) {
            container.hidden = false;
            container.innerHTML = `
                <div class="search-empty">
                    <p>No exact catalog hit for <strong>“${escapeHtml(query)}”</strong>.</p>
                </div>
                ${renderCustomSeedFooter(query, mediumFilter)}
            `;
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
                const med = MEDIUM_META[item.medium] || MEDIUM_META.art;
                const badgeText = item.badgeLabel || med.icon;
                const thumbHtml = item.imageUrl
                    ? `<img class="result-thumb ${item.entityKind === 'artist' ? 'is-round' : ''}" src="${escapeHtml(item.imageUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'">`
                    : `<span class="result-thumb-fallback medium-${item.medium}" aria-hidden="true">${escapeHtml(badgeText.slice(0, 3))}</span>`;
                return `
                    <li role="option" class="search-result-item" data-result-index="${idx}" tabindex="0">
                        ${thumbHtml}
                        <span class="result-badge medium-${item.medium}">${escapeHtml(badgeText)}</span>
                        <div class="result-copy">
                            <span class="result-title">${escapeHtml(item.title)}</span>
                            <span class="result-meta">${escapeHtml(item.creator || '')}${item.year ? ` · ${escapeHtml(item.year)}` : ''}</span>
                        </div>
                        <span class="result-source">${escapeHtml(item.sourceLabel || 'Catalog')}</span>
                    </li>
                `;
            }).join('')}
        </ul>
        ${renderCustomSeedFooter(query, mediumFilter)}
    `;
}

export function renderSeedSpotlight(container, boardState, customDna, isTunerOpen, audioState = null) {
    if (!container || !boardState?.seed) return;
    const { seed, lens, engineLayer } = boardState;
    const med = MEDIUM_META[seed.medium] || MEDIUM_META.art;
    const activeDna = customDna || seed.dna;
    const lensMeta = LENS_CONFIG[lens] || LENS_CONFIG.echo;
    const externalUrl = seed.museumUrl || seed.externalUrl || '';

    const seedKindLabel = seed.entityKind === 'artist'
        ? `${med.label.toUpperCase()} ARTIST`
        : (seed.entityKind === 'tv' ? 'TV SERIES' : med.label.toUpperCase());

    const isPlayingSeed = audioState?.playing && audioState.activeId === seed.id;
    const seedAudioPct = isPlayingSeed ? Math.round((audioState.progress || 0) * 100) : 0;
    const seedAudioHtml = seed.medium === 'music' && seed.previewUrl
        ? `
            <div class="audio-preview-bar seed-audio-bar ${isPlayingSeed ? 'is-playing' : ''}">
                <button type="button" class="btn-audio-play" data-action="toggle-audio" data-track-id="${escapeHtml(seed.id)}" data-preview-url="${escapeHtml(seed.previewUrl)}">
                    ${isPlayingSeed ? '❚❚ Pause Seed 30s Preview' : '▶ Listen to Seed · 30s Preview'}
                </button>
                <div class="audio-progress-rail" aria-hidden="true">
                    <div class="audio-progress-fill" style="width:${seedAudioPct}%"></div>
                </div>
            </div>
        `
        : '';

    const dnaBarsHtml = DNA_AXES.map(ax => {
        const val = activeDna[ax.key] ?? 50;
        const pole = describeAxisPole(ax.key, val);
        return `
            <div class="dna-row" title="${escapeHtml(ax.desc)}">
                <div class="dna-row-head">
                    <span class="dna-axis-name">${escapeHtml(ax.label)}</span>
                    <span class="dna-axis-pole">${escapeHtml(pole)}</span>
                    <span class="dna-axis-val">${val}</span>
                </div>
                <div class="dna-track" role="img" aria-label="${escapeHtml(`${ax.label}: ${val} out of 100 (${pole})`)}">
                    <span class="dna-pole-end">${escapeHtml(ax.low)}</span>
                    <div class="dna-bar-rail">
                        <div class="dna-bar-fill" style="width:${val}%"></div>
                        <span class="dna-bar-pin" style="left:${val}%"></span>
                    </div>
                    <span class="dna-pole-end is-high">${escapeHtml(ax.high)}</span>
                </div>
            </div>
        `;
    }).join('');

    const tunerHtml = DNA_AXES.map(ax => {
        const val = activeDna[ax.key] ?? 50;
        return `
            <label class="tuner-slider-row">
                <div class="tuner-slider-top">
                    <span>${escapeHtml(ax.label)}</span>
                    <span class="tuner-readout" data-tuner-val="${ax.key}">${val} · ${escapeHtml(describeAxisPole(ax.key, val))}</span>
                </div>
                <div class="tuner-input-wrap">
                    <span class="tuner-end">${escapeHtml(ax.low)}</span>
                    <input type="range" min="5" max="95" value="${val}" data-dna-slider="${ax.key}" aria-label="Tune ${escapeHtml(ax.label)}">
                    <span class="tuner-end is-right">${escapeHtml(ax.high)}</span>
                </div>
            </label>
        `;
    }).join('');

    container.innerHTML = `
        <div class="seed-spotlight-grid">
            <div class="seed-visual-col">
                ${renderMediaFrame(seed, 'seed')}
            </div>
            <div class="seed-meta-col">
                <div class="seed-badges-row">
                    <span class="medium-pill medium-${seed.medium}">ACTIVE SEED · ${escapeHtml(seedKindLabel)}</span>
                    <span class="layer-pill" title="${escapeHtml(boardState.aiStatus ? `Engine diagnostic: ${boardState.aiStatus}` : 'Which architecture layer generated this pairing board')}">${escapeHtml(engineLayer)}</span>
                    
                    ${customDna ? '<span class="tuned-pill">CUSTOM ROOM DNA</span>' : ''}
                </div>
                <h2 class="seed-title">${escapeHtml(seed.title)}</h2>
                <p class="seed-byline">
                    <strong>${escapeHtml(seed.creator || 'Unknown Creator')}</strong>
                    ${seed.year ? `<span>· ${escapeHtml(seed.year)}</span>` : ''}
                    ${seed.subLabel ? `<span>· ${escapeHtml(seed.subLabel)}</span>` : ''}
                </p>
                ${buildSignalsReadout(seed) ? `
                    <div class="signals-read-strip" title="Real numeric, optical, acoustic &amp; structural data pulled from public APIs to anchor the 8 Aesthetic DNA axes">
                        <span class="signals-read-label">Signals Read</span>
                        <span class="signals-read-vals">${escapeHtml(buildSignalsReadout(seed))}</span>
                    </div>
                ` : ''}
                ${seed.essence ? `<p class="seed-essence">${escapeHtml(seed.essence)}</p>` : ''}
                ${seedAudioHtml}
                <div class="seed-lens-callout">
                    <span class="lens-callout-label">${escapeHtml(lensMeta.label)} Lens (${escapeHtml(lensMeta.subtitle)}):</span>
                    <span>${escapeHtml(lensMeta.plainDesc)}</span>
                </div>
                <div class="seed-actions-row">
                    <button type="button" class="btn-editorial btn-subtle" data-action="toggle-tuner" aria-expanded="${isTunerOpen ? 'true' : 'false'}">
                        ${isTunerOpen ? 'Hide Room Equalizer ▲' : 'Tune the Room (8 DNA Sliders) ▾'}
                    </button>
                    ${customDna ? '<button type="button" class="btn-editorial btn-ghost" data-action="reset-dna">Reset to Seed DNA</button>' : ''}
                    ${externalUrl ? `<a class="btn-editorial btn-ghost" href="${escapeHtml(externalUrl)}" target="_blank" rel="noopener noreferrer">Reference Record ↗</a>` : ''}
                </div>
            </div>
            <div class="seed-dna-col">
                <div class="dna-panel-header">
                    <h3>Aesthetic DNA Profile</h3>
                    <span class="dna-panel-sub">8 Cross-Media Axes (0–100)</span>
                </div>
                <div class="dna-bars-grid">
                    ${dnaBarsHtml}
                </div>
                <details class="sr-table-details">
                    <summary>Accessible DNA Data Table</summary>
                    <table class="dna-a11y-table">
                        <thead><tr><th>Axis</th><th>Score</th><th>Reading</th><th>Spectrum</th></tr></thead>
                        <tbody>
                            ${DNA_AXES.map(ax => `
                                <tr>
                                    <td>${escapeHtml(ax.label)}</td>
                                    <td>${activeDna[ax.key] ?? 50}/100</td>
                                    <td>${escapeHtml(describeAxisPole(ax.key, activeDna[ax.key] ?? 50))}</td>
                                    <td>${escapeHtml(ax.low)} ↔ ${escapeHtml(ax.high)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </details>
            </div>
        </div>
        <div class="tuner-drawer" id="roomTunerDrawer" ${isTunerOpen ? '' : 'hidden'}>
            <div class="tuner-drawer-head">
                <div>
                    <h4>Tune the Room — Steer All Four Art Forms Live</h4>
                    <p>Nudge any axis below to shift the room’s mood, lighting, pacing, or scale without changing your starting work.</p>
                </div>
                <button type="button" class="btn-editorial btn-ghost" data-action="reset-dna">Reset to Original Seed</button>
            </div>
            <div class="tuner-sliders-grid">
                ${tunerHtml}
            </div>
        </div>
    `;
}

export function renderQuadrantBoard(container, boardState, altOffsets, audioState, isLoading, animateReveal = false) {
    if (!container) return;

    if (isLoading) {
        container.innerHTML = ['book', 'film', 'music', 'palette'].map(m => {
            const label = m === 'palette' ? '5-Color Palette' : (MEDIUM_META[m]?.label || m);
            return `
                <article class="pairing-card is-loading medium-${m}">
                    <div class="card-top-bar">
                        <span class="medium-tag">${escapeHtml(label)}</span>
                        <span class="skeleton-pill">Curating…</span>
                    </div>
                    <div class="mat-frame mat-card skeleton-shimmer"></div>
                    <div class="card-body">
                        <div class="skeleton-line w-75"></div>
                        <div class="skeleton-line w-50"></div>
                        <div class="skeleton-line w-100"></div>
                    </div>
                </article>
            `;
        }).join('');
        return;
    }

    if (!boardState?.quadrants) return;
    const { seed, lens, quadrants } = boardState;

    const palette = normalizePaletteSwatches(boardState.palette, seed.dna, lens);
    const lensMeta = LENS_CONFIG[lens] || LENS_CONFIG.echo;
    const paletteCardHtml = `
        <article class="pairing-card medium-palette${animateReveal ? ' just-loaded' : ''}" data-card-medium="palette">
            <div class="card-top-bar">
                <div class="card-top-left">
                    <span class="medium-tag">5-Color Palette</span>
                    <span class="lineage-tag">${escapeHtml(lensMeta.label)} Vibe</span>
                </div>
                <span class="match-badge" title="Hex color mood board">5 Hex Swatches</span>
            </div>
            <div class="palette-swatch-strip" role="group" aria-label="5 hex color swatches matching ${escapeHtml(seed.title)}">
                ${palette.map(sw => `<button type="button" class="palette-chip" data-copy-hex="${escapeHtml(sw.hex)}" style="background:${escapeHtml(sw.hex)}" title="Click to copy ${escapeHtml(sw.hex)} — ${escapeHtml(sw.name)}"><span class="palette-chip-hex">${escapeHtml(sw.hex)}</span></button>`).join('')}
            </div>
            <div class="card-body">
                <div class="card-heading-block">
                    <h3 class="card-title">Color Mood Board</h3>
                    <p class="card-creator">${escapeHtml(seed.title)} <span class="card-year">&middot; ${escapeHtml(lensMeta.subtitle)}</span></p>
                </div>
                <ul class="palette-hex-list">
                    ${palette.map(sw => `<li class="palette-hex-row"><button type="button" class="palette-row-btn" data-copy-hex="${escapeHtml(sw.hex)}"><span class="palette-mini-dot" style="background:${escapeHtml(sw.hex)}"></span><code class="palette-hex-code">${escapeHtml(sw.hex)}</code><span class="palette-hex-name">${escapeHtml(sw.name)}</span>${sw.role ? `<span class="palette-hex-role">${escapeHtml(sw.role)}</span>` : ''}</button></li>`).join('')}
                </ul>
                <div class="rationale-box">
                    <span class="rationale-label">Why This Palette Fits</span>
                    <p class="rationale-text">Five hex tones calibrated to ${escapeHtml(seed.title)} under the <strong>${escapeHtml(lensMeta.label)}</strong> lens. Tap any swatch or hex code to copy.</p>
                </div>
            </div>
        </article>
    `;

    const order = ['book', 'film', 'music'];
    container.innerHTML = order.map(mediumKey => {
        const list = quadrants[mediumKey] || [];
        const med = MEDIUM_META[mediumKey];
        const isCompanion = seed.medium === mediumKey;
        const idx = list.length ? (altOffsets[mediumKey] || 0) % list.length : 0;
        const item = list[idx];

        if (!item) {
            return `
                <article class="pairing-card medium-${mediumKey}">
                    <div class="card-top-bar">
                        <span class="medium-tag">${escapeHtml(isCompanion ? med.companionLabel : med.label)}</span>
                    </div>
                    <div class="card-empty">No pairing available for this slot yet.</div>
                </article>
            `;
        }

        const isPlayingThis = audioState?.playing && audioState.activeId === item.id;
        const audioPct = isPlayingThis ? Math.round((audioState.progress || 0) * 100) : 0;
        const lineageBadge = lens === 'lineage' && item.lineageRel
            ? `<span class="lineage-tag">${item.lineageRel === 'root' || item.lineageRel === 'ancestor' ? '← Creative Root' : 'Creative Ripple →'}</span>`
            : '';

        const audioBarHtml = item.medium === 'music' && item.previewUrl
            ? `
                <div class="audio-preview-bar ${isPlayingThis ? 'is-playing' : ''}">
                    <button type="button" class="btn-audio-play" data-action="toggle-audio" data-track-id="${escapeHtml(item.id)}" data-preview-url="${escapeHtml(item.previewUrl)}" aria-label="${isPlayingThis ? 'Pause' : 'Play'} 30-second audio preview of ${escapeHtml(item.title)}">
                        ${isPlayingThis ? '❚❚ Pause 30s Preview' : '▶ Listen · 30s Preview'}
                    </button>
                    <div class="audio-progress-rail" aria-hidden="true">
                        <div class="audio-progress-fill" style="width:${audioPct}%"></div>
                    </div>
                </div>
            `
            : (item.medium === 'music' ? `<div class="audio-preview-muted">Checking Deezer &amp; iTunes for 30s audio preview…</div>` : '');

        const bridgesHtml = (item.bridges || []).map(b => `
            <span class="bridge-pill ${b.kind === 'flip' ? 'is-flip' : ''}">${escapeHtml(b.label)}</span>
        `).join('');

        return `
            <article class="pairing-card medium-${mediumKey}${animateReveal ? ' just-loaded' : ''}" data-card-medium="${mediumKey}">
                <div class="card-top-bar">
                    <div class="card-top-left">
                        <span class="medium-tag">${escapeHtml(isCompanion ? med.companionLabel : med.label)}</span>
                        ${lineageBadge}
                    </div>
                    <span class="match-badge" title="8-axis Aesthetic DNA fit score">${escapeHtml(item.matchScore ?? 88)}% Match</span>
                </div>

                ${renderMediaFrame(item, 'card')}

                <div class="card-body">
                    <div class="card-heading-block">
                        <h3 class="card-title">${escapeHtml(item.title)}</h3>
                        ${(item.creator && !/^(Unknown|Unknown Author|Feature Film|TV Series)/i.test(item.creator))
                            ? `<p class="card-creator">${escapeHtml(item.creator)}${item.year ? ` <span class="card-year">· ${escapeHtml(item.year)}</span>` : ''}</p>`
                            : (item.year ? `<p class="card-creator"><span class="card-year">${escapeHtml(item.year)}</span></p>` : '')}
                        ${item.subLabel ? `<p class="card-sublabel">${escapeHtml(item.subLabel)}</p>` : ''}
                    </div>

                    ${audioBarHtml}

                    <div class="rationale-box">
                        <span class="rationale-label">Why They Belong Together</span>
                        <p class="rationale-text">${escapeHtml(item.rationale || item.essence || '')}</p>
                    </div>

                    <div class="bridges-row">
                        ${bridgesHtml}
                    </div>

                    <div class="card-footer-actions">
                        <button type="button" class="btn-pivot" data-action="pivot-seed" data-medium="${mediumKey}" data-alt-index="${idx}">
                            Make This the Seed →
                        </button>
                        ${list.length > 1 ? `
                            <button type="button" class="btn-swap" data-action="swap-alt" data-medium="${mediumKey}" title="Cycle through ${list.length} ranked ${med.label.toLowerCase()} pairings">
                                Swap ↻ <span class="swap-count">${idx + 1}/${list.length}</span>
                            </button>
                        ` : ''}
                    </div>
                </div>
            </article>
        `;
    }).join('') + paletteCardHtml;
}

export function renderTrailBar(container, trail, currentSeedId) {
    if (!container) return;
    if (!trail.length) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = trail.map((node, idx) => {
        const isCurrent = node.id === currentSeedId && idx === trail.length - 1;
        const med = MEDIUM_META[node.medium] || MEDIUM_META.art;
        return `
            ${idx > 0 ? '<span class="trail-arrow" aria-hidden="true">→</span>' : ''}
            <button type="button" class="trail-node medium-${node.medium} ${isCurrent ? 'is-current' : ''}" data-trail-index="${idx}">
                <span class="trail-med">${escapeHtml(med.icon)}</span>
                <span class="trail-title">${escapeHtml(node.title)}</span>
            </button>
        `;
    }).join('');
}

export function renderSavedMenus(container, menus) {
    if (!container) return;
    if (!menus.length) {
        container.innerHTML = `<p class="saved-empty">No saved Weekend Culture Menus yet. Click <strong>Save Menu</strong> above to bookmark any four-medium board in your browser.</p>`;
        return;
    }

    container.innerHTML = menus.map(m => `
        <div class="saved-menu-item">
            <div class="saved-menu-meta">
                <strong>${escapeHtml(m.seedTitle)}</strong>
                <span>${escapeHtml(m.lensLabel)} Lens · ${escapeHtml(m.savedAtLabel)}</span>
                <span class="saved-menu-lineup">${escapeHtml(m.summaryLine)}</span>
            </div>
            <div class="saved-menu-actions">
                <button type="button" class="btn-editorial btn-subtle btn-xs" data-action="load-menu" data-menu-id="${escapeHtml(m.id)}">Load</button>
                <button type="button" class="btn-editorial btn-ghost btn-xs" data-action="delete-menu" data-menu-id="${escapeHtml(m.id)}" aria-label="Delete saved menu">✕</button>
            </div>
        </div>
    `).join('');
}

export function buildCultureMenuMarkdown(boardState, altOffsets, trail) {
    const { seed, lens, quadrants } = boardState;
    const lensMeta = LENS_CONFIG[lens] || LENS_CONFIG.echo;
    const lines = [
        `# Weekend Culture Menu — Seeded by *${seed.title}*`,
        `**Starting Work:** ${seed.title} — ${seed.creator || 'Unknown'}${seed.year ? ` (${seed.year})` : ''}`,
        `**Pairing Lens:** ${lensMeta.label} (${lensMeta.subtitle})`,
        `**Engine Layer:** ${boardState.engineLayer}`,
        '',
        '## The Four-Medium Salon'
    ];

    for (const m of ['book', 'film', 'music']) {
        const list = quadrants[m] || [];
        const item = list[(altOffsets[m] || 0) % Math.max(1, list.length)];
        if (!item) continue;
        const med = MEDIUM_META[m];
        const heading = seed.medium === m ? med.companionLabel : med.label;
        lines.push(`- **${heading}:** *${item.title}* — ${item.creator || 'Unknown'}${item.year ? ` (${item.year})` : ''} (${item.matchScore}% Match)`);
        lines.push(`  - *Why it belongs:* ${item.rationale}`);
    }

    const palette = normalizePaletteSwatches(boardState.palette, seed.dna, lens);
    if (palette.length) {
        lines.push(`- **5-Color Palette (${lensMeta.label}):** ${palette.map(s => `${s.hex} (${s.name})`).join(' · ')}`);
    }

    if (trail.length > 1) {
        lines.push('', `**Rabbit-Hole Trail:** ${trail.map(t => t.title).join(' → ')}`);
    }

    lines.push('', '---', '*Curated with The Pairing Table — cgibsonlab.com/projects/the-pairing-table/*');
    return lines.join('\n');
}
