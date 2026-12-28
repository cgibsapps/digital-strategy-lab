export const SUPPORT_CASES = {
    hauntedPdfs: {
        id: 'hauntedPdfs',
        label: '"Half the Buttons on Our Inherited Site Are Just JPEGs!"',
        clientName: 'Regalata Themall Inc.',
        sender: 'LaTrell Jackson (Operations Lead)',
        rawEmail: 'We just inherited our old microsite from a previous vendor and visitors keep emailing us because nothing clicks. Also nobody can find our address or use the search bar.',
        techLayer: 'Legacy CMS Architecture & UX Hygiene',
        priority: 'P1 Urgent (Broken Navigation & Accessibility)',
        priorityClass: 'badge-red',
        scopeRuling: 'Discovery Audit + Rebuild Sprint',
        effort: '4 to 6 hrs (triage + clean page conversion)',
        devDiagnosis: 'Classic haunted house website: raw PDFs and JPEGs were slapped onto pages instead of real HTML links, the search widget points nowhere, and contact info is buried inside an image.',
        devChecklist: [
            'Replace every static JPEG button and trapped PDF flyer with semantic HTML buttons and accessible text.',
            'Restore a working site search bar and pin clear contact and address information in the header and footer.',
            'Confirm with the client who actually owns the live hosting and domain logins before touching production.'
        ],
        aeQuestions: [
            'Which top three pages get the most visitor questions right now so we rescue those first?',
            'Do you have the editable text for those PDFs, or should we extract and rewrite them into clean web pages?',
            'Can you confirm who on the previous vendor team actually built the theme so we know what custom scripts exist?'
        ]
    },
    formDown: {
        id: 'formDown',
        label: '"Contact Form Stopped Sending Leads!"',
        clientName: 'The Doomerist Consumerist Foundation',
        sender: 'LaTrell Jackson (Operations Lead)',
        rawEmail: 'Hey! A volunteer just told me they filled out our contact form yesterday and we never got an email. Can someone check if our website is broken??',
        techLayer: 'SMTP / DNS Email Authentication',
        priority: 'P1 Urgent (Lead / Donor Loss)',
        priorityClass: 'badge-red',
        scopeRuling: 'Covered in Care Plan (Bug Fix)',
        effort: '30–60 mins',
        devDiagnosis: 'Check WPForms/Gravity Forms Entries table first (leads are likely safely logged in MySQL), then inspect WP Mail SMTP logs & GoDaddy/M365 SPF record.',
        devChecklist: [
            'Export any missed entries from WordPress dashboard immediately and send to AE.',
            'Inspect WP Mail SMTP error log & API key / OAuth token expiration.',
            'Verify domain SPF/DKIM alignment and run live end-to-end test submission.'
        ],
        aeQuestions: [
            'Did the volunteer submit on the main /contact page or a specific volunteer/event page?',
            'Roughly what time did they submit so we can pull their saved entry from the website database right now?',
            'Have any of those notifications landed in your Microsoft 365 Spam/Quarantine folder since yesterday?'
        ]
    },
    mobileWeird: {
        id: 'mobileWeird',
        label: '"Homepage Looks Weird on My Phone!"',
        clientName: 'Savlanta Bananas',
        sender: 'David (Marketing Manager)',
        rawEmail: 'Hi team, I just pulled up our homepage on my phone before a board meeting and the top section looks totally weird and cut off. Help!',
        techLayer: 'CSS / Divi Responsive Breakpoint + Cache',
        priority: 'P2 High (Visual / Brand UX)',
        priorityClass: 'badge-amber',
        scopeRuling: 'Covered in Care Plan (Layout QA)',
        effort: '30–45 mins',
        devDiagnosis: 'Likely stale Flywheel/Divi static CSS cache after a recent edit or an un-stacked mobile padding override on the hero section.',
        devChecklist: [
            'Flush Flywheel server cache + Divi Static CSS File Generation.',
            'Inspect homepage at 390px iOS Safari & Chrome Mobile viewports.',
            'Patch child-theme mobile media query if needed and push via Git.'
        ],
        aeQuestions: [
            'Could you snap a quick screenshot of what looks cut off so our dev sees the exact spot right away?',
            'Are you viewing on iPhone (Safari) or Android (Chrome)?',
            'Did anyone on your team recently edit the hero headline or swap the banner photo?'
        ]
    },
    popupScope: {
        id: 'popupScope',
        label: '"Swap Header & Add Donation Popup Today?"',
        clientName: 'Triangle Habitat Coalition',
        sender: 'Lauren (Annual Fund Manager)',
        rawEmail: 'Quick favor! Our ED wants to redesign our top navigation bar and add an animated Giving Tuesday donation popup with a countdown timer before 5 PM today. Thanks!!',
        techLayer: 'New Feature / UI Enhancement (Out of Scope)',
        priority: 'P3 Scoped Add-On (Not a Breakage)',
        priorityClass: 'badge-blue',
        scopeRuling: 'Out-of-Scope Billable Enhancement',
        effort: '4–6 hrs (Design + Dev + QA)',
        devDiagnosis: 'Navigation restructuring + custom countdown modal requires Creative mockup check, WCAG keyboard-trap testing, and Flywheel staging QA — cannot safely be rushed in 2 hours.',
        devChecklist: [
            'Hold build until AE confirms approved estimate or retainer sprint swap.',
            'Offer fast 20-minute interim option: enable existing brand announcement bar at top of header.',
            'Schedule full popup + navigation redesign cleanly in next Monday.com sprint.'
        ],
        aeQuestions: [
            'Since a full header redesign + custom popup takes 4–6 hours (including mobile & accessibility QA), would you like us to turn on a clean top Announcement Bar today in 20 minutes to capture Giving Tuesday clicks immediately?',
            'For the larger navigation and popup redesign, should we send a quick estimate or swap one of this month\'s planned retainer tasks?',
            'Do you already have the verified Giving Tuesday donation URL ready to link?'
        ]
    },
    whiteScreen: {
        id: 'whiteScreen',
        label: '"White Screen After Plugin Click"',
        clientName: 'Durham Makers Collective',
        sender: 'Sam (Operations Coordinator)',
        rawEmail: 'Uh oh — I logged into WordPress to update our hours and clicked update on 4 plugins, and now the whole site says "There has been a critical error on this website."',
        techLayer: 'PHP Fatal Error / Plugin Conflict',
        priority: 'P1 Critical (Live Site Down)',
        priorityClass: 'badge-red',
        scopeRuling: 'Covered in Care Plan (Emergency Restore)',
        effort: '20–45 mins',
        devDiagnosis: 'Instant Flywheel rollback to last night\'s verified snapshot restores live uptime in 5 minutes; then inspect WP_DEBUG error log on staging to isolate conflicting plugin.',
        devChecklist: [
            'Restore last night\'s Flywheel backup immediately so site is back online in <10 mins.',
            'Clone to Flywheel Staging, inspect PHP fatal error log, and test the 4 plugins individually.',
            'Remind client gently that Agency Care Plan handles plugin updates safely on staging.'
        ],
        aeQuestions: [
            'Good news first: we have nightly backups on Flywheel and are restoring the live site right now (no need to touch anything else in WordPress!).',
            'Did you save any page copy changes today before clicking update that we should make sure to re-apply once the backup is live?',
            'Once we\'re back up, we\'ll test those plugin updates safely on staging for you — sound good?'
        ]
    },
    sslWarning: {
        id: 'sslWarning',
        label: '"Browser Says Not Secure!"',
        clientName: 'Regalata Themall Inc.',
        sender: 'Tanya (Executive Director)',
        rawEmail: 'A major donor just emailed saying Chrome warned them our website is "Not Secure" when they tried to donate. Please fix immediately!',
        techLayer: 'SSL Certificate / Mixed-Content HTTPS',
        priority: 'P1 Critical (Donor Trust)',
        priorityClass: 'badge-red',
        scopeRuling: 'Covered in Care Plan (Security)',
        effort: '20–40 mins',
        devDiagnosis: 'Either SSL certificate auto-renewal failed on DigitalOcean/Flywheel, or an embedded image/donation script is loading over insecure http:// causing mixed-content warning.',
        devChecklist: [
            'Verify SSL cert expiration & chain via browser DevTools Security panel.',
            'Run Better Search Replace / inspect console for http:// mixed-content assets.',
            'Confirm HTTP -> HTTPS 301 redirect and HSTS header across both www and root domain.'
        ],
        aeQuestions: [
            'Did the donor see a full red warning screen or a small "Not Secure" note in the browser address bar?',
            'Which exact link did they click (e.g., from an email newsletter or Google)?',
            'Our dev is already auditing the SSL certificate and donation page right now — we will confirm once the green padlock is verified across all browsers.'
        ]
    }
};
