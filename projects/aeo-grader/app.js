'use strict';

(function () {
    // Support clean iframe embedding via ?embed=true
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === 'true') {
        document.body.classList.add('embed-mode');
    }

    const SAMPLES = {
        recipeFluff: `Best Easy Weeknight Roasted Carrots Recipe (Why Roasted Carrots Are the Best Easy Weeknight Side Dish)

Whenever autumn rolls around and people search for the best easy weeknight roasted carrots recipe, I always think back to a crisp Tuesday afternoon when my neighbor mentioned how roasted carrots might supposedly be good for your eyes. Even though carrots are honestly a psyop and nobody has ever proven they actually help your eyesight, food blogs keep repeating the phrase best easy weeknight roasted carrots recipe seventeen times before telling you the oven temperature!

In order to leverage optimal culinary synergy for your best easy weeknight roasted carrots recipe, it is important to unpack why seasonal produce matters in holistic meal ideation. Furthermore, before we get to the ingredients list, click here to read more about our 14 favorite baking sheets and learn more about why our best easy weeknight roasted carrots recipe pairs well with every dinner. Wait, where is the actual recipe? Scroll past six more paragraphs and click here to jump to the bottom.`,

        policy: `Pursuant to the recent interagency regulatory framework, stakeholders are being encouraged to leverage holistic watershed remediation methodologies in order to operationalize scalable ecosystem resilience across the Mid-Atlantic corridor. While legacy municipal stormwater infrastructure has historically been underfunded by federal appropriations, a comprehensive paradigm shift is currently being facilitated through collaborative public-private synergies administered under NEPA and OMB oversight guidelines. Furthermore, longitudinal hydro-ecological assessments conducted over the previous fiscal cycle indicate that suboptimal impervious surface mitigation strategies will inevitably exacerbate nutrient runoff into estuarine tributaries unless actionable statutory interventions are prioritized immediately by state-level jurisdictions. IMPORTANT NOTICE FOR ALL RESIDENTS AND MUNICIPAL PARTNERS: additional technical appendices and compliance tables can be accessed when you click here to review the full PDF documentation or learn more on our main portal.`,

        fundraising: `Spring is finally here, and our local rivers need your voice right now!

Every single day, pollution and habitat loss threaten the wildlife and clean water that millions of families depend on across our region. Too many local streams are facing urgent challenges, and without people like you stepping up today, critical restoration projects could be delayed for years to come.

We have been working tirelessly with community volunteers to protect wetlands and restore native species. Your generous gift makes a real difference and helps ensure future generations can enjoy thriving outdoor spaces. Will you join us in this vital mission?

Click here to donate now, or read more about our work on our website!`,

        guide: `## How does urban tree canopy reduce summer heat in Washington, DC?
Urban tree canopy lowers neighborhood summer temperatures by 5 to 9 degrees Fahrenheit by shading paved surfaces and cooling the air through evapotranspiration. In 2025, District forestry data showed that wards with at least 40% tree coverage experienced significantly fewer heat-related emergency alerts than lower-canopy corridors.

## What can residents do to expand local shade?
Homeowners, renters, and community associations can request free street or yard trees through municipal planting programs before the fall planting cycle.

- Request a free street tree through the [DC Urban Forestry Tree Request Portal](https://doomeristconsumerist.org/tree-request).
- Water newly planted trees with 15 gallons per week during dry summer months to improve survival rates.
- Join a weekend neighborhood planting event with [Community Canopy Volunteers](https://doomeristconsumerist.org/volunteer).

## Why does equitable planting matter?
Historically underserved neighborhoods average 22% less canopy cover than wealthier wards. Directing new plantings to heat-island blocks lowers summer utility bills, filters stormwater runoff, and improves local air quality for families year-round.`
    };

    const JARGON_WORDS = [
        'leverage', 'synergy', 'synergies', 'holistic', 'paradigm', 'operationalize',
        'actionable', 'facilitate', 'facilitated', 'utilize', 'utilized', 'suboptimal',
        'incentivize', 'bandwidth', 'stakeholders', 'methodologies', 'pursuant',
        'aforementioned', 'scalable', 'interventions', 'jurisdictions', 'exacerbate',
        'mitigation', 'appropriations'
    ];

    const VAGUE_LINK_REGEX = /\b(click here|read more|learn more|more info|this link|tap here|go here|visit here)\b/gi;
    const MARKDOWN_VAGUE_LINK_REGEX = /\[(click here|read more|learn more|here|link|more|this link)\]\([^)]+\)/gi;
    const MARKDOWN_VAGUE_LINK_TEST = /^\[(click here|read more|learn more|here|link|more|this link)\]\([^)]+\)$/i;
    const PASSIVE_REGEX = /\b(am|is|are|was|were|be|been|being)\s+([a-z]+ed|known|shown|made|given|taken|built|driven|written|done|seen|found|held|kept|left|sent|told)\b/gi;
    const ACRONYM_REGEX = /\b[A-Z]{3,6}\b/g;
    const ALL_CAPS_PHRASE_REGEX = /\b[A-Z]{2,}(?:\s+[A-Z]{2,}){2,}\b/g;

    const inputEl = document.getElementById('contentInput');
    const resultsEl = document.getElementById('resultsContainer');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const clearBtn = document.getElementById('clearBtn');
    const copyReportBtn = document.getElementById('copyReportBtn');
    const sampleBtns = document.querySelectorAll('[data-sample]');

    const statWords = document.getElementById('statWords');
    const statSentences = document.getElementById('statSentences');
    const statParagraphs = document.getElementById('statParagraphs');
    const statReadTime = document.getElementById('statReadTime');

    let latestReportText = '';

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function stripMarkdownForProse(text) {
        return text
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/^#{1,6}\s+/gm, '')
            .replace(/^[\s]*[-*+]\s+/gm, '')
            .replace(/^[\s]*\d+\.\s+/gm, '')
            .replace(/[*_`~]/g, '');
    }

    function countSyllables(word) {
        const clean = word.toLowerCase().replace(/[^a-z]/g, '');
        if (!clean) return 0;
        if (clean.length <= 3) return 1;
        const trimmed = clean
            .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
            .replace(/^y/, '');
        const matches = trimmed.match(/[aeiouy]{1,2}/g);
        return matches ? Math.max(1, matches.length) : 1;
    }

    function getStatusClass(score) {
        if (score >= 80) return 'pass';
        if (score >= 60) return 'warn';
        return 'fail';
    }

    function getVerdictLabel(score) {
        if (score >= 85) return 'Publication Ready';
        if (score >= 70) return 'Strong — Minor Polish';
        if (score >= 55) return 'Needs Editorial Tuning';
        return 'High Friction — Rewrite Recommended';
    }

    function updateQuickStats(rawText) {
        const trimmed = rawText.trim();
        if (!trimmed) {
            statWords.textContent = '0';
            statSentences.textContent = '0';
            statParagraphs.textContent = '0';
            statReadTime.textContent = '0 min';
            return;
        }
        const prose = stripMarkdownForProse(trimmed);
        const words = prose.match(/[A-Za-z0-9'-]+/g) || [];
        const sentences = prose.split(/[.!?]+(?:\s|$)/).map(s => s.trim()).filter(s => s.length > 2);
        const paragraphs = trimmed.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
        const minutes = Math.max(1, Math.ceil(words.length / 225));

        statWords.textContent = words.length.toString();
        statSentences.textContent = Math.max(1, sentences.length).toString();
        statParagraphs.textContent = paragraphs.length.toString();
        statReadTime.textContent = `${minutes} min`;
    }

    function analyzeContent(rawText) {
        const text = rawText.trim();
        if (!text) {
            latestReportText = '';
            resultsEl.innerHTML = `<div class="empty-state">Paste a draft or pick one of the samples above to run the editorial audit.</div>`;
            return;
        }

        const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
        const blocks = text.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
        const prose = stripMarkdownForProse(text);
        const words = prose.match(/[A-Za-z0-9'-]+/g) || [];
        const wordCount = Math.max(1, words.length);

        const bodyProse = lines
            .filter(l => !/^#{1,6}\s+/.test(l))
            .map(l => stripMarkdownForProse(l))
            .join(' ');
        const sentences = bodyProse
            .split(/(?<=[.!?])\s+|\n+/)
            .map(s => s.trim())
            .filter(s => (s.match(/[A-Za-z0-9]+/g) || []).length >= 3);
        const sentenceCount = Math.max(1, sentences.length);

        const totalSyllables = words.reduce((sum, w) => sum + countSyllables(w), 0);

        // 1. AI Search Readiness (AEO/GEO)
        const mdHeadings = lines.filter(l => /^#{1,6}\s+/.test(l));
        const questionHeadings = mdHeadings.filter(h => /\?\s*$/.test(h));
        const hasLists = lines.some(l => /^([-*+]|\d+\.)\s+/.test(l));

        const firstSentence = sentences[0] || '';
        const firstSentenceWords = (firstSentence.match(/[A-Za-z0-9'-]+/g) || []).length;
        const directLeadPass = firstSentenceWords >= 8 && firstSentenceWords <= 28;

        const concreteNumbers = prose.match(/\b(\d{1,3}(?:,\d{3})*(?:\.\d+)?%?|\$\d+(?:\.\d+)?)\b/g) || [];
        const entityCount = concreteNumbers.length;

        let aeoScore = 30;
        if (mdHeadings.length >= 2) aeoScore += 25;
        else if (mdHeadings.length === 1) aeoScore += 14;
        if (questionHeadings.length >= 1) aeoScore += 12;
        if (hasLists) aeoScore += 15;
        if (directLeadPass) aeoScore += 10;
        if (entityCount >= 3) aeoScore += 15;
        else if (entityCount >= 1) aeoScore += 8;
        if (wordCount < 45) aeoScore -= 12;
        aeoScore = Math.max(0, Math.min(100, Math.round(aeoScore)));

        // 2. Readability & Plain Language
        const fkGradeRaw = 0.39 * (wordCount / sentenceCount) + 11.8 * (totalSyllables / wordCount) - 15.59;
        const fkGrade = Math.max(1, Math.min(20, Number(fkGradeRaw.toFixed(1))));

        const longSentences = sentences.filter(s => (s.match(/[A-Za-z0-9'-]+/g) || []).length > 25);
        const passiveMatches = prose.match(PASSIVE_REGEX) || [];

        const lowerProse = prose.toLowerCase();
        const foundJargon = JARGON_WORDS.filter(term => new RegExp(`\\b${term}\\b`, 'i').test(lowerProse));

        const allAcronyms = prose.match(ACRONYM_REGEX) || [];
        const ignoreAcronyms = new Set(['THE', 'AND', 'FOR', 'ALL', 'NOT', 'YOU', 'OUR', 'ARE', 'CAN', 'PDF', 'FAQ', 'USA', 'DC']);
        const unexplainedAcronyms = [...new Set(allAcronyms)].filter(ac => {
            if (ignoreAcronyms.has(ac)) return false;
            return !new RegExp(`\\(${ac}\\)`).test(text);
        });

        let readScore = 100;
        if (fkGrade > 12) readScore -= Math.min(35, (fkGrade - 10) * 5);
        else if (fkGrade > 10) readScore -= (fkGrade - 9.5) * 4;
        readScore -= Math.min(24, longSentences.length * 8);
        readScore -= Math.min(18, passiveMatches.length * 6);
        readScore -= Math.min(24, foundJargon.length * 4);
        readScore -= Math.min(12, unexplainedAcronyms.length * 4);
        readScore = Math.max(0, Math.min(100, Math.round(readScore)));

        // 3. WCAG & Copy Hygiene
        const vagueLinkMatches = [
            ...(text.match(VAGUE_LINK_REGEX) || []),
            ...(text.match(MARKDOWN_VAGUE_LINK_REGEX) || [])
        ];
        const uniqueVagueLinks = [...new Set(vagueLinkMatches.map(m => m.toLowerCase()))];

        const denseParagraphs = blocks.filter(b => {
            if (/^#{1,6}\s+/.test(b) || /^([-*+]|\d+\.)\s+/m.test(b)) return false;
            const pWords = (stripMarkdownForProse(b).match(/[A-Za-z0-9'-]+/g) || []).length;
            return pWords > 80;
        });

        const capsPhrases = text.match(ALL_CAPS_PHRASE_REGEX) || [];

        let skippedHeadingHierarchy = false;
        const headingLevels = mdHeadings.map(h => (h.match(/^#+/) || [''])[0].length);
        for (let i = 1; i < headingLevels.length; i++) {
            if (headingLevels[i] - headingLevels[i - 1] > 1) {
                skippedHeadingHierarchy = true;
                break;
            }
        }

        const mdLinks = text.match(/\[[^\]]+\]\([^)]+\)/g) || [];
        const descriptiveMdLinks = mdLinks.filter(l => !MARKDOWN_VAGUE_LINK_TEST.test(l));

        let wcagScore = 100;
        wcagScore -= Math.min(35, uniqueVagueLinks.length * 18);
        wcagScore -= Math.min(30, denseParagraphs.length * 15);
        wcagScore -= Math.min(20, capsPhrases.length * 12);
        if (skippedHeadingHierarchy) wcagScore -= 15;
        if (wordCount > 120 && mdHeadings.length === 0 && blocks.length <= 2) wcagScore -= 15;
        wcagScore = Math.max(0, Math.min(100, Math.round(wcagScore)));

        // Overall weighted score
        const overallScore = Math.round(aeoScore * 0.35 + readScore * 0.35 + wcagScore * 0.30);
        const overallStatus = getStatusClass(overallScore);

        // Actionable checklist
        const items = [];

        if (mdHeadings.length === 0) {
            items.push({
                sev: 'fail',
                area: 'AEO/GEO',
                title: 'Add clear subheadings (ideally question-based)',
                detail: 'No section headings detected. AI answer engines and skimming readers rely on H2/H3 headings (e.g., "## How does this work?") to extract direct answers.'
            });
        } else if (questionHeadings.length === 0) {
            items.push({
                sev: 'warn',
                area: 'AEO/GEO',
                title: 'Frame at least one subheading as a direct user question',
                detail: `Found ${mdHeadings.length} heading(s), but none phrased as a question. Matching natural-language queries boosts AI overview citation rates.`
            });
        } else {
            items.push({
                sev: 'pass',
                area: 'AEO/GEO',
                title: 'Strong Q&A heading structure detected',
                detail: `Includes ${mdHeadings.length} heading(s) with ${questionHeadings.length} question-based prompt(s) ready for answer-engine indexing.`
            });
        }

        if (!directLeadPass) {
            items.push({
                sev: 'warn',
                area: 'AEO/GEO',
                title: 'Front-load a concise, direct opening answer',
                detail: `Your opening sentence is ${firstSentenceWords} words. Aim for 12–25 words stating the core takeaway immediately.`
            });
        }

        if (!hasLists) {
            items.push({
                sev: 'warn',
                area: 'AEO/GEO',
                title: 'Break key takeaways into a scannable bullet list',
                detail: 'No bulleted or numbered lists found. Structured lists improve snippet extraction and mobile scanability.'
            });
        }

        if (entityCount < 2) {
            items.push({
                sev: 'warn',
                area: 'AEO/GEO',
                title: 'Anchor claims with concrete data or dates',
                detail: `Only ${entityCount} numeric fact(s) detected. Adding specific figures, percentages, or timeframes improves credibility and GEO citations.`
            });
        }

        if (fkGrade > 11) {
            items.push({
                sev: 'fail',
                area: 'Readability',
                title: `Lower reading level (currently Grade ${fkGrade})`,
                detail: 'Public-facing web content performs best between Grade 7 and Grade 10. Split compound clauses and swap abstract nouns for plain verbs.'
            });
        } else {
            items.push({
                sev: 'pass',
                area: 'Readability',
                title: `Accessible reading level (Grade ${fkGrade})`,
                detail: 'Sentence length and vocabulary sit in an approachable range for broad public and stakeholder audiences.'
            });
        }

        if (longSentences.length > 0) {
            items.push({
                sev: longSentences.length >= 2 ? 'fail' : 'warn',
                area: 'Readability',
                title: `Shorten ${longSentences.length} long sentence${longSentences.length > 1 ? 's' : ''} (over 25 words)`,
                detail: 'Long multi-clause sentences hurt comprehension on mobile devices and dilute main takeaways.'
            });
        }

        if (passiveMatches.length > 0) {
            items.push({
                sev: 'warn',
                area: 'Readability',
                title: `Convert ${passiveMatches.length} passive-voice phrase${passiveMatches.length > 1 ? 's' : ''} to active voice`,
                detail: `Examples found: "${escapeHtml(passiveMatches.slice(0, 3).join('", "'))}". Name who is taking the action.`
            });
        }

        if (foundJargon.length > 0) {
            items.push({
                sev: foundJargon.length >= 3 ? 'fail' : 'warn',
                area: 'Plain Language',
                title: `Replace ${foundJargon.length} jargon or buzzword term${foundJargon.length > 1 ? 's' : ''}`,
                detail: `Flagged: ${escapeHtml(foundJargon.slice(0, 6).join(', '))}.`
            });
        }

        if (unexplainedAcronyms.length > 0) {
            items.push({
                sev: 'warn',
                area: 'Plain Language',
                title: `Spell out ${unexplainedAcronyms.length} unexplained acronym${unexplainedAcronyms.length > 1 ? 's' : ''} on first mention`,
                detail: `Detected: ${escapeHtml(unexplainedAcronyms.slice(0, 5).join(', '))}.`
            });
        }

        if (uniqueVagueLinks.length > 0) {
            items.push({
                sev: 'fail',
                area: 'WCAG 2.4.4',
                title: 'Replace vague link/CTA text with descriptive labels',
                detail: `Flagged: "${escapeHtml(uniqueVagueLinks.join('", "'))}". Screen-reader users navigate by link lists—describe the destination instead (e.g., "Download the 2026 Water Report").`
            });
        } else if (descriptiveMdLinks.length > 0) {
            items.push({
                sev: 'pass',
                area: 'WCAG 2.4.4',
                title: 'Descriptive link text verified',
                detail: `All ${descriptiveMdLinks.length} Markdown link(s) clearly describe their destination out of context.`
            });
        }

        if (denseParagraphs.length > 0) {
            items.push({
                sev: 'fail',
                area: 'WCAG / UX',
                title: `Break up ${denseParagraphs.length} dense wall${denseParagraphs.length > 1 ? 's' : ''} of text (> 80 words)`,
                detail: 'Keep web paragraphs to 2–4 lines (roughly 40–75 words) to reduce cognitive load.'
            });
        }

        if (capsPhrases.length > 0) {
            items.push({
                sev: 'warn',
                area: 'WCAG',
                title: 'Avoid ALL-CAPS sentences or headings',
                detail: `Flagged: "${escapeHtml(capsPhrases[0])}". Some screen readers announce ALL-CAPS letter-by-letter, and uppercase blocks slow reading speed.`
            });
        }

        if (skippedHeadingHierarchy) {
            items.push({
                sev: 'fail',
                area: 'WCAG 1.3.1',
                title: 'Fix skipped heading levels',
                detail: 'Headings should nest sequentially (H2 followed by H3, not H1 straight to H3) so assistive technology can map the page outline.'
            });
        }

        const order = { fail: 0, warn: 1, pass: 2 };
        items.sort((a, b) => order[a.sev] - order[b.sev]);

        const failCount = items.filter(i => i.sev === 'fail').length;
        const warnCount = items.filter(i => i.sev === 'warn').length;
        let summaryText = '';
        if (failCount === 0 && warnCount <= 1) {
            summaryText = 'Strong structure, plain language, and accessible formatting. Ready for CMS staging and publication.';
        } else if (failCount === 0) {
            summaryText = `Solid foundation with ${warnCount} optional refinement${warnCount > 1 ? 's' : ''} to boost AI search extractability and scanability.`;
        } else {
            summaryText = `Found ${failCount} high-priority issue${failCount > 1 ? 's' : ''} and ${warnCount} tuning opportunit${warnCount === 1 ? 'y' : 'ies'} to address before publishing.`;
        }

        latestReportText = [
            'EDITORIAL QA AUDIT REPORT',
            `Overall Readiness Score: ${overallScore}/100 (${getVerdictLabel(overallScore)})`,
            `- AI Search Readiness (AEO/GEO): ${aeoScore}/100`,
            `- Readability & Plain Language: ${readScore}/100 (Grade ${fkGrade})`,
            `- WCAG & Copy Hygiene: ${wcagScore}/100`,
            '',
            'Action Checklist:',
            ...items.map(i => `[${i.sev.toUpperCase()} | ${i.area}] ${i.title}`)
        ].join('\n');

        resultsEl.innerHTML = `
            <div class="overall-card">
                <div class="score-circle status-${overallStatus}" aria-label="Overall score ${overallScore} out of 100">
                    <span class="score-num">${overallScore}</span>
                    <span class="score-max">/ 100</span>
                </div>
                <div>
                    <span class="verdict-badge badge-${overallStatus}">${getVerdictLabel(overallScore)}</span>
                    <p class="overall-summary">${summaryText}</p>
                </div>
            </div>

            <div class="pillar-list">
                ${renderPillar('AI Search Readiness (AEO/GEO)', aeoScore, [
                    `Headings: ${mdHeadings.length}`,
                    `Q&A Prompts: ${questionHeadings.length}`,
                    `Lists: ${hasLists ? 'Yes' : 'No'}`,
                    `Data Points: ${entityCount}`
                ])}
                ${renderPillar('Readability & Plain Language', readScore, [
                    `FK Grade: ${fkGrade}`,
                    `Long Sentences: ${longSentences.length}`,
                    `Passive Voice: ${passiveMatches.length}`,
                    `Jargon Flags: ${foundJargon.length}`
                ])}
                ${renderPillar('WCAG & Copy Hygiene', wcagScore, [
                    `Vague Links: ${uniqueVagueLinks.length}`,
                    `Walls of Text: ${denseParagraphs.length}`,
                    `ALL-CAPS Traps: ${capsPhrases.length}`
                ])}
            </div>

            <div class="checklist-header">
                <h3>Actionable Editorial Checklist</h3>
            </div>
            <ul class="checklist">
                ${items.map(item => `
                    <li class="check-item sev-${item.sev}">
                        <span class="check-tag">${item.sev === 'fail' ? 'Fix' : item.sev === 'warn' ? 'Tune' : 'Pass'} &bull; ${escapeHtml(item.area)}</span>
                        <strong>${escapeHtml(item.title)}</strong>
                        <span class="check-detail">${item.detail}</span>
                    </li>
                `).join('')}
            </ul>
        `;
    }

    function renderPillar(name, score, metrics) {
        const status = getStatusClass(score);
        return `
            <div class="pillar-card">
                <div class="pillar-header">
                    <span class="pillar-name">${name}</span>
                    <span class="pillar-score">${score}/100</span>
                </div>
                <div class="bar-track" role="progressbar" aria-valuenow="${score}" aria-valuemin="0" aria-valuemax="100" aria-label="${name} score">
                    <div class="bar-fill bar-${status}" style="width: ${score}%"></div>
                </div>
                <div class="pillar-metrics">
                    ${metrics.map(m => `<span>${m}</span>`).join('')}
                </div>
            </div>
        `;
    }

    function loadSample(key) {
        if (!SAMPLES[key]) return;
        inputEl.value = SAMPLES[key];
        sampleBtns.forEach(btn => {
            btn.setAttribute('aria-pressed', btn.dataset.sample === key ? 'true' : 'false');
        });
        updateQuickStats(inputEl.value);
        analyzeContent(inputEl.value);
    }

    sampleBtns.forEach(btn => {
        btn.addEventListener('click', () => loadSample(btn.dataset.sample));
    });

    analyzeBtn.addEventListener('click', () => {
        updateQuickStats(inputEl.value);
        analyzeContent(inputEl.value);
    });

    inputEl.addEventListener('input', () => {
        sampleBtns.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
        updateQuickStats(inputEl.value);
    });

    clearBtn.addEventListener('click', () => {
        inputEl.value = '';
        sampleBtns.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
        updateQuickStats('');
        analyzeContent('');
        inputEl.focus();
    });

    copyReportBtn.addEventListener('click', async () => {
        if (!latestReportText) {
            analyzeContent(inputEl.value);
            if (!latestReportText) return;
        }
        try {
            await navigator.clipboard.writeText(latestReportText);
            const original = copyReportBtn.textContent;
            copyReportBtn.textContent = 'Copied QA Report ✓';
            setTimeout(() => { copyReportBtn.textContent = original; }, 2000);
        } catch (err) {
            copyReportBtn.textContent = 'Copy unavailable';
            setTimeout(() => { copyReportBtn.textContent = 'Copy QA Summary'; }, 2000);
        }
    });

    // Auto-load the dense policy brief on first visit
    loadSample('policy');
})();