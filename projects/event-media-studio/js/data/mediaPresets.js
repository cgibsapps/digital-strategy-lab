export const CROP_SPECS = [
    {
        id: 'hero',
        label: 'Drupal Hero Banner (16:9)',
        width: 1280,
        height: 720,
        targetKb: 200,
        overlayText: true,
        usage: 'Flagship campaign page top banner'
    },
    {
        id: 'story',
        label: 'Story Card (4:3)',
        width: 800,
        height: 600,
        targetKb: 140,
        overlayText: false,
        usage: 'News grid & donor spotlight card'
    },
    {
        id: 'email',
        label: 'Email Header (600px)',
        width: 600,
        height: 300,
        targetKb: 110,
        overlayText: false,
        usage: 'Mailchimp / Constant Contact top image'
    },
    {
        id: 'social',
        label: 'Social Square (1:1)',
        width: 900,
        height: 900,
        targetKb: 180,
        overlayText: false,
        usage: 'LinkedIn, Instagram & Alumni ambassador kit'
    }
];

export const SAMPLE_SCENES = {
    foundersGala: {
        id: 'foundersGala',
        label: 'Savlanta Bananas Impact Keynote',
        filename: 'savlanta-bananas-impact-keynote',
        heroOverlay: 'Where Every Dollar Actually Went',
        altText: 'Alumni donors and scholarship honorees applauding beneath warm stage lighting during the annual Founders Gala keynote.',
        caption: 'More than 450 alumni and supporters gathered for the 2026 Founders Gala to expand first-generation scholarships.',
        credit: 'University Advancement Photography',
        palette: ['#0f172a', '#1e3a8a', '#f59e0b', '#e2e8f0']
    },
    alumniCourtyard: {
        id: 'alumniCourtyard',
        label: 'Alumni Courtyard Reception',
        filename: 'homecoming-courtyard-reception-2026',
        heroOverlay: 'Welcome Back to Campus',
        altText: 'Graduates from multiple reunion classes smiling and talking together under string lights on the brick campus courtyard.',
        caption: 'Milestone reunion classes reconnect on the main quad during Alumni Homecoming Weekend.',
        credit: 'DAR Digital & Events Team',
        palette: ['#14532d', '#1d4ed8', '#fbbf24', '#f8fafc']
    },
    scholarsPanel: {
        id: 'scholarsPanel',
        label: 'Student Scholars Panel',
        filename: 'first-gen-scholars-panel-2026',
        heroOverlay: 'Meet Our 2026 First-Gen Scholars',
        altText: 'Three undergraduate scholarship recipients speaking into microphones on stage during the Student Impact Panel.',
        caption: 'First-generation scholars share how emergency retention grants helped them stay on track for graduation.',
        credit: 'Office of University Communications',
        palette: ['#312e81', '#0369a1', '#38bdf8', '#f1f5f9']
    }
};
