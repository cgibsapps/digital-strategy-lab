import { CROP_SPECS } from '../data/mediaPresets.js';
import { escapeHtml, slugifyFilename } from '../utils/helpers.js';

export function renderCropsPreview(container, { renderedCrops, filename }) {
    if (!container) return;
    const baseName = slugifyFilename(filename);

    const cardsHtml = CROP_SPECS.map(spec => {
        const out = renderedCrops[spec.id];
        if (!out) return '';
        const dlName = `${baseName}-${spec.id}.jpg`;
        return `
            <article class="crop-card">
                <div class="crop-head">
                    <div>
                        <h3 class="crop-title">${escapeHtml(spec.label)}</h3>
                        <div class="crop-dims">${spec.width} &times; ${spec.height}px &bull; ${escapeHtml(spec.usage)}</div>
                    </div>
                    <span class="badge ${out.passesBudget ? 'badge-green' : 'badge-amber'}">
                        ${out.sizeKb} KB ${out.passesBudget ? '(&lt;' + spec.targetKb + 'KB ✓)' : '(Trim Quality)'}
                    </span>
                </div>
                <div class="crop-img-frame">
                    <img src="${out.dataUrl}" alt="${escapeHtml(spec.label)} preview">
                </div>
                <div class="crop-foot">
                    <span style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(dlName)}</span>
                    <a class="btn-secondary" style="text-decoration:none;" href="${out.dataUrl}" download="${escapeHtml(dlName)}">Download JPG</a>
                </div>
            </article>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="cropsHeading" class="panel-title">2. Four Web-Ready Crops (Live Canvas Output)</h2>
            <span class="badge badge-green">Ready for Drupal, Mailchimp &amp; Social</span>
        </div>

        <div class="crops-grid">
            ${cardsHtml}
        </div>
    `;
}
