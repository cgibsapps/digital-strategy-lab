export const SOP_PLAYBOOKS = {
    gitChildTheme: {
        id: 'gitChildTheme',
        label: 'Local-to-Flywheel Git & Child Theme SOP',
        audience: 'Internal Engineering & New Dev Hires',
        cadence: 'Every New WordPress Build',
        summary: (v) => `Standardized Git version control and child-theme workflow for ${v.agencyName} builds hosted on ${v.hostName} (${v.builderName}).`,
        sections: (v) => [
            {
                title: '1. Local Environment & Repo Setup',
                steps: [
                    `Spin up a fresh local WordPress instance matching ${v.hostName}'s active PHP 8.2+ and MySQL versions.`,
                    `Create a dedicated child theme folder (wp-content/themes/${v.clientSlug}-child/) with style.css and functions.php — NEVER edit parent theme files.`,
                    `Initialize GitHub repository under ${v.agencyName} org with a clean .gitignore excluding wp-config.php, uploads/, cache/, and .DS_Store.`
                ]
            },
            {
                title: '2. Branching & Clean Coding Standards',
                steps: [
                    'Keep main synced to production and staging synced to the online staging server; do all feature/bug work in short-lived feature/* branches.',
                    'Enqueue child styles/scripts cleanly via wp_enqueue_scripts() with version cache-busting — zero inline CSS hacks.',
                    'Sanitize/escape all PHP template outputs, read the actual error message before rewriting ten files over a missing semicolon, and verify any outside contractor lets you speak directly to the person who built their portfolio work.'
                ]
            },
            {
                title: '3. Staging Deploy & Creative QA',
                steps: [
                    `Merge approved PR into staging and deploy child theme cleanly to ${v.hostName} Staging for ${v.clientName}.`,
                    'Verify mobile responsiveness (390px, 768px, 1280px), WCAG AA contrast, and keyboard focus states with Creative before client review.',
                    'Record a 2-minute Loom walkthrough for the Account Executive highlighting completed items.'
                ]
            },
            {
                title: '4. Production Release Hygiene',
                steps: [
                    `Capture a labeled manual backup snapshot on ${v.hostName} before pushing.`,
                    'Merge staging -> main, tag release version (e.g., v1.0.0), flush server & builder caches, and verify live forms.'
                ]
            }
        ]
    },

    securityHardening: {
        id: 'securityHardening',
        label: 'WordPress Launch Security Hardening SOP',
        audience: 'Internal Developers & Hosting Ops',
        cadence: 'Mandatory Before Every Site Launch',
        summary: (v) => `Pre-launch security checklist protecting ${v.clientName} (${v.domain}) across WordPress core, user access, and ${v.hostName} infrastructure.`,
        sections: (v) => [
            {
                title: '1. Access & Authentication Lockdowns',
                steps: [
                    'Remove any default "admin" username; use unique role-scoped accounts for every agency dev and client staffer.',
                    'Enforce Two-Factor Authentication (2FA) on all Administrator accounts and store agency credentials exclusively in the password vault.',
                    'Assign client marketing staff to Editor or custom scoped roles so accidental plugin deletions cannot happen.'
                ]
            },
            {
                title: '2. WordPress Core & File Hardening',
                steps: [
                    'Set define("DISALLOW_FILE_EDIT", true) in wp-config.php so theme/plugin PHP cannot be edited inside wp-admin.',
                    'Delete inactive themes (keep only active parent + child theme) and uninstall every unused or nulled plugin.',
                    'Disable XML-RPC if unused and enforce reCAPTCHA / Turnstile spam protection on every contact and donation form.'
                ]
            },
            {
                title: '3. Server, SSL & Backup Safeguards',
                steps: [
                    `Verify active HTTPS SSL certificate on ${v.domain} and force 301 HTTP -> HTTPS redirects across all routes.`,
                    `Confirm automated nightly ${v.hostName} backups (database + wp-content) and 30-day off-site retention.`,
                    'Verify WP_DEBUG_DISPLAY is set to false on production so PHP notices never expose server file paths.'
                ]
            },
            {
                title: '4. Post-Launch Monitoring Enrollment',
                steps: [
                    `Enroll https://${v.domain} into ${v.agencyName}'s 24/7 uptime monitor and monthly Care Plan update queue.`,
                    'Verify SMTP form alerts deliver cleanly without triggering SPF/DMARC spam filters.'
                ]
            }
        ]
    },

    clientDiviGuide: {
        id: 'clientDiviGuide',
        label: 'Post-Launch Client Divi Editing Guide',
        audience: 'Client Staff & Non-Technical Editors (Offboarding)',
        cadence: 'Delivered With Every Site Launch',
        summary: (v) => `Plain-English welcome guide empowering the ${v.clientName} team to safely edit text, photos, and posts on ${v.domain} using ${v.builderName}.`,
        sections: (v) => [
            {
                title: '1. Logging In & Editing Text Safely',
                steps: [
                    `Bookmark https://${v.domain}/wp-admin and sign in with your unique staff account (never share passwords over email).`,
                    `Open any page and click "Enable Visual Builder" (${v.builderName}) to click directly into headlines and paragraphs.`,
                    'When pasting copy from Word or Google Docs, always use Cmd+Shift+V (Mac) or Ctrl+Shift+V (Windows) so hidden formatting does not break your brand fonts.'
                ]
            },
            {
                title: '2. Uploading Fast, Accessible Photos',
                steps: [
                    'Resize event photos under 1600px wide and compress below 200KB before uploading to the Media Library so mobile pages stay fast.',
                    'Use clean descriptive filenames (e.g., spring-gala-2026.jpg) and always fill out the Alt Text box with 1 short sentence describing the photo.'
                ]
            },
            {
                title: '3. What NOT to Click (Leave to Your Care Plan)',
                steps: [
                    `Please do NOT click "Update Now" on WordPress core, ${v.builderName}, or plugins — ${v.agencyName} tests every update safely on ${v.hostName} Staging first so your live site never breaks.`,
                    'Avoid adding new random third-party plugins without checking with your Account Executive first.'
                ]
            },
            {
                title: '4. Getting Fast Help From Your Agency Team',
                steps: [
                    `Need a new landing page, form tweak, or layout change? Email your ${v.agencyName} Account Executive with the page URL, a screenshot, and your target date.`,
                    'Urgent site or donation form issue? Flag it "URGENT" in your subject line for immediate P1 developer triage.'
                ]
            }
        ]
    },

    monthlyPluginSop: {
        id: 'monthlyPluginSop',
        label: 'Safe Monthly Plugin Update SOP',
        audience: 'Support Developers & Account Executives',
        cadence: 'First Tuesday of Every Month',
        summary: (v) => `Zero-downtime monthly WordPress maintenance loop for ${v.clientName} (${v.domain}) on ${v.hostName}.`,
        sections: (v) => [
            {
                title: '1. Pre-Update Snapshot & Audit',
                steps: [
                    `Verify ${v.domain} loads cleanly right now and review WordPress Site Health + PHP version status.`,
                    `Trigger a labeled manual backup ("Pre-Monthly-Updates") inside ${v.hostName} before changing a single file.`
                ]
            },
            {
                title: '2. Staging-First Update Run',
                steps: [
                    `Pull production down to ${v.hostName} Staging so staging mirrors real live content and database state.`,
                    `Update WordPress core, ${v.builderName}, and plugins on Staging first (checking changelogs for major breaking releases).`,
                    'Clear staging cache and check key templates: Homepage, About, Donation/Contact Form, and Mobile Navigation.'
                ]
            },
            {
                title: '3. Controlled Production Push & Smoke Test',
                steps: [
                    'Apply verified updates to production (or push staging database/files selectively during low-traffic morning window).',
                    'Flush CDN/server cache and run a live Incognito check on desktop and mobile plus 1 test form submission.'
                ]
            },
            {
                title: '4. Client Value Reporting',
                steps: [
                    `Log completed updates in ${v.agencyName}'s Monday.com Care Plan tracker.`,
                    `Send ${v.clientName}'s Account Executive the 1-paragraph Monthly Care Plan summary so the client sees proactive security value.`
                ]
            }
        ]
    }
};
