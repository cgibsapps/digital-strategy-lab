import { PRESETS, STATE_TO_ECOREGION, ECOREGIONS } from '../data/regions.js';

const photoCache = new Map();

async function fetchJsonWithTimeout(url, timeoutMs = 5000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            signal: controller.signal,
            headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } finally {
        clearTimeout(timer);
    }
}

export async function resolveLocationByZip(rawZip) {
    const cleanZip = String(rawZip).trim();
    if (!/^\d{5}$/.test(cleanZip)) {
        throw new Error('Please enter a valid 5-digit U.S. ZIP code (for example, 20001 or 27954).');
    }

    if (PRESETS[cleanZip]) {
        const preset = PRESETS[cleanZip];
        return {
            ...preset,
            source: 'preset',
            ecoregion: ECOREGIONS[preset.ecoregionId]
        };
    }

    let data;
    try {
        data = await fetchJsonWithTimeout(`https://api.zippopotam.us/us/${cleanZip}`, 5500);
    } catch {
        throw new Error(`Could not look up ZIP code ${cleanZip} right now. Check the digits or try one of the four featured regional presets above.`);
    }

    const place = data?.places?.[0];
    if (!place) {
        throw new Error(`No U.S. location matched ZIP code ${cleanZip}.`);
    }

    const stateAbbr = place['state abbreviation'];
    const ecoregionId = STATE_TO_ECOREGION[stateAbbr] || 'mid-atlantic';

    return {
        zip: cleanZip,
        city: place['place name'],
        state: stateAbbr,
        ecoregionId,
        source: 'live',
        ecoregion: ECOREGIONS[ecoregionId]
    };
}

export async function fetchTaxonPhoto(scientificName) {
    if (!scientificName) return null;
    if (photoCache.has(scientificName)) {
        return photoCache.get(scientificName);
    }

    try {
        const params = new URLSearchParams({
            q: scientificName,
            rank: 'species',
            per_page: '1'
        });
        const data = await fetchJsonWithTimeout(`https://api.inaturalist.org/v1/taxa?${params.toString()}`, 4500);
        const taxon = data?.results?.[0];
        const photoUrl = taxon?.default_photo?.medium_url || '';
        const attribution = taxon?.default_photo?.attribution || 'iNaturalist Creative Commons';
        const result = photoUrl ? { photoUrl, attribution } : null;
        photoCache.set(scientificName, result);
        return result;
    } catch {
        photoCache.set(scientificName, null);
        return null;
    }
}

export function hydratePlantPhotos(rootEl) {
    if (!rootEl) return;
    const frames = rootEl.querySelectorAll('[data-sci-photo]');

    frames.forEach(async frame => {
        const sciName = frame.dataset.sciPhoto;
        const commonName = frame.dataset.commonName || sciName;
        if (!sciName) return;

        const photo = await fetchTaxonPhoto(sciName);
        if (!photo || !frame.isConnected) return;

        const img = document.createElement('img');
        img.src = photo.photoUrl;
        img.alt = `Botanical photograph of ${commonName} (${sciName})`;
        img.loading = 'lazy';

        img.addEventListener('error', () => {
            img.remove();
        });

        const placeholder = frame.querySelector('.photo-placeholder');
        if (placeholder) {
            placeholder.replaceWith(img);
        }

        const card = frame.closest('.plant-compare-card, .native-card');
        const creditEl = card?.querySelector('[data-photo-credit]');
        if (creditEl) {
            creditEl.textContent = `Photo: ${photo.attribution}`;
        }
    });
}