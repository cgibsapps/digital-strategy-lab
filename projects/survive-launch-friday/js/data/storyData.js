export const INITIAL_STATS = {
    sanity: 85,
    uptime: 100,
    calm: 80
};

export const SCENES = [
    {
        id: 'photoAmbush',
        time: '4:15 PM • Scene 1 of 5',
        title: 'The 40-Megabyte Executive Photo',
        story: 'Your Regalata Themall Inc. staging site is spotless and ready for 5:00 PM launch while your work playlist is hitting its groove. Suddenly Slack chimes: LaTrell Jackson just sent a 42 MB raw photo and asked why the site does not look like a flashy tech startup he saw ten minutes ago.',
        choices: [
            {
                label: 'Run it through a 90-second web crop & compress (<180KB), then add alt text',
                hint: 'Protects mobile load speed and accessibility without delaying launch.',
                delta: { sanity: -5, uptime: 0, calm: +10 },
                outcome: 'Crisp 142KB JPEG goes up in two minutes flat. The VP thinks you have superpowers, and mobile pages still load in under a second.'
            },
            {
                label: 'Upload the 42MB file straight to the CMS to move faster',
                hint: 'Zero pushback right now—what could possibly go wrong on cellular data?',
                delta: { sanity: +5, uptime: -30, calm: -10 },
                outcome: 'The homepage now weighs more than an entire 1998 video game. Mobile visitors watch a spinning wheel until Monday.'
            },
            {
                label: 'Reply "Per our SLA, asset lock was Wednesday" and close your laptop',
                hint: 'Technically accurate. Emotionally bold.',
                delta: { sanity: +10, uptime: 0, calm: -35 },
                outcome: 'Your boundaries are legendary, though the VP has just invited you to a "quick 4:45 PM alignment huddle."'
            }
        ]
    },
    {
        id: 'dnsDanger',
        time: '4:28 PM • Scene 2 of 5',
        title: 'The Water Fountain Ambush & Nameserver Trap',
        story: 'Right after a hallway water fountain chat alerts you that a major Savlanta Bananas campaign launches in three weeks, you open DNS cutover. An eager contractor asks if they should wipe all the nameservers to move faster while five live MX email records sit right there.',
        choices: [
            {
                label: 'Stop them gently—edit ONLY the A and www CNAME records, leave MX/TXT untouched',
                hint: 'The golden email-safe cutover rule.',
                delta: { sanity: -5, uptime: +5, calm: +10 },
                outcome: 'Zero email disruption! The web site switches cleanly in 18 minutes while everyone\'s inbox keeps humming.'
            },
            {
                label: 'Approve the full nameserver wipe to save 3 minutes',
                hint: 'Fastest click in the West. Also highest blast radius.',
                delta: { sanity: -30, uptime: -55, calm: -45 },
                outcome: 'The website loads—right as the entire organization stops receiving email for four hours. IT puts your photo on a dartboard.',
                flag: 'dnsDisaster'
            },
            {
                label: 'Pause cutover for 10 minutes to export a backup zone file first, then swap A/CNAME',
                hint: 'Slightly slower, 100% bulletproof rollback safety.',
                delta: { sanity: +5, uptime: +5, calm: +5 },
                outcome: 'Backup saved, A record swapped cleanly, and your teammate asks if you can write this up as the new agency SOP.'
            }
        ]
    },
    {
        id: 'legalRewrite',
        time: '4:41 PM • Scene 3 of 5',
        title: 'Legal Discovers the Homepage Headline',
        story: 'General Counsel just clicked the staging link for the first time since Tuesday and asks to swap your crisp 6-word headline for a 47-word disclaimer paragraph with three parentheticals.',
        choices: [
            {
                label: 'Keep the 6-word headline punchy and move Legal\'s nuance into a clean sub-note + FAQ link',
                hint: 'Protects readability and compliance at the same time.',
                delta: { sanity: -5, uptime: 0, calm: +12 },
                outcome: 'Legal feels heard, Marketing keeps their conversion headline, and screen readers don\'t have to recite a legal contract in an <h1>.'
            },
            {
                label: 'Paste the entire 47-word paragraph directly into the giant hero <h1>',
                hint: 'Zero friction with Legal. Maximum visual carnage.',
                delta: { sanity: -15, uptime: -10, calm: -15 },
                outcome: 'On iPhones, the headline now takes up three full scroll screens before a visitor even sees a button.'
            },
            {
                label: 'Pretend you didn\'t see the email until Monday morning',
                hint: 'Risky stealth maneuver.',
                delta: { sanity: +5, uptime: 0, calm: -30 },
                outcome: 'Launch goes live—followed at 5:04 PM by an all-caps reply-all from Legal asking why the site is live without sign-off.'
            }
        ]
    },
    {
        id: 'mysteryForm',
        time: '4:52 PM • Scene 4 of 5',
        title: 'The Silent Contact Form',
        story: 'You run a live smoke test on the new donation/contact form. It displays a cheerful green "Thank You!" message—yet zero notification email lands in the team inbox.',
        choices: [
            {
                label: 'Check the CMS entries table (leads are safe!) and fix the SMTP sender authentication',
                hint: 'Calm root-cause troubleshooting.',
                delta: { sanity: -5, uptime: +5, calm: +10 },
                outcome: 'Test entries were safely logged in the database the whole time. You update the authenticated SMTP sender and watch the test lead arrive in 4 seconds.'
            },
            {
                label: 'Install three random free form plugins on production to see if one works',
                hint: 'Plugin roulette at 4:53 PM on a Friday.',
                delta: { sanity: -25, uptime: -40, calm: -20 },
                outcome: 'Two plugins collide over jQuery and throw a crisp white PHP error screen across the checkout page.'
            },
            {
                label: 'Swap the button temporarily to a direct verified portal link while logging a P1 ticket',
                hint: 'Smart interim workaround that protects leads immediately.',
                delta: { sanity: +5, uptime: -5, calm: +5 },
                outcome: 'Zero leads lost over the weekend, leadership appreciates the clear workaround, and SMTP gets patched cleanly Monday morning.'
            }
        ]
    },
    {
        id: 'searchToggle',
        time: '4:59 PM • Scene 5 of 5',
        title: 'The Missing Semicolon & The Invisible Checkbox',
        story: 'After fixing one tiny missing semicolon that almost ate an hour of your afternoon, celebration emojis are flying in #general. As you pack up, a quiet voice asks: did anyone uncheck Discourage Search Engines and test the site search bar?',
        choices: [
            {
                label: 'Double-check Settings -> Reading, uncheck it, and submit the fresh XML sitemap',
                hint: 'Takes 45 seconds. Saves 3 months of mysterious zero-traffic panic.',
                delta: { sanity: +10, uptime: +5, calm: +10 },
                outcome: 'Sure enough, it was still checked from staging! You uncheck it, ping Search Console, and save Q2 organic traffic.'
            },
            {
                label: 'Close the laptop—future you can check Google Search Console next month',
                hint: 'Bold bet on the kindness of future you.',
                delta: { sanity: +10, uptime: -25, calm: -20 },
                outcome: 'You enjoy a lovely Friday evening, followed three weeks later by a very awkward slide titled "Why Did Organic Traffic Drop 98%?"'
            },
            {
                label: 'Run the full 10-point preflight (SSL, 301s, indexing, mobile) AND send a calm "All Clear" recap',
                hint: 'Peak Digital Strategy Lab energy.',
                delta: { sanity: +5, uptime: +10, calm: +15 },
                outcome: 'Every padlock is green, redirects resolve in one hop, and your concise 3-bullet recap earns a standing ovation in Slack.'
            }
        ]
    }
];

