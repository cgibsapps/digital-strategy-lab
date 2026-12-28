export const CMS_MISTAKES = [
    {
        id: 'wordPaste',
        title: '1. Messy Microsoft Word Paste',
        category: 'Drupal Hygiene',
        badSnippet: '<p style="font-family:Calibri;color:#222;margin-left:36pt"><span>Join our Gala!</span></p>',
        goodSnippet: '<p>Join our annual scholarship gala to support first-generation students.</p>',
        why: 'Pasting directly from Word injects inline fonts and margins that override institutional CSS. Always use Ctrl/Cmd+Shift+V ("Paste as Plain Text") in Drupal CKEditor.'
    },
    {
        id: 'heavyImage',
        title: '2. Uncompressed 9MB Raw Event Photo',
        category: 'Performance',
        badSnippet: 'IMG_8492_RAW_CAMERA.JPG — 6000x4000px (9.4 MB) uploaded straight to hero banner',
        goodSnippet: 'alumni-gala-2026-hero.jpg — 1600x900px (148 KB), cropped & compressed for web',
        why: 'Huge raw camera files stall mobile load times for alumni on cellular data and hurt Google Core Web Vitals. Target <= 200 KB and clean lowercase filenames.'
    },
    {
        id: 'vagueLinks',
        title: '3. Vague "Click Here" Links',
        category: 'WCAG Accessibility',
        badSnippet: 'To support student scholarships, <a href="/give">click here</a>. For parking, <a href="/map">read more</a>.',
        goodSnippet: '<a href="/give">Make a gift to the First-Gen Scholarship Fund</a> or <a href="/map">view Gala parking directions</a>.',
        why: 'Screen-reader users jump link-to-link out of context—hearing "click here" five times gives zero clue where the link goes and fails WCAG 2.1 AA.'
    },
    {
        id: 'skippedHeadings',
        title: '4. Skipped Heading Order (H1 -> H4)',
        category: 'SEO & Accessibility',
        badSnippet: '<h1>Annual Gala</h1> -> <h4>Event Schedule</h4> (picked H4 just because it looked smaller)',
        goodSnippet: '<h1>Annual Gala</h1> -> <h2>Event Schedule</h2> -> <h3>Evening Program</h3>',
        why: 'Never choose headings for visual font size. Proper H1 -> H2 -> H3 nesting creates the outline screen readers and Google search crawlers depend on.'
    },
    {
        id: 'offBrandColor',
        title: '5. Off-Brand Colors & ALL-CAPS Walls',
        category: 'OUC Brand Compliance',
        badSnippet: '<span style="color:#ff00aa;background:yellow">DONATE NOW BEFORE MIDNIGHT!!!</span>',
        goodSnippet: '<a class="btn-brand-primary" href="/give">Give Before Midnight</a> (approved institutional palette)',
        why: 'Custom neon highlights break Central Comms (OUC) brand identity and often fail 4.5:1 WCAG contrast ratios. Stick strictly to built-in Drupal button styles.'
    },
    {
        id: 'missingAlt',
        title: '6. Missing or Filename Alt Text',
        category: 'WCAG Accessibility',
        badSnippet: '<img src="dsc_0412.jpg" alt="IMG_0412.jpg">',
        goodSnippet: '<img src="scholars-panel.jpg" alt="Three scholarship recipients smiling on stage during the Founders Day panel">',
        why: 'Screen readers announce filenames literally ("I-M-G underscore zero four one two"). Write 1 concise sentence describing who is shown and what is happening.'
    },
    {
        id: 'hauntedPdfButtons',
        title: '7. Haunted House PDF & JPEG Buttons',
        category: 'UX & Accessibility',
        badSnippet: '<img src="gala-flyer-buttons.jpg" alt="flyer"> (static image of buttons that do not actually click)',
        goodSnippet: '<a class="btn-brand-primary" href="/register">Register for the Savlanta Bananas Event</a> + real HTML schedule text',
        why: 'Slapping raw PDFs and JPEGs onto pages hoping visitors will not notice dead buttons turns a website into a haunted house. Real buttons and searchable HTML text always beat trapped flyers.'
    },
    {
        id: 'wallOfText',
        title: '8. Wall of Text + Hidden Address & Search',
        category: 'Visitor Trust',
        badSnippet: '1,400 uninterrupted words of plain paragraphs, zero photos, no search bar, and contact info buried four clicks deep',
        goodSnippet: 'Clear visual imagery, scannable subheads, working top search bar, and visible address and contact link in the footer',
        why: 'People close tabs fast when a page feels like a homework packet with no imagery, no working search bar, and no obvious way to contact a real human.'
    }
];

export const ROUTER_QUESTIONS = {
    changeType: [
        { id: 'routine', label: 'Routine Copy / Date / Bio Update' },
        { id: 'campaign', label: 'New Fundraising Landing Page' },
        { id: 'template', label: 'Template / Brand Visual / Nav Change' }
    ],
    brandTouch: [
        { id: 'no', label: 'Uses Existing Brand Templates Only' },
        { id: 'yes', label: 'Introduces New Colors, Logos, or Custom Layout' }
    ],
    visibility: [
        { id: 'dept', label: 'Departmental / Routine Page' },
        { id: 'flagship', label: 'Flagship Campaign / Presidential / Media Visibility' }
    ]
};
