export const HANDOFF_CHECKS = [
    {
        id: 'mobileBreakpoints',
        title: '1. Mobile Stacking & Breakpoints',
        category: 'Responsive Layout',
        breaksDesc: 'Desktop 3-column grid shrinks onto a 390px phone screen without defined stacking order, crushing copy into unreadable narrow slivers.',
        readyDesc: 'Mobile stacking order (390px & 768px) explicitly defined in handoff, collapsing cleanly into thumb-friendly full-width cards.',
        designerAction: 'Include at least 1 mobile artboard (390px) for key templates showing column stack order and hidden decorative elements.',
        devAction: 'Use CSS Grid/Flexbox mobile-first rules inside the WordPress child theme rather than fixed pixel widths.',
        demoKind: 'mobile'
    },
    {
        id: 'buttonStates',
        title: '2. Button Hover, Active & Keyboard Focus States',
        category: 'UI / Accessibility',
        breaksDesc: 'Mockup shows default buttons only — developers end up guessing hover colors and keyboard users get zero visible focus ring.',
        readyDesc: 'Primary, secondary, and link styles specify Default, Hover, and high-contrast 2px Keyboard Focus outlines.',
        designerAction: 'Include a tiny 1-row "Interactive States" strip on the UI kit page (Default, Hover, Focus, Disabled).',
        devAction: 'Map global button tokens once in child-theme CSS so Divi/WPBakery buttons inherit WCAG focus outlines automatically.',
        demoKind: 'states'
    },
    {
        id: 'wcagContrast',
        title: '3. Low WCAG Color Contrast',
        category: 'WCAG 2.1 AA',
        breaksDesc: 'Light gray body text (#94A3B8) on pale cards (#E2E8F0) scores 2.1:1 — failing WCAG AA (4.5:1) and causing readability complaints.',
        readyDesc: 'Text and CTA lockups verified at >= 4.5:1 contrast (e.g., #FFFFFF on #0F172A scores 17.8:1) before build starts.',
        designerAction: 'Spot-check light accent buttons and hero overlays with a contrast checker before client mockup approval.',
        devAction: 'Lock approved high-contrast brand tokens in CSS custom properties and flag any failing contrast before client review.',
        demoKind: 'contrast'
    },
    {
        id: 'dynamicOverflow',
        title: '4. Dynamic CMS Text Overflow',
        category: 'WordPress Resilience',
        breaksDesc: 'Card heights are fixed to fit 4-word Latin placeholder titles — when a client posts a real 13-word headline, text clips and buttons misalign.',
        readyDesc: 'Cards use flexible vertical flexbox layouts so uneven WordPress post titles expand gracefully while keeping CTA buttons aligned at the bottom.',
        designerAction: 'Stress-test 1 card with realistic long client copy instead of short Lorem Ipsum.',
        devAction: 'Use display:flex; flex-direction:column; margin-top:auto on card footers and avoid fixed pixel heights.',
        demoKind: 'overflow'
    },
    {
        id: 'fontWeights',
        title: '5. Heavy Custom Font Weights',
        category: 'Site Speed / CWV',
        breaksDesc: 'Mockup pulls 9 separate font weights across 3 font families (1.4MB payload), causing layout shift and sluggish mobile loads.',
        readyDesc: 'Tightened to 2 font families and 3 core weights (400, 600, 700) self-hosted as WOFF2 with font-display: swap.',
        designerAction: 'Standardize typography scale to Regular (400), SemiBold (600), and Bold (700) across desktop and mobile.',
        devAction: 'Subset and preload WOFF2 files in the child theme and strip unused Google Fonts loaded by Divi/plugins.',
        demoKind: 'fonts'
    },
    {
        id: 'heroFocalPoints',
        title: '6. Uncropped Hero Focal Points',
        category: 'Art Direction',
        breaksDesc: 'Landscape team photo crops automatically in responsive hero banners, slicing off speakers\' heads on tablets and wide monitors.',
        readyDesc: 'Exported with breathing room around subjects plus explicit CSS object-position focal rules and dark scrim contrast.',
        designerAction: 'Supply full-bleed photos with generous top/side headroom and mark subject focal point (e.g., center-top).',
        devAction: 'Apply object-fit: cover with object-position: center 25% and test at 390px, 768px, and 1440px.',
        demoKind: 'focal'
    },
    {
        id: 'builderTradeoff',
        title: '7. Page Builder vs. Custom CSS Scope',
        category: 'Agency Margin',
        breaksDesc: 'Overly intricate overlapping geometric shapes force fragile negative margins inside Divi/WPBakery that break whenever a client edits one word.',
        readyDesc: 'Repeatable content sections map cleanly to native Divi/Gutenberg blocks while bespoke hero/interactive modules live safely in child-theme templates.',
        designerAction: 'Hold a 10-minute Dev Feasibility Check before client presentation so approved layouts match the scoped CMS builder.',
        devAction: 'Lock brand spacing in reusable Divi Global Presets or custom ACF blocks so clients can edit safely post-launch.',
        demoKind: 'builder'
    },
    {
        id: 'flashOverSubstance',
        title: '8. Flashy Trend Chasing vs. Brand Substance',
        category: 'UX & Navigation',
        breaksDesc: 'Stakeholder copies a shiny animation from an unrelated site while leaving out clear navigation, a working search bar, and easy to find contact and address details.',
        readyDesc: 'Strong imagery balances concise copy, navigation is effortless, site search actually returns results, and contact and address info sit right where visitors expect.',
        designerAction: 'Lead with authentic imagery and clear navigation hierarchy before proposing decorative motion that does not match the brand vibe.',
        devAction: 'Verify the search bar works on real queries, pin contact info cleanly, and read the exact error log first before hunting a missing semicolon for an hour.',
        demoKind: 'mobile'
    }
];
