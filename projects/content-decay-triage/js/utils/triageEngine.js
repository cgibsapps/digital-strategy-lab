export const BUCKET_META = {
    refresh: {
        id: 'refresh',
        label: 'Quick-Win Refresh',
        badgeClass: 'badge-green',
        cardClass: 'b-refresh',
        desc: 'Ranks #4–#15 with slipping clicks — fastest Page 1 lift'
    },
    rewrite: {
        id: 'rewrite',
        label: 'Rewrite for Conversions / AI',
        badgeClass: 'badge-blue',
        cardClass: 'b-rewrite',
        desc: 'High traffic but weak demos or losing AI citations'
    },
    merge: {
        id: 'merge',
        label: 'Merge & 301 Redirect',
        badgeClass: 'badge-red',
        cardClass: 'b-merge',
        desc: 'Outdated, <50 clicks/mo, zero demos — consolidate equity'
    },
    keep: {
        id: 'keep',
        label: 'Leave Alone',
        badgeClass: 'badge-slate',
        cardClass: 'b-keep',
        desc: 'Top 3 rank & growing — protect and monitor only'
    }
};

export function classifyAuditRows(rows) {
    const classified = rows.map(row => {
        let bucket = 'keep';
        let priority = 20;
        let recommendation = 'Performing well in top positions with positive momentum. Monitor monthly and protect internal links.';

        if (row.monthlyClicks < 50 && row.demos6Mo === 0 && (row.rank > 20 || row.monthsOld >= 24)) {
            bucket = 'merge';
            priority = 60 + Math.min(row.monthsOld, 40);
            recommendation = `Outdated (${row.monthsOld} mos old, rank #${row.rank}, ${row.monthlyClicks} clicks/mo, 0 demos). Fold any still-valid points into a core pillar page and 301 redirect this URL.`;
        } else if (row.rank >= 4 && row.rank <= 15 && (row.trafficDeltaPct <= -15 || row.demos6Mo >= 3)) {
            bucket = 'refresh';
            const intentBonus = row.intent === 'BOFU' ? 35 : row.intent === 'MOFU' ? 20 : 10;
            priority = 100 + intentBonus + Math.abs(Math.min(row.trafficDeltaPct, 0)) + (row.demos6Mo * 2);
            recommendation = `Striking-distance winner (Rank #${row.rank}, ${row.trafficDeltaPct}% 6-mo trend, ${row.demos6Mo} demos). Update 2026 benchmarks, add comparison table, and refresh internal links to reclaim Top 3.`;
        } else if (row.monthlyClicks >= 500 && row.demos6Mo <= 1) {
            bucket = 'rewrite';
            priority = 85 + Math.round(row.monthlyClicks / 150);
            recommendation = `High visibility (${row.monthlyClicks.toLocaleString('en-US')} clicks/mo) but converting poorly (${row.demos6Mo} demos). Add a 50-word direct AI answer summary at the top plus contextual BOFU CTAs.`;
        } else if (row.trafficDeltaPct <= -20) {
            bucket = 'refresh';
            priority = 90 + Math.abs(row.trafficDeltaPct);
            recommendation = `Noticeable decay (${row.trafficDeltaPct}% traffic drop). Audit SERP competitors for new AI Overview formatting and refresh outdated sections.`;
        }

        return {
            ...row,
            bucket,
            bucketMeta: BUCKET_META[bucket],
            priority,
            recommendation
        };
    });

    classified.sort((a, b) => b.priority - a.priority);

    const counts = { refresh: 0, rewrite: 0, merge: 0, keep: 0 };
    classified.forEach(item => { counts[item.bucket] += 1; });

    return { items: classified, counts };
}