export function evaluateEnding(stats, flags) {
    if (flags.dnsDisaster || stats.uptime <= 25) {
        return {
            tone: 'chaos',
            badge: 'Ending 1 of 4 • Crisis Mode',
            title: 'DNS Email Apocalypse',
            summary: 'The website is technically online, though nobody can email you to congratulate you because MX records vanished into the void. On the bright side, you now have an unforgettable war story for future job interviews.',
            lesson: 'Real-World Takeaway: Never touch nameservers blindly on launch day—isolate A/CNAME web records and test backups first.'
        };
    }
    if (stats.sanity <= 25 || stats.calm <= 30) {
        return {
            tone: 'mixed',
            badge: 'Ending 2 of 4 • Bruised But Standing',
            title: 'Limped Into the Weekend',
            summary: 'The site survived Launch Friday, your energy battery is flashing red because you skipped your midday power nap, and LaTrell wants to circle back Monday morning. You made it, barely.',
            lesson: 'Real-World Takeaway: Diplomatic framing and realistic interim workarounds keep both humans and servers happy.'
        };
    }
    if (stats.sanity >= 80 && stats.uptime >= 95 && stats.calm >= 95) {
        return {
            tone: 'win',
            badge: 'Ending 3 of 4 • Legendary Run',
            title: 'Accidental Promotion',
            summary: 'Zero downtime, intact email, happy Legal, blazing-fast mobile pages, and a crystal-clear Slack wrap-up before 5:05 PM. The VP just asked if you can lead the Q3 digital roadmap too.',
            lesson: 'Real-World Takeaway: Calm checklists, plain-English communication, and proactive guardrails make complex launches look effortless.'
        };
    }
    return {
        tone: 'win',
        badge: 'Ending 4 of 4 • Solid Win',
        title: 'Survived With Your Playlist Intact',
        summary: 'You navigated 42MB photos, DNS traps, and surprise requests without breaking a sweat. You close your laptop at 5:02 PM, queue up a good record, and head straight into a peaceful DC weekend.',
        lesson: 'Real-World Takeaway: Good operations aren\'t about avoiding surprises—they are about having calm habits ready when surprises hit.'
    };
}
