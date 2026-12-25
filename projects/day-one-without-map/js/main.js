(function () {
    'use strict';
    const { mountContextStrip, onContextChange, escapeHtml, renderHabitDrawer } = window.WPOS;

    const ROLES = [
        {
            id: 'solo-webdev',
            num: 'Role 01',
            title: 'First Web Developer in a Non-Tech Dept',
            sub: 'Hired for web architecture where nobody on staff knows CMS/code.',
            craft: ['HTML/CSS/JS architecture & accessibility', 'Drupal/WordPress governance & UX craft', 'Spotting technical trade-offs & modern workarounds'],
            map: ['Who outside the department holds the Drupal admin keys', 'How web requests actually enter the team (or don’t)', 'Which legacy sites or political landmines caused past friction']
        },
        {
            id: 'solo-strategist',
            num: 'Role 02',
            title: 'Solo Digital Strategist',
            sub: 'First person hired to connect content, analytics, and campaigns.',
            craft: ['Channel strategy, SEO/AEO, and lifecycle funnels', 'Turning scattered efforts into measurable campaigns', 'Auditing software and vendor ROI'],
            map: ['Who holds budget sign-off vs. who just gives opinions', 'Which past ideas were tried and quietly abandoned', 'Where all logins, analytics properties, and vendor contracts live']
        },
        {
            id: 'solo-data',
            num: 'Role 03',
            title: 'First Data & Ops Lead',
            sub: 'Brought in to modernize manual reporting across siloed teams.',
            craft: ['Data modeling, clean dashboards, and automation', 'Separating real metrics from vanity numbers', 'Translating numbers into executive plain English'],
            map: ['Which spreadsheets different leaders treat as “sacred truth”', 'How to request database permissions across IT silos', 'Who is anxious about automation and needs a warm partner intro']
        }
    ];

    const DAYS = [
        { day: 'Day 1 · Admin Keys & Access', sw: 'keys', trap: 'Arrives ready to build—discovers external IT holds all CMS/tool keys and nobody requested access beforehand.', mapped: 'Pre-Day-1 Keys & Stakeholder Map ready on the desk, plus a warm Day-2 intro to central IT.' },
        { day: 'Day 2 · Unwritten Politics & Acronyms', sw: 'buddy', trap: 'Sits through 3 meetings full of unexplained acronyms and defensive cliques, feeling completely like an outsider.', mapped: 'Non-manager Peer Buddy walks through the plain-English glossary, real org norms, and casual coffee intros.' },
        { day: 'Day 3 · “Just Figure Out What You Should Do”', sw: 'discovery', trap: 'Manager admits “we’re not totally sure what your day-to-day looks like” and leaves them guessing in a vacuum.', mapped: '30-Day Discovery Mandate gives explicit authority to audit current systems and co-author the 30-60-90 charter.' },
        { day: 'Day 4 · The Surprise Ad-Hoc Request', sw: 'keys', trap: 'Coworker drops an urgent favor with zero context; new hire worries saying “wait” looks uncooperative.', mapped: 'Clear intake expectations & manager air cover protect discovery time from Day-4 ambushes.' },
        { day: 'Day 5 · Fear of Making a Visible Mistake', sw: 'safe', trap: 'Hesitates to ask a basic organizational question out of anxiety about being judged or mocked.', mapped: 'Explicit “Safe-Mistake Calibration” check-in normalizes early questions and turns friction into fast learning.' }
    ];

    const SWITCHES = [
        { id: 'keys', title: 'Pre-Day-1 Keys & Gatekeeper Map', desc: 'Request admin/staging permissions before start date & intro the external keyholders personally.' },
        { id: 'discovery', title: '30-Day Discovery Mandate + Co-Authored 30-60-90', desc: 'Don’t pretend to know their craft—empower the specialist to audit and co-write the technical roadmap with you.' },
        { id: 'buddy', title: 'Cultural Peer Buddy & Acronym Glossary', desc: 'Pair every new hire with a non-manager ally to decode unwritten culture and build belonging.' },
        { id: 'safe', title: 'Safe-Mistake & Calibration Norms', desc: 'Eliminate judgment anxiety with weekly 15-minute “what’s confusing or broken here?” check-ins.' }
    ];

    let activeRoleId = 'solo-webdev';
    let sw = { keys: false, discovery: false, buddy: false, safe: false };

    function renderAll() {
        const role = ROLES.find(r => r.id === activeRoleId) || ROLES[0];
        const onCount = Object.values(sw).filter(Boolean).length;

        document.getElementById('dmRoleBar').innerHTML = ROLES.map(r => `
            <button type="button" class="wp-case-btn" data-role="${r.id}" aria-pressed="${r.id === activeRoleId}">
                <span class="wp-case-num">${r.num}</span>
                <span class="wp-case-title">${escapeHtml(r.title)}</span>
                <span class="wp-case-sub">${escapeHtml(r.sub)}</span>
            </button>
        `).join('');

        document.querySelectorAll('#dmRoleBar [data-role]').forEach(btn => {
            btn.addEventListener('click', () => { activeRoleId = btn.dataset.role; renderAll(); });
        });

        document.getElementById('dmSplitBox').innerHTML = `
            <div class="dm-col is-craft">
                <span class="wp-pill">Left · Their Craft (You Don’t Need to Teach This)</span>
                <ul>${role.craft.map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
            </div>
            <div class="dm-col is-map">
                <span class="wp-pill is-accent">Right · The Org Map (ONLY Leadership Can Hand Over)</span>
                <ul>${role.map.map(m => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
            </div>
        `;

        document.getElementById('dmDayList').innerHTML = DAYS.map(d => {
            const fixed = Boolean(sw[d.sw]);
            return `
                <article class="dm-day-card ${fixed ? 'is-mapped' : 'is-trap'}">
                    <div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.2rem;">
                        <strong style="font-size:0.85rem;">${escapeHtml(d.day)}</strong>
                        <span class="wp-pill ${fixed ? 'is-good' : 'is-bad'}">${fixed ? 'Map Provided ✓' : 'Tripwire Hit'}</span>
                    </div>
                    <p style="margin:0;font-size:0.82rem;color:var(--wp-ink);">${escapeHtml(fixed ? d.mapped : d.trap)}</p>
                </article>
            `;
        }).join('');

        const rampWeeks = Math.max(3, 14 - onCount * 3);
        const belonging = Math.min(95, 24 + onCount * 18);
        const anxiety = Math.max(12, 86 - onCount * 19);

        const pill = document.getElementById('dmStatusPill');
        pill.className = 'wp-pill ' + (onCount >= 3 ? 'is-good' : (onCount >= 1 ? 'is-warn' : 'is-bad'));
        pill.textContent = onCount >= 3 ? 'Map Handed Over' : (onCount >= 1 ? 'Partial Ramp' : 'Sink or Swim');

        document.getElementById('dmKpis').innerHTML = `
            <div class="wp-kpi ${rampWeeks <= 5 ? 'is-good' : 'is-warn'}">
                <span class="wp-kpi-label">Time to First Real Win</span>
                <span class="wp-kpi-val">${rampWeeks} wks</span>
                <span class="wp-kpi-sub">${rampWeeks <= 5 ? 'Fast confident ramp' : 'Stuck waiting on access'}</span>
            </div>
            <div class="wp-kpi ${belonging >= 75 ? 'is-good' : 'is-bad'}">
                <span class="wp-kpi-label">Cultural Belonging</span>
                <span class="wp-kpi-val">${belonging}/100</span>
                <span class="wp-kpi-sub">Mistake anxiety: ${anxiety}%</span>
            </div>
        `;

        document.getElementById('dmSwitches').innerHTML = SWITCHES.map(item => {
            const on = Boolean(sw[item.id]);
            return `
                <button type="button" class="wp-switch-card ${on ? 'is-on' : ''}" data-sw="${item.id}" aria-pressed="${on}">
                    <span class="wp-switch-copy">
                        <strong>${escapeHtml(item.title)}</strong>
                        <span>${escapeHtml(item.desc)}</span>
                    </span>
                    <span class="wp-toggle-pill" aria-hidden="true"></span>
                </button>
            `;
        }).join('');

        document.querySelectorAll('#dmSwitches [data-sw]').forEach(btn => {
            btn.addEventListener('click', () => { sw[btn.dataset.sw] = !sw[btn.dataset.sw]; renderAll(); });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountContextStrip();
        onContextChange(renderAll);
        document.getElementById('dmActivateAllBtn').addEventListener('click', () => {
            const allOn = Object.values(sw).every(Boolean);
            sw = { keys: !allOn, discovery: !allOn, buddy: !allOn, safe: !allOn };
            renderAll();
        });

        renderHabitDrawer('habitDrawerMount', 'Party-of-One Onboarding & Co-Authored 30-60-90 Kit', [
            {
                title: 'Niche-Hire Pre-Flight Checklist (For Non-Technical Managers)',
                note: 'Run 10 days before a solo specialist starts.',
                body: `PARTY-OF-ONE PRE-FLIGHT CHECKLIST\n[ ] Admin/staging permissions requested for every system they touch\n[ ] Warm 15-min intro scheduled with external IT / vendor keyholders\n[ ] 1-page Org Map written: who decides what, real intake lane, & past landmines\n[ ] Non-manager Cultural Peer Buddy assigned + acronym cheat sheet shared\n[ ] Calendar hold for Day-30 Co-Authored Roadmap session (they help define the craft)`
            },
            {
                title: 'Co-Authored 30-60-90 Charter (Solo Specialist)',
                note: 'Replaces top-down guesswork with shared ownership.',
                body: `CO-AUTHORED 30-60-90 CHARTER\n• Days 1–30 (Map & Audit): Interview stakeholders, audit current tools/access, flag quick wins & hidden blockers.\n• Days 31–60 (First Visible Ship): Specialist recommends 1–2 high-leverage improvements; manager clears political/IT roadblocks.\n• Days 61–90 (Sustainable Rhythm): Lock intake lane, documentation, and quarterly growth milestones together.`
            }
        ]);

        renderAll();
    });
})();
