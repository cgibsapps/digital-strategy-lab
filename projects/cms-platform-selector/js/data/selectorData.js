export const SCOPING_FACTORS = [
    {
        id: 'budget',
        label: '1. Project Budget & Ongoing Care',
        options: [
            { id: 'lean', label: 'Lean (<$5K, no maintenance retainer)' },
            { id: 'mid', label: 'Mid-Range ($8K–$20K + care plan)' },
            { id: 'flagship', label: 'Flagship ($25K+, custom engineering)' }
        ]
    },
    {
        id: 'integrations',
        label: '2. Custom CRM / Donation Integrations',
        options: [
            { id: 'basic', label: 'Basic Contact Form / Link-Out' },
            { id: 'moderate', label: 'Donor Forms, Events & Mailchimp' },
            { id: 'complex', label: 'Complex API / Custom Flows / Members' }
        ]
    },
    {
        id: 'design',
        label: '3. Visual & Layout Complexity',
        options: [
            { id: 'template', label: 'Clean Modern Template' },
            { id: 'customBrand', label: 'Tailored Brand Modules (Editable)' },
            { id: 'bespoke', label: 'Bespoke Interactive UI / Custom Post Types' }
        ]
    },
    {
        id: 'seoScale',
        label: '4. Content & SEO Scale',
        options: [
            { id: 'small', label: 'Brochure Site (5–10 pages)' },
            { id: 'growing', label: 'Active Blog & Resource Hub (15–60 pages)' },
            { id: 'enterprise', label: 'Large Content Library (60+ pages, Schema)' }
        ]
    },
    {
        id: 'staffComfort',
        label: '5. Client Staff Tech Comfort',
        options: [
            { id: 'minimal', label: 'Zero IT — Needs Guardrailed Visual Editing' },
            { id: 'guided', label: 'Marketing Staff Comfortable With Training' },
            { id: 'dedicated', label: 'Dedicated Comms / Web Team' }
        ]
    },
    {
        id: 'timeline',
        label: '6. Target Launch Timeline',
        options: [
            { id: 'fast', label: 'Fast Launch (2–3 Weeks)' },
            { id: 'standard', label: 'Standard Agency Sprint (6–8 Weeks)' },
            { id: 'phased', label: 'Phased Flagship Build (10–14 Weeks)' }
        ]
    }
];

export const CLIENT_PRESETS = {
    wixStandoff: {
        id: 'wixStandoff',
        label: 'The Wix Familiarity Standoff (LaTrell Jackson)',
        factors: { budget: 'mid', integrations: 'moderate', design: 'customBrand', seoScale: 'growing', staffComfort: 'guided', timeline: 'standard' }
    },
    growingNonprofit: {
        id: 'growingNonprofit',
        label: 'Growing Nonprofit (Donor CRM + Blog)',
        factors: { budget: 'mid', integrations: 'moderate', design: 'customBrand', seoScale: 'growing', staffComfort: 'guided', timeline: 'standard' }
    },
    smallCharity: {
        id: 'smallCharity',
        label: '2-Person Charity (No IT Staff)',
        factors: { budget: 'lean', integrations: 'basic', design: 'template', seoScale: 'small', staffComfort: 'minimal', timeline: 'fast' }
    },
    flagshipBrand: {
        id: 'flagshipBrand',
        label: 'Flagship Custom Brand / Complex UX',
        factors: { budget: 'flagship', integrations: 'complex', design: 'bespoke', seoScale: 'enterprise', staffComfort: 'dedicated', timeline: 'phased' }
    },
    fastMicrosite: {
        id: 'fastMicrosite',
        label: 'Fast Event Microsite (2 Weeks)',
        factors: { budget: 'lean', integrations: 'basic', design: 'template', seoScale: 'small', staffComfort: 'minimal', timeline: 'fast' }
    }
};

export const PLATFORMS = {
    wpCustom: {
        id: 'wpCustom',
        label: 'WordPress Custom Child Theme + Git',
        hosting: 'Flywheel Managed WordPress or DigitalOcean (Staging + Production)',
        bestFor: 'High-traffic brands, custom post types, complex CRM/donor APIs, and strict performance/WCAG standards.',
        whyPick: 'Eliminates page-builder bloat, enforces clean Git version control, and supports bespoke interactive templates that scale cleanly for years.',
        careNote: 'Pair with a monthly Agency Care Plan (Flywheel backups, staging plugin QA, and PHP/MySQL updates).'
    },
    wpDivi: {
        id: 'wpDivi',
        label: 'WordPress + Divi / WPBakery Child Theme',
        hosting: 'Flywheel Managed WordPress (Staging + Nightly Backups)',
        bestFor: 'Growing nonprofits and SMBs that need strong SEO, donor forms, and visual drag-and-drop editing for marketing staff.',
        whyPick: 'The thing is, when a longtime client asks for Wix only because they already know where the buttons live, a clean WordPress build gives them far stronger customization while still staying genuinely easy to edit after a short walkthrough.',
        careNote: 'Include a custom child theme for global CSS guardrails plus a Flywheel Care Plan for monthly plugin security.'
    },
    squarespace: {
        id: 'squarespace',
        label: 'Squarespace (All-in-One Managed)',
        hosting: 'Built-In Squarespace Cloud + SSL (Zero Server Upkeep)',
        bestFor: 'Lean nonprofits, local organizations, and rapid microsites with modest budgets and zero internal IT staff.',
        whyPick: 'Delivers crisp editorial typography, mobile responsiveness, and zero plugin-security risk—so small teams never wake up to a broken update.',
        careNote: 'Ideal when a client cannot afford a monthly agency maintenance retainer.'
    },
    wix: {
        id: 'wix',
        label: 'Wix Studio (Rapid Visual Launch)',
        hosting: 'Built-In Wix Cloud + App Market',
        bestFor: 'Fast local business promos, simple event microsites, or clients already deeply embedded in Wix Bookings/Events.',
        whyPick: 'Enables fast visual turnarounds and simple built-in event tools without configuring external servers or WordPress plugins.',
        careNote: 'Customization ceilings show up fast here. If a client insists on Wix after an honest hour of tradeoffs, scratch the WordPress pitch cleanly and scope strictly within what Wix actually handles well.'
    }
};
