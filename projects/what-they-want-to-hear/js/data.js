window.ESSAY_03_DATA = {
    stages: [
        {
            id: 'raw',
            badge: 'DRAFT 01 · RAW HUMAN VOICE',
            signal: 94,
            fluff: 4,
            trust: 'High. Feels genuinely lived.',
            theme: 'editorial',
            splitMode: false,
            html: `<p>Last Tuesday we killed a dashboard nobody had opened in four months. It stung because we spent six weeks building it, yet pretending a dead tool was a strategic asset was wasting everybody's Monday.</p>
                   <p>If your team keeps polishing work that people quietly ignore, stop rewriting the slides. Ask one blunt question instead: what would actually break if we deleted this tomorrow?</p>`
        },
        {
            id: 'thesis',
            badge: 'DIAGNOSIS · A TOOL, NOT A REPLACEMENT',
            signal: 90,
            fluff: 8,
            trust: 'High. Clear point of view.',
            theme: 'editorial',
            splitMode: false,
            html: `<p>Last Tuesday we killed a dashboard nobody had opened in four months. <mark class="hl-human">Real lived detail</mark> is what anchors a reader because nobody can fake a specific Tuesday mistake.</p>
                   <p>Using AI can be completely fine when you are genuinely represented in what you prompt and create. It is a tool to sharpen your thinking, never a replacement for thinking and bringing yourself to the page.</p>`
        },
        {
            id: 'pass1',
            badge: 'PASS 01 · "MAKE IT SOUND MORE PROFESSIONAL"',
            signal: 48,
            fluff: 42,
            trust: 'Slipping — Smells Rehearsed',
            theme: 'fading',
            splitMode: false,
            html: `<p><del>Last Tuesday we killed a dashboard</del> <ins>Recently, our team sunsetted a legacy analytics initiative</ins> to better <ins>optimize operational efficiency</ins> in today's <ins>fast-paced digital landscape</ins>.</p>
                   <p>By <ins>leveraging actionable insights</ins>, organizations can <ins>elevate cross-functional alignment</ins> and focus on high-impact deliverables.</p>`
        },
        {
            id: 'pass2',
            badge: 'PASS 02 · "MAKE SURE NOBODY DISAGREES"',
            signal: 16,
            fluff: 74,
            trust: 'Hollow — Instant Scroll-Past',
            theme: 'sterile',
            splitMode: false,
            html: `<p>In an ever-evolving workplace, sunsetting tools isn't just about efficiency—<strong>it's about unlocking transformative synergy.</strong></p>
                   <p>When teams embrace a culture of intentional iteration, they don't just streamline workflows—they empower meaningful outcomes that resonate across every stakeholder group.</p>`
        },
        {
            id: 'fork',
            badge: 'THE FORK · SAME TOOL, TWO DIFFERENT POSTURES',
            signal: 92,
            fluff: 6,
            trust: 'Earned. Author is present.',
            theme: 'fork',
            splitMode: true,
            badPrompt: '“Write a LinkedIn post about killing an unused dashboard that sounds smart and executive.”',
            badOutput: '“Sunsetting legacy solutions isn’t just about cutting clutter—it’s about cultivating a resilient, value-driven culture.”',
            goodPrompt: '“Keep my Tuesday dashboard story and my blunt tone. Tighten the phrasing by twenty percent, keep my closing question, and skip every corporate buzzword.”',
            goodOutput: '“Last Tuesday we deleted a dashboard nobody had touched since August. Six weeks of work disappeared in two clicks, and Monday mornings immediately felt lighter. What on your team only survives because nobody wants to admit it is dead?”'
        }
    ],
    templates: {
        linkedin: {
            label: 'LinkedIn Launch Note',
            base: 'Excited to share that we have launched a new interactive tool designed to elevate strategic workflows and empower teams in today’s fast-paced landscape. It’s not just a project—it’s a game-changer for unlocking value.',
            detail: 'I built this over two rainy DC weekends after watching a client break their own email DNS five minutes before a major campaign.',
            stand: 'Most launch checklists fail because they read like legal disclaimers instead of showing you what actually breaks.',
            clean: 'There are no logins and no buzzwords here. Paste a domain and see what is safe to touch before you hit send.'
        },
        email: {
            label: 'Client Strategy Note',
            base: 'Hope this finds you well! In alignment with our ongoing commitment to seamless excellence, I wanted to circle back and leverage our recent learnings to optimize Q3 performance holistically—driving cross-functional synergy.',
            detail: 'Looking at last month’s numbers, sixty eight percent of readers stopped scrolling before your second chart on mobile.',
            stand: 'Cutting the report from fourteen pages down to three tight screens will beat redesigning the header every single time.',
            clean: 'Here are the two cuts I recommend making before Thursday. Reply with a quick yes or push back if I missed important context.'
        },
        pitch: {
            label: 'Creative Pitch Opener',
            base: 'We are thrilled to present a best-in-class storytelling framework that fosters deep audience resonance and drives meaningful engagement across high-impact digital touchpoints.',
            detail: 'Right now visitors have to click through four separate tabs just to understand why your work matters.',
            stand: 'One scroll driven visual story will earn more trust in ninety seconds than another twenty slide deck ever will.',
            clean: 'Let us test a single working prototype this week and let real readers tell us whether it lands.'
        }
    }
};
