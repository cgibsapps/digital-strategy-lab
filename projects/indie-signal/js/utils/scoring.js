import { MAJOR_IMPRINTS, MAJOR_DISTRIBUTORS, NON_LABEL_STRINGS } from '../data/majorLabels.js';

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesTerm(haystack, term) {
    const pattern = new RegExp(`\\b${escapeRegex(term)}\\b`, 'i');
    return pattern.test(haystack);
}

/**
 * Classifies an artist into 1 of 4 transparent backing tiers based on their
 * 3-5 most recent official MusicBrainz releases + iTunes copyright strings.
 */
export function classifyArtistBacking(recentReleases = [], itunesCopyrights = []) {
    const releaseReceipts = recentReleases.map(rel => ({
        title: rel.title,
        date: rel.date || 'Date unlisted',
        labelText: rel.labels?.length ? rel.labels.join(', ') : 'No label credited'
    }));

    const candidateStrings = [
        ...recentReleases.flatMap(rel => rel.labels || []),
        ...itunesCopyrights
    ].filter(Boolean);

    const meaningfulLabels = candidateStrings.filter(
        str => !NON_LABEL_STRINGS.includes(str.trim().toLowerCase())
    );

    const primaryLabel = meaningfulLabels[0] || 'No commercial label footprint found';

    // Tier 1: Direct Big Three or wholly-owned imprint
    for (const [parentGroup, imprints] of Object.entries(MAJOR_IMPRINTS)) {
        for (const str of meaningfulLabels) {
            const matchedImprint = imprints.find(imp => matchesTerm(str, imp));
            if (matchedImprint) {
                return {
                    tierKey: 'major',
                    backingTier: `Major-Backed (${parentGroup})`,
                    badgeClass: 'badge-major',
                    summaryLabel: `${str} → ${parentGroup}`,
                    receipts: releaseReceipts,
                    copyrightBackup: itunesCopyrights[0] || ''
                };
            }
        }
    }

    // Tier 2: Indie imprint distributed by a Big Three arm
    for (const str of meaningfulLabels) {
        const matchedDist = MAJOR_DISTRIBUTORS.find(dist => matchesTerm(str, dist.name));
        if (matchedDist) {
            return {
                tierKey: 'distributed',
                backingTier: `Major-Distributed (${matchedDist.parent})`,
                badgeClass: 'badge-distributed',
                summaryLabel: `${str} via ${matchedDist.name}`,
                receipts: releaseReceipts,
                copyrightBackup: itunesCopyrights[0] || ''
            };
        }
    }

    // Tier 3: Independent Record Label
    if (meaningfulLabels.length > 0) {
        return {
            tierKey: 'indie',
            backingTier: 'Independent Label',
            badgeClass: 'badge-indie',
            summaryLabel: primaryLabel,
            receipts: releaseReceipts,
            copyrightBackup: itunesCopyrights[0] || ''
        };
    }

    // Tier 4: Self-Released / Unverified
    return {
        tierKey: 'self',
        backingTier: 'Self-Released / Unverified',
        badgeClass: 'badge-self',
        summaryLabel: 'No major-label or distributor footprint found',
        receipts: releaseReceipts,
        copyrightBackup: itunesCopyrights[0] || ''
    };
}

/**
 * Inverted logarithmic Nicheness Score (0 = Global Mainstream, 100 = Deep Underground)
 * Calibrated to ListenBrainz unique user counts (~10 to ~65,000+ listeners).
 */
export function calculateNichenessScore(uniqueListeners = 0, totalListens = 0) {
    if (!uniqueListeners || uniqueListeners <= 10) {
        return { score: 96, tier: 'Deep Cut', hasLiveStats: uniqueListeners > 0 };
    }

    const minLog = 1.0; // 10 unique listeners
    const maxLog = 4.8; // ~63,000+ unique ListenBrainz listeners (global mainstream)
    const currentLog = Math.log10(uniqueListeners);
    const normalized = Math.min(1, Math.max(0, (currentLog - minLog) / (maxLog - minLog)));
    const score = Math.round((1 - normalized) * 100);

    let tier = 'Cult Favorite';
    if (score < 25) tier = 'Mainstream';
    else if (score < 50) tier = 'Mid-Tier / Rising';
    else if (score < 78) tier = 'Cult Favorite';
    else tier = 'Deep Cut';

    return { score, tier, hasLiveStats: true, uniqueListeners, totalListens };
}

/**
 * Flags independent/self-released acts with strong organic listener momentum
 * (the "under-marketed breakout" sweet spot for A&R / Growth Scouts).
 */
export function evaluateScoutSignal({ backing, nicheness, listenerCount, totalListens, overlapCount }) {
    const isIndependent = backing.tierKey === 'indie' || backing.tierKey === 'self';
    const isBreakout = isIndependent && nicheness.score >= 30 && nicheness.score <= 82;
    const listensPerListener = listenerCount > 0 ? (totalListens / listenerCount).toFixed(1) : 'N/A';

    let headline = 'Established Catalog Signal';
    let summary = `${backing.backingTier} footprint (${backing.summaryLabel}) with ${nicheness.tier.toLowerCase()} reach.`;

    if (isBreakout) {
        headline = 'Under-Marketed Breakout Sweet Spot';
        summary = `${backing.backingTier} artist showing strong organic traction (${listenerCount.toLocaleString()} ListenBrainz listeners, ${listensPerListener} listens/fan) across ${overlapCount} seed match${overlapCount > 1 ? 'es' : ''}.`;
    } else if (isIndependent) {
        headline = 'Early Underground Indie Signal';
        summary = `Unsigned or independent catalog (${backing.summaryLabel}) in the ${nicheness.tier.toLowerCase()} tier, worth monitoring for touring and playlist velocity.`;
    }

    return { isBreakout, headline, summary, listensPerListener };
}