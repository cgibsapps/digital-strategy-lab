export const SCENARIOS = [
    {
        id: 1,
        stakeholder: 'VP of Growth (Teams Ping — 1:15 PM)',
        title: 'Resend Today\'s Promo to All "Non-Openers" 4 Hours Later?',
        prompt: '"Our 9 AM Holiday Subscription email only showed 26% opens so far! Let\'s resend it to all 1.4 million non-openers at 2 PM to hit our daily target."',
        options: [
            {
                label: 'Send as requested — blast all 1.4M non-openers at 2 PM.',
                rep: -18, rev: +8, risk: +22,
                debrief: 'Ouch: Same-day resends annoy subscribers (especially since Apple MPP hides real opens and non-openers haven\'t even checked email after work yet). Spam complaints spiked!'
            },
            {
                label: 'Smart Compromise: Wait 48 hours, suppress anyone who clicked or purchased, and test a fresh subject line to engaged 60-day clickers only.',
                rep: +6, rev: +12, risk: -4,
                debrief: 'Textbook ESP judgment! Waiting 48 hours with a fresh angle and excluding converters captures real incremental subscriptions without burning sender reputation.'
            },
            {
                label: 'Hard No — never follow up on any promo campaign.',
                rep: +4, rev: -6, risk: -6,
                debrief: 'Safe for deliverability, though a disciplined 48-hour follow-up to engaged clickers could have captured meaningful revenue.'
            }
        ]
    },
    {
        id: 2,
        stakeholder: 'Acquisition Lead (Jira Ticket — Urgent)',
        title: 'Blast 300,000 Dormant Addresses From 2023?',
        prompt: '"We found 300,000 old sweepstakes emails from 2023 that haven\'t been emailed in 18 months. Let\'s drop them straight into Friday\'s holiday sale!"',
        options: [
            {
                label: 'Approve and include all 300k in Friday\'s main broadcast.',
                rep: -28, rev: +4, risk: +32,
                debrief: 'Danger! 18-month-old lists are packed with hard bounces and recycled spam traps. Gmail throttled your main domain right before peak holiday week.'
            },
            {
                label: 'Suppress from the main blast; run a small, throttled opt-in re-engagement wave on a separate subdomain after list-hygiene verification.',
                rep: +8, rev: +6, risk: -6,
                debrief: 'Pro move! Keeping cold lists completely isolated from your flagship sending domain protects 2M active subscribers while safely testing if any old leads still want in.'
            },
            {
                label: 'Permanently suppress all 300k unengaged contacts.',
                rep: +10, rev: 0, risk: -10,
                debrief: 'Rock-solid list hygiene — protecting your primary sending domain is worth far more than tiny clicks from an 18-month-old sweepstakes export.'
            }
        ]
    },
    {
        id: 3,
        stakeholder: 'Brand Creative Director (Slack / Teams)',
        title: 'Ship a Single 2.4MB Animated GIF as the Entire Email?',
        prompt: '"We designed a gorgeous 2.4MB full-bleed animated GIF with all the copy baked into the image — can we just drop that in and skip HTML text?"',
        options: [
            {
                label: 'Ship the 2.4MB image-only email as designed.',
                rep: -14, rev: -10, risk: +14,
                debrief: 'Image-only emails fail WCAG screen readers, trigger spam-filter heuristics, stall on cellular connections, and show a blank box in Outlook when images are blocked.'
            },
            {
                label: 'Smart Compromise: Compress the hero graphic under 200KB, keep real HTML headlines/body copy + bulletproof CTA button + alt text.',
                rep: +8, rev: +12, risk: -5,
                debrief: 'Nailed it! Live HTML text + compressed visuals load instantly on mobile, pass dark mode and accessibility checks, and convert far better.'
            },
            {
                label: 'Strip all images completely and send plain text.',
                rep: +4, rev: -4, risk: -2,
                debrief: 'Deliverability is great, though a visual storytelling brand shines brightest with compressed photography paired with clean live HTML text.'
            }
        ]
    },
    {
        id: 4,
        stakeholder: 'Expeditions Partner Team',
        title: 'Two Major Campaigns Booked for the Same Morning',
        prompt: '"We really need the 2027 Expeditions Flash Sale to go out Thursday at 8 AM — right when the Weekly Science Dispatch hits the same 480k segment."',
        options: [
            {
                label: 'Send both at 8 AM — let subscribers pick which one they want.',
                rep: -12, rev: -4, risk: +16,
                debrief: 'Inbox fatigue! Two emails from the same brand arriving minutes apart cannibalize each other\'s clicks and double unsubscribe rates.'
            },
            {
                label: 'Stagger Expeditions to Thursday 2 PM (or Friday 10 AM) and target Travel-intent clickers while suppressing recent unsubscribes.',
                rep: +7, rev: +11, risk: -6,
                debrief: 'Smart traffic control! Staggering send windows and tightening audience targeting lifts revenue per email while keeping unsubscribes low.'
            },
            {
                label: 'Cancel the Expeditions email completely.',
                rep: +2, rev: -12, risk: -2,
                debrief: 'Avoided overlap, but left high-value Expeditions demand on the table when a simple 6-hour stagger solved the conflict.'
            }
        ]
    },
    {
        id: 5,
        stakeholder: 'Analytics / Paid Media Lead',
        title: 'Peer QA Spots Missing UTM Parameters 25 Mins Before Send',
        prompt: '"Our 10 AM send is in 25 minutes and Peer QA noticed the hero CTA is missing utm_campaign and utm_content. Should we just send on time and estimate traffic later?"',
        options: [
            {
                label: 'Send on time anyway — analytics can guess email traffic from direct visits.',
                rep: -4, rev: -2, risk: +4,
                debrief: 'Broken attribution blinds future targeting! Without clean UTMs, your clicks show up as "Direct" traffic and never feed your triggered personalization segments.'
            },
            {
                label: 'Hold send 15 minutes, patch the UTM tags in HTML, re-verify link clicks in seed test, and deploy cleanly at 10:15 AM.',
                rep: +8, rev: +8, risk: -4,
                debrief: 'Exactly right. A 15-minute delay is invisible to subscribers, whereas clean UTM attribution powers accurate channel reporting and click-based retargeting.'
            },
            {
                label: 'Postpone the entire campaign until next Tuesday.',
                rep: +2, rev: -8, risk: 0,
                debrief: 'Safe, though fixing 2 UTM query strings takes 5 minutes in HTML without losing a prime send day.'
            }
        ]
    },
    {
        id: 6,
        stakeholder: 'Retention Director',
        title: 'Make the Unsubscribe Link Tiny Gray Text?',
        prompt: '"Unsubscribes ticked up 0.1% this week. Can we shrink the unsubscribe link to 8px light gray and remove the one-click header so fewer people leave?"',
        options: [
            {
                label: 'Hide the unsubscribe link to keep list size higher.',
                rep: -30, rev: -8, risk: +35,
                debrief: 'Catastrophic for deliverability! Violates Gmail/Yahoo\'s mandatory RFC 8058 one-click unsubscribe rule and forces frustrated readers to hit "Report Spam" instead.'
            },
            {
                label: 'Keep clear one-click unsubscribe AND offer a 1-click "Switch to Monthly Digest" opt-down preference center.',
                rep: +10, rev: +9, risk: -12,
                debrief: 'Best-in-class retention! Clear unsubscribe keeps spam complaints near 0%, while an opt-down option saves 30–40% of fatigued readers who still love your content.'
            },
            {
                label: 'Leave the standard unsubscribe link untouched with no preference options.',
                rep: +5, rev: +2, risk: -4,
                debrief: 'Compliant and healthy — adding an opt-down frequency choice next makes it even stronger.'
            }
        ]
    },
    {
        id: 7,
        stakeholder: 'LaTrell Jackson (20 Mins Before Send)',
        title: 'Send Anyway Even Though the First Name Merge Tag Is Broken?',
        prompt: '"A test email just went out greeting people as Hi Jordan regardless of their real name, and fixing the CSV mapping will delay the Regalata Themall send by 30 minutes. Should we just ship it?"',
        options: [
            {
                label: 'Ship it anyway. Nobody reads the greeting line.',
                rep: -22, rev: -8, risk: +26,
                debrief: 'Instant Report Spam trigger. Calling a reader by someone else\'s name screams sloppy automation and wrecks trust in under two seconds.'
            },
            {
                label: 'Hold 30 minutes, repair the merge field mapping, add a clean fallback, and retest on a live seed list.',
                rep: +10, rev: +6, risk: -8,
                debrief: 'Zero regrets. Nobody remembers a 30 minute send shift, while everyone remembers getting called the wrong name in their own inbox.'
            },
            {
                label: 'Delete the greeting line and replace the body with one giant image.',
                rep: -10, rev: -6, risk: +10,
                debrief: 'Fixing the merge tag was faster than breaking accessibility and dark mode at the same time.'
            }
        ]
    },
    {
        id: 8,
        stakeholder: 'Fundraising Director (The Doomerist Consumerist Foundation)',
        title: 'Text Only Panic Appeal vs. Photo Led Impact Letter?',
        prompt: '"Can we skip the field photos and project breakdown this week and just send a 400 word urgent fundraising note asking people to chip in before midnight?"',
        options: [
            {
                label: 'Send the vague text only panic ask with zero proof of work.',
                rep: -18, rev: -4, risk: +20,
                debrief: 'Unsubscribe city. Readers tune out any organization that asks for money without showing the actual work done or explaining exactly where the money goes.'
            },
            {
                label: 'Lead with one crisp field photo, three concrete sentences on what the team accomplished, and a clear line showing where every dollar goes.',
                rep: +12, rev: +14, risk: -10,
                debrief: 'This is why impact letters from places like National Geographic, The Nature Conservancy, and sharp local organizing groups actually get opened and read.'
            },
            {
                label: 'Skip fundraising completely for three months.',
                rep: +3, rev: -14, risk: -2,
                debrief: 'People are happy to support real work when you show them what you actually did and why they belong in it.'
            }
        ]
    }
];
