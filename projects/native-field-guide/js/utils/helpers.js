export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export async function copyToClipboard(text) {
    if (!text) return false;
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}

export function getBotanicalSvg(kind = 'native') {
    if (kind === 'invasive') {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/></svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
}

export function buildExportPlanText({ location, ecoregion, spaceMeta, selectedPlants, lookalikes, strategistMode, funnelData, spaceBlueprint }) {
    const lines = [
        `MY LOCAL NATIVE HABITAT SWAP PLAN`,
        `Location: ${location.city}, ${location.state} (${location.zip})`,
        `Ecoregion: ${ecoregion.name}`,
        `Growing Space: ${spaceMeta.label}`,
        `==================================================`,
        ``,
        `MY ${selectedPlants.length} NATIVE REPLACEMENTS:`
    ];

    selectedPlants.forEach((plant, idx) => {
        lines.push(
            `${idx + 1}. ${plant.commonName} (${plant.scientificName})`,
            `   - Sun / Water: ${plant.sun} | ${plant.water}`,
            `   - Wildlife Value: ${plant.wildlife}`,
            `   - ${spaceMeta.label} Tip: ${plant.spaceTips[spaceMeta.id] || plant.spaceTips.yard}`,
            ``
        );
    });

    lines.push(`INVASIVE LOOKALIKES TO WATCH OUT FOR IN ${ecoregion.name.toUpperCase()}:`);
    lookalikes.forEach(pair => {
        lines.push(`- Avoid ${pair.invasive.commonName} (${pair.invasive.scientificName}) -> Look for native ${pair.native.commonName} (${pair.native.scientificName})`);
        lines.push(`  Quick ID: ${pair.spotDifference}`);
    });

    if (strategistMode && funnelData && spaceBlueprint) {
        lines.push(
            ``,
            `==================================================`,
            `STRATEGIST MODE — FULL-FUNNEL ATTRIBUTION NOTES`,
            `Context: ${funnelData.contextSummary}`,
            `- Target SEO / AEO Query: ${spaceBlueprint.seoQuery}`,
            `- GA4 Plan Event: ${spaceBlueprint.gaEvent}`,
            `- CRM Segment Tag: ${spaceBlueprint.crmSegment}`,
            `- Next-Step Supporter Bridge: ${spaceBlueprint.conversionBridge}`,
            ``,
            `4-Stage Funnel Summary:`,
            ...funnelData.stages.map(s => `* ${s.step} (${s.title}): ${s.detail} [KPI: ${s.kpi}]`)
        );
    }

    return lines.join('\n');
}