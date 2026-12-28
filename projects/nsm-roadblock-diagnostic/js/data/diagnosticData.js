export const FUNNEL_LAYERS = [
    {
        id: 'visibility',
        step: 'Layer 1 • Reach',
        name: 'Search Visibility',
        metric: 'GSC Impressions & Share of SERP'
    },
    {
        id: 'ctr',
        step: 'Layer 2 • Clicks',
        name: 'Click-Through Rate',
        metric: 'SERP Clicks vs. AI Overview Zero-Click'
    },
    {
        id: 'conversion',
        step: 'Layer 3 • Demand',
        name: 'Page-to-Demo CRO',
        metric: 'Organic Visit -> Demo / Trial Rate'
    },
    {
        id: 'quality',
        step: 'Layer 4 • Pipeline',
        name: 'Sales Qualification',
        metric: 'MQL -> SQL Acceptance in CRM'
    }
];

export const ROADBLOCK_PRESETS = {
    croLeak: {
        id: 'croLeak',
        label: 'Conversion Leak (Not an SEO Problem)',
        clientName: 'Regalata Themall Inc.',
        gauges: { visibility: 'green', ctr: 'green', conversion: 'red', quality: 'green' }
    },
    aiCtrDrain: {
        id: 'aiCtrDrain',
        label: 'AI Overview Click Drain',
        clientName: 'Savlanta Bananas',
        gauges: { visibility: 'green', ctr: 'red', conversion: 'warn', quality: 'green' }
    },
    techCrawlDrop: {
        id: 'techCrawlDrop',
        label: 'Traffic Drop (Technical Crawl)',
        clientName: 'The Doomerist Consumerist Foundation',
        gauges: { visibility: 'red', ctr: 'warn', conversion: 'green', quality: 'green' }
    },
    salesRejecting: {
        id: 'salesRejecting',
        label: 'Sales Rejecting Leads',
        clientName: 'Westheimer Cloud Systems',
        gauges: { visibility: 'green', ctr: 'green', conversion: 'green', quality: 'red' }
    }
};
