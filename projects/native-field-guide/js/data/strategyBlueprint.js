export function buildMacroFunnel({ location, ecoregion, spaceMeta, selectedCount }) {
    const place = `${location.city}, ${location.state}`;
    const spaceLabel = spaceMeta.label;

    const leadMagnetMap = {
        balcony: `Free ${location.state} Container & Balcony Pollinator Guide (ZIP ${location.zip})`,
        yard: `${location.state} Backyard Wildlife Habitat Checklist & Seasonal Care Calendar`,
        park: `${location.state} Community Park Restoration & Affiliate Volunteer Toolkit`
    };

    const conversionMap = {
        balcony: 'Low-barrier digital supporter welcome series → Native seed-packet gift & entry-level membership',
        yard: '3-part Garden for Wildlife email sequence → Certified Wildlife Habitat registration & recurring donor ask',
        park: `State affiliate routing (${location.state}) → Weekend invasive-pull RSVP & grassroots advocacy membership`
    };

    return {
        contextSummary: `${place} (${location.zip}) • ${ecoregion.name} • ${spaceLabel} (${selectedCount}/3 picked)`,
        stages: [
            {
                step: 'Stage 1 • Discovery',
                title: 'Organic SEO & AEO Search',
                detail: `Captures high-intent local search and AI-overview queries (e.g., "invasive lookalikes in ${place}" and "best native plants for ${spaceLabel.toLowerCase()} in ${location.state}") using structured common + scientific names.`,
                kpi: 'Non-branded organic entrances & AI answer-engine citations'
            },
            {
                step: 'Stage 2 • Engagement',
                title: 'ZIP-Personalized Interactive Tool',
                detail: `Moves visitors from passive reading to hands-on selection via lookalike swiping and the 3-plant ${spaceLabel.toLowerCase()} builder, emitting rich first-party intent signals without login friction.`,
                kpi: 'GA4 events: zip_lookup, lookalike_swipe, space_select & plan_complete (3/3)'
            },
            {
                step: 'Stage 3 • Capture',
                title: 'Segmented Email Welcome Series',
                detail: `Offers a hyper-relevant opt-in alongside the copied checklist ("${leadMagnetMap[spaceMeta.id]}"), auto-tagging CRM records by ZIP (${location.zip}), ecoregion, and growing space.`,
                kpi: 'Tool-to-email capture rate & welcome-series click-through rate'
            },
            {
                step: 'Stage 4 • Conversion',
                title: 'Habitat Action & Membership ROI',
                detail: `Routes ${location.state} supporters down their highest-fit path: ${conversionMap[spaceMeta.id]}. Connects organic content directly to digital fundraising and offline mail-in membership.`,
                kpi: 'Habitat certifications, affiliate volunteer RSVPs & donor conversion rate'
            }
        ]
    };
}

export function buildLookalikeStrategy(pair, location) {
    const stateSlug = String(location.state || 'us').toLowerCase();
    return {
        seoQuery: `"${pair.invasive.commonName} vs ${pair.native.commonName} identification ${location.state}"`,
        gaEvent: `field_guide_lookalike_view { zip: "${location.zip}", pair: "${pair.id}" }`,
        editorialHook: `Turns a high-search identification question into immediate trust by showing readers how to protect ${location.city} habitats in 10 seconds.`,
        crmSignal: `interest_invasive_id_${stateSlug}`
    };
}

export function buildSpaceStrategy({ location, ecoregion, spaceMeta, selectedPlants }) {
    const stateSlug = String(location.state || 'us').toLowerCase();
    const pickedNames = selectedPlants.length > 0
        ? selectedPlants.map(p => p.commonName).join(', ')
        : 'none yet';

    const bridgeBySpace = {
        balcony: `Trigger renter-friendly "Small-Space Pollinator" welcome email + low-cost seed/membership offer for ${location.city} urban supporters.`,
        yard: `Invite homeowner to certify their yard as a Wildlife Habitat after completing their 3-plant ${ecoregion.name} checklist.`,
        park: `Connect community organizer to ${location.state} state affiliate invasive-removal workdays and local municipal park grants.`
    };

    return {
        seoQuery: `"best native plants for ${spaceMeta.shortLabel.toLowerCase()} in ${location.city} ${location.state}"`,
        gaEvent: `habitat_plan_update { zip: "${location.zip}", space: "${spaceMeta.id}", count: ${selectedPlants.length} }`,
        crmSegment: `habitat_${spaceMeta.id}_${stateSlug}_${location.zip}`,
        pickedSummary: pickedNames,
        conversionBridge: bridgeBySpace[spaceMeta.id]
    };
}