/**
 * Stampbook — Interactive Editorial World Atlas SVG
 * Styled in warm cartographic paper-and-ink tones matching cgibsonlab.com.
 * Clicking any continent filters lists & recommendations to that region.
 */

function fillForProgress(stat, isSelected) {
    if (isSelected) return '#92400e';
    if (!stat.visitedContinent) return '#e7dfd3';
    if (stat.pct >= 50) return '#b45309';
    if (stat.pct >= 18) return '#d97706';
    return '#e5a454';
}

export function renderWorldAtlasSvg(regionStats, activeRegion = 'ALL') {
    const byRegion = new Map(regionStats.map(s => [s.region, s]));

    const shapes = [
        {
            region: 'North America',
            labelX: 165, labelY: 122,
            path: 'M 55 58 L 118 38 L 210 35 L 270 55 L 252 94 L 222 128 L 200 162 L 166 196 L 146 192 L 132 162 L 106 146 L 86 112 L 54 90 Z'
        },
        {
            region: 'South America',
            labelX: 242, labelY: 274,
            path: 'M 196 208 L 238 202 L 284 226 L 302 268 L 274 326 L 246 378 L 224 388 L 212 346 L 204 290 L 188 242 Z'
        },
        {
            region: 'Europe',
            labelX: 468, labelY: 96,
            path: 'M 402 68 L 456 46 L 522 44 L 552 68 L 540 112 L 502 128 L 458 130 L 418 124 L 396 102 Z'
        },
        {
            region: 'Africa',
            labelX: 472, labelY: 234,
            path: 'M 404 150 L 474 146 L 538 164 L 560 206 L 542 268 L 508 336 L 474 344 L 448 294 L 434 244 L 396 212 L 390 176 Z'
        },
        {
            region: 'Asia',
            labelX: 668, labelY: 136,
            path: 'M 556 54 L 664 42 L 774 62 L 806 104 L 772 152 L 732 194 L 676 212 L 622 204 L 574 176 L 548 134 Z'
        },
        {
            region: 'Oceania',
            labelX: 758, labelY: 298,
            path: 'M 690 256 L 762 246 L 818 272 L 826 320 L 778 344 L 716 336 L 686 302 Z M 842 328 L 866 322 L 874 348 L 848 354 Z'
        },
        {
            region: 'Antarctica',
            labelX: 460, labelY: 424,
            path: 'M 178 416 Q 460 396 748 416 L 728 442 Q 460 434 196 442 Z'
        }
    ];

    const continentGroups = shapes.map(s => {
        const stat = byRegion.get(s.region) || { visitedContinent: false, visitedCountries: 0, totalCountries: 0, pct: 0 };
        const isSelected = activeRegion === s.region;
        const fill = fillForProgress(stat, isSelected);
        const subText = s.region === 'Antarctica'
            ? (stat.visitedContinent ? 'Visited ✓' : '0/1')
            : `${stat.visitedCountries}/${stat.totalCountries}`;
        const textFill = (isSelected || stat.pct >= 18) ? '#fffefb' : '#292524';
        const pillBg = isSelected ? '#171614' : (stat.visitedContinent ? 'rgba(23,22,20,0.78)' : 'rgba(255,254,251,0.88)');
        const pillText = isSelected || stat.visitedContinent ? '#faf8f5' : '#44403c';

        return `
            <g class="atlas-continent ${isSelected ? 'is-selected' : ''} ${stat.visitedContinent ? 'is-visited' : ''}"
               data-atlas-region="${s.region}"
               role="button"
               tabindex="0"
               aria-label="${s.region}: ${subText} visited. Click to filter.">
                <path d="${s.path}" fill="${fill}" stroke="${isSelected ? '#171614' : '#c8bfb2'}" stroke-width="${isSelected ? 2.4 : 1.3}" stroke-linejoin="round" />
                <text x="${s.labelX}" y="${s.labelY - 4}" text-anchor="middle" class="atlas-name" fill="${textFill}">${s.region}</text>
                <rect x="${s.labelX - 30}" y="${s.labelY + 4}" width="60" height="19" rx="9.5" fill="${pillBg}" />
                <text x="${s.labelX}" y="${s.labelY + 17}" text-anchor="middle" class="atlas-count" fill="${pillText}">${subText}</text>
            </g>
        `;
    }).join('');

    return `
        <div class="atlas-svg-shell">
            <svg viewBox="0 0 920 456" class="world-atlas-svg" role="img" aria-label="Interactive world continent progress map">
                <defs>
                    <pattern id="atlasGrid" width="46" height="46" patternUnits="userSpaceOnUse">
                        <path d="M 46 0 L 0 0 0 46" fill="none" stroke="#ece6dc" stroke-width="0.8"/>
                    </pattern>
                </defs>
                <rect x="0" y="0" width="920" height="456" rx="14" fill="#f7f3ec" />
                <rect x="0" y="0" width="920" height="456" rx="14" fill="url(#atlasGrid)" />
                <line x1="20" y1="226" x2="900" y2="226" stroke="#dfd7ca" stroke-width="1" stroke-dasharray="5 5" />
                <text x="34" y="218" class="atlas-equator-label">EQUATOR</text>
                ${continentGroups}
            </svg>
        </div>
    `;
}
