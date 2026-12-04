import { PRESETS } from '../data/presets.js';
import { formatDateDaysAgo } from '../utils/helpers.js';

const WILDLIFE_MIX_TAXA = 'Aves,Mammalia,Reptilia,Amphibia,Insecta';

async function fetchJsonWithTimeout(url, timeoutMs = 6500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            signal: controller.signal,
            headers: { Accept: 'application/json' }
        });
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }
        return await res.json();
    } finally {
        clearTimeout(timer);
    }
}

export async function resolveZipCode(zip) {
    const cleanZip = String(zip).trim();
    if (!/^\d{5}$/.test(cleanZip)) {
        throw new Error('Please enter a valid 5-digit U.S. ZIP code.');
    }

    if (PRESETS[cleanZip]) {
        return { ...PRESETS[cleanZip], isPreset: true };
    }

    const data = await fetchJsonWithTimeout(`https://api.zippopotam.us/us/${cleanZip}`, 5500);
    const place = data?.places?.[0];
    if (!place) {
        throw new Error(`No U.S. location found for ZIP code ${cleanZip}.`);
    }

    return {
        zip: cleanZip,
        city: place['place name'],
        state: place['state abbreviation'],
        stateName: place.state,
        lat: Number(place.latitude),
        lng: Number(place.longitude),
        regionLabel: `${place['place name']}, ${place['state abbreviation']}`,
        isPreset: false
    };
}

function selectTopThreeDiverse(results, taxonFilter) {
    const valid = results
        .filter(item => item?.taxon?.preferred_common_name)
        .map(item => ({
            taxonId: item.taxon.id,
            commonName: item.taxon.preferred_common_name,
            scientificName: item.taxon.name,
            iconicTaxon: item.taxon.iconic_taxon_name || 'default',
            observationsCount: item.count || 0,
            photoUrl: item.taxon.default_photo?.medium_url || '',
            photoAttribution: item.taxon.default_photo?.attribution || 'iNaturalist community observation',
            wikipediaUrl: item.taxon.wikipedia_url || `https://www.inaturalist.org/taxa/${item.taxon.id}`
        }));

    if (taxonFilter !== 'all') {
        return valid.slice(0, 3);
    }

    // Prioritize taxonomic variety across birds, mammals, insects, reptiles, etc.
    const picked = [];
    const seenGroups = new Set();

    for (const sp of valid) {
        if (picked.length >= 3) break;
        if (!seenGroups.has(sp.iconicTaxon)) {
            picked.push(sp);
            seenGroups.add(sp.iconicTaxon);
        }
    }

    for (const sp of valid) {
        if (picked.length >= 3) break;
        if (!picked.some(p => p.taxonId === sp.taxonId)) {
            picked.push(sp);
        }
    }

    return picked;
}

async function queryINaturalist(lat, lng, taxonFilter, radiusKm, daysBack) {
    const taxaParam = taxonFilter === 'all' ? WILDLIFE_MIX_TAXA : taxonFilter;
    const params = new URLSearchParams({
        lat: String(lat),
        lng: String(lng),
        radius: String(radiusKm),
        quality_grade: 'research',
        photos: 'true',
        iconic_taxa: taxaParam,
        d1: formatDateDaysAgo(daysBack),
        per_page: '20'
    });

    const url = `https://api.inaturalist.org/v1/observations/species_counts?${params.toString()}`;
    const data = await fetchJsonWithTimeout(url, 6500);
    return selectTopThreeDiverse(data?.results || [], taxonFilter);
}

export async function fetchLocalWildlife(zip, taxonFilter = 'all') {
    const location = await resolveZipCode(zip);

    try {
        // Attempt recent 90-day sightings within 25 km
        let species = await queryINaturalist(location.lat, location.lng, taxonFilter, 25, 90);
        let searchMeta = 'Last 90 days • 25 km radius';

        // If winter or rural area has sparse recent data, widen gracefully
        if (species.length < 3) {
            species = await queryINaturalist(location.lat, location.lng, taxonFilter, 60, 365);
            searchMeta = 'Last 12 months • 60 km radius';
        }

        if (species.length > 0) {
            return {
                location,
                species,
                sourceMode: 'live',
                searchMeta
            };
        }
        throw new Error('No observations returned');
    } catch (err) {
        // Use instant local fallback cache for preset locations if live API fails
        if (location.isPreset && PRESETS[location.zip]?.fallbackSpecies) {
            const cached = PRESETS[location.zip].fallbackSpecies;
            const filtered = taxonFilter === 'all'
                ? cached
                : cached.filter(sp => sp.iconicTaxon === taxonFilter);

            return {
                location,
                species: filtered.length > 0 ? filtered : cached,
                sourceMode: 'fallback',
                searchMeta: 'Instant offline fallback snapshot'
            };
        }

        throw new Error(
            `Live wildlife observations are temporarily unavailable for ZIP ${location.zip}. Try again in a moment or select one of the regional presets above.`
        );
    }
}