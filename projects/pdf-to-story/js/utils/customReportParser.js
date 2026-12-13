import { escapeHtml } from './helpers.js';

export const SAMPLE_CUSTOM_REPORT = {
    title: '2026 Mid-Atlantic Transit & Clean Commute Annual Report',
    text: `## Executive Summary
Across 14 regional transit corridors in 2026, ridership grew 18.4% year-over-year after off-peak rail frequencies doubled from every 20 minutes to every 10 minutes. Over $420 million in household fuel and parking costs were saved by commuters switching from single-occupancy cars to electric rail and bus rapid transit.

## Key Regional Findings
Morning rush-hour delays fell by 31% on lines with dedicated bus lanes. Nearly 64% of riders surveyed in March 2026 cited predictable 10-minute headways as more important than new station amenities. Municipalities that added covered bike lockers saw last-mile station access climb 27% within 9 months.

## Funding & 2027 Capital Priorities
State and federal grants covered $185 million of zero-emission fleet upgrades, cutting regional transit tailpipe emissions by 42,000 metric tons of CO2 annually. Expanding late-night service past 11:30 PM for shift workers remains the top unmet priority heading into FY 2027.`
};

// ============================================================================
// 1. Garbled PDF Font / Broken ToUnicode CMap Detection & Text Sanitization
// ============================================================================
const COMMON_ENGLISH = new Set([
    'the', 'and', 'for', 'that', 'with', 'this', 'from', 'our', 'are', 'was',
    'were', 'have', 'has', 'had', 'will', 'their', 'which', 'been', 'into',
    'more', 'also', 'over', 'year', 'new', 'all', 'not', 'but', 'can', 'about',
    'through', 'including', 'these', 'such', 'other', 'than', 'who', 'its',
    'they', 'we', 'in', 'of', 'to', 'on', 'at', 'as', 'by', 'is', 'be', 'or', 'an'
]);

const MINOR_TITLE_WORDS = new Set([
    'a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'from',
    'by', 'of', 'in', 'with', 'our', 'your', 'its', 'as', 'into', 'over', 'through'
]);

export function isGarbledText(text = '') {
    const str = String(text || '');
    if (str.trim().length < 18) return false;

    // 1. Raw ASCII control characters (except \n, \r, \t) or Unicode replacement chars
    const ctrlMatches = str.match(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFD]/g) || [];
    if (ctrlMatches.length >= 3 || (ctrlMatches.length / str.length) > 0.01) {
        return true;
    }

    // 2. High density of non-prose encoding noise (~ ` ^ \ < > { } [ ] = ;)
    const encodingNoise = str.match(/[~`^\\<>{}\[\]=;]/g) || [];
    if (str.length >= 40 && (encodingNoise.length / str.length) > 0.035) {
        return true;
    }

    // 3. Word-level readability: catches shifted CMap glyphs like "$J;C", "!EHC", "EBKC8?7", "9EDJ7?D;:"
    const tokens = str.trim().split(/\s+/).filter(Boolean);
    if (tokens.length >= 12) {
        let readableWords = 0;
        let stopwordHits = 0;
        let mangledTokens = 0;

        for (const tok of tokens) {
            const clean = tok.replace(/^[("'“‘•\-–—]+|[)"'”’.,:;!?]+$/g, '');
            if (!clean) continue;
            if (/^[A-Za-z][a-zA-Z'’-]*$/.test(clean) && /[aeiouyAEIOUY]/.test(clean)) {
                readableWords += 1;
                if (COMMON_ENGLISH.has(clean.toLowerCase())) stopwordHits += 1;
            } else if (/^\$?\d[\d,.%$+-]*$/.test(clean)) {
                readableWords += 1;
            } else if (
                /[A-Za-z][;?!<>^$=][A-Za-z0-9]/.test(clean) ||
                /[;?!<>^$=][A-Za-z]{2,}/.test(clean) ||
                /[a-zA-Z]\d+[a-zA-Z]/.test(clean)
            ) {
                mangledTokens += 1;
            }
        }

        const readableRatio = readableWords / tokens.length;
        const mangledRatio = mangledTokens / tokens.length;
        if (mangledRatio > 0.07 || readableRatio < 0.54) {
            return true;
        }
        if (tokens.length >= 25 && (stopwordHits / tokens.length) < 0.04) {
            return true;
        }
    }

    return false;
}

export function stripControlChars(str = '') {
    return String(str || '')
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFD]+/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
}

// ============================================================================
// 2. Regulatory Filing / SEC Form 10-K / Legal Boilerplate Detection
// ============================================================================
const SINGLE_HIT_BOILERPLATE = [
    /^form\s+10-[kq]\s*$/i,
    /^table\s+of\s+contents\s*$/i,
    /^creative\s+direction\s+and\s+design\s*:/i,
    /united\s+states\s+securities\s+and\s+exchange\s+commission/i,
    /\bsecurities\s+exchange\s+act\s+of\s+1934\b/i,
    /\bindicate\s+by\s+check\s+mark\b/i
];

const MULTI_HIT_REGULATORY = [
    /\bform\s+10-[kq]\b/i,
    /\bform\s+8-k\b/i,
    /\bcommission\s+file\s+number\b/i,
    /\bexact\s+name\s+of\s+registrant\b/i,
    /\bi\.r\.s\.\s+employer\s+identification\b/i,
    /\bwell-known\s+seasoned\s+issuer\b/i,
    /\blarge\s+accelerated\s+filer\b/i,
    /\bsarbanes-oxley\s+act\b/i,
    /\bprivate\s+(?:securities\s+)?litigation\s+reform\s+act\b/i,
    /\bcautionary\s+note\s+regarding\s+forward-looking\b/i,
    /\bpursuant\s+to\s+section\s+13\s+or\s+15\(d\)/i,
    /\bincorporates?\s+by\s+reference\s+portions?\s+of\b/i
];

export function isRegulatoryBoilerplate(text = '') {
    const str = String(text || '').trim();
    if (!str) return true;
    for (const rx of SINGLE_HIT_BOILERPLATE) {
        if (rx.test(str)) return true;
    }
    let hits = 0;
    for (const rx of MULTI_HIT_REGULATORY) {
        if (rx.test(str)) hits += 1;
    }
    if (hits >= 2) return true;
    const checkboxes = (str.match(/[☒☐□☑]/g) || []).length;
    if (checkboxes >= 3) return true;
    return false;
}

function isRunningHeaderOrFooter(line = '') {
    const l = line.trim();
    if (!l) return true;
    if (/^\d{1,3}$/.test(l)) return true;
    if (/^page\s+\d+(\s+of\s+\d+)?$/i.test(l)) return true;
    if (/^\d{1,3}\s*\|\s*.{5,80}$/.test(l) || /^.{5,80}\s*\|\s*\d{1,3}$/.test(l)) return true;
    if (/^(before|after)(\s+(before|after))+$/i.test(l)) return true;
    if (/^unless\s+otherwise\s+noted,\s+all\s+data\s+herein/i.test(l)) return true;
    if (/^\d+\s+(based\s+on|for\s+the\s+description|includes?\s+properties|reflects?\s+|data\s+as\s+of)/i.test(l)) return true;
    if (/\(rendering\)\s*$/i.test(l) && l.length < 75) return true;
    return false;
}

// ============================================================================
// 3. Typography- & Title-Case-Aware PDF.js Extraction (Local in Browser)
// ============================================================================
function reconstructPageLines(textItems = []) {
    const rawItems = textItems
        .filter(it => it && typeof it.str === 'string' && it.str.trim().length > 0)
        .map(it => {
            const tr = Array.isArray(it.transform) ? it.transform : [10, 0, 0, 10, 0, 0];
            const size = Math.max(Math.abs(tr[0] || 0), Math.abs(tr[3] || 0), Number(it.height) || 0);
            const x = Number(tr[4]) || 0;
            const y = Number(tr[5]) || 0;
            return { str: it.str, size, x, y, hasEOL: Boolean(it.hasEOL) };
        });

    if (!rawItems.length) return { lines: [], medianSize: 10 };

    const sizes = rawItems.map(it => Math.round(it.size * 2) / 2).filter(s => s > 2).sort((a, b) => a - b);
    const medianSize = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 10;

    const lines = [];
    for (const it of rawItems) {
        const last = lines[lines.length - 1];
        if (last && Math.abs(last.y - it.y) <= Math.max(3.5, medianSize * 0.45) && !last.ended) {
            last.text = last.text.endsWith('-')
                ? last.text.slice(0, -1) + it.str.trimStart()
                : `${last.text} ${it.str.trim()}`;
            last.maxSize = Math.max(last.maxSize, it.size);
            last.ended = it.hasEOL;
        } else {
            lines.push({ y: it.y, maxSize: it.size, text: it.str.trim(), ended: it.hasEOL });
        }
    }

    return { lines, medianSize };
}

function isTitleCaseHeading(text) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.length > 8) return false;
    if (!/^[A-Z]/.test(words[0])) return false; // Must start with capital letter
    const lastWord = words[words.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (MINOR_TITLE_WORDS.has(lastWord)) return false; // Never ends in dangling preposition/article ("of", "for", "the")

    let contentWords = 0;
    let capitalizedContent = 0;
    for (const w of words) {
        const clean = w.replace(/[^A-Za-z0-9-]/g, '');
        if (!clean) continue;
        if (MINOR_TITLE_WORDS.has(clean.toLowerCase())) continue;
        contentWords += 1;
        if (/^[A-Z0-9]/.test(clean)) capitalizedContent += 1;
    }
    return contentWords >= 2 && (capitalizedContent / contentWords) >= 0.78;
}

function isCleanVisualHeading(lineText, maxSize, medianSize) {
    const t = lineText.trim();
    if (t.length < 6 || t.length > 62) return false;
    if (maxSize < medianSize * 1.32) return false;
    if (/[.!?,;:”"'-]$/.test(t)) return false; // Skip sentences, pull quotes, hyphenated wraps, salutations
    if (/^[“"'\d$%]/.test(t)) return false; // Skip big stat callouts or pull quotes
    if (/^(million|billion|before|after|new york|san francisco|boston|washington|portfolio leased|leased 20)/i.test(t)) return false;
    if (isRunningHeaderOrFooter(t)) return false;
    return isTitleCaseHeading(t);
}

export async function extractPdfFileText(file) {
    if (!file) throw new Error('No file selected.');
    const name = file.name || 'Uploaded Report';

    if (name.toLowerCase().endsWith('.txt') || name.toLowerCase().endsWith('.md')) {
        const text = await file.text();
        return {
            title: name.replace(/\.(txt|md)$/i, ''),
            fileName: name,
            text,
            pageCount: 1,
            pdfDoc: null,
            extractionMeta: { scannedPages: 1, usablePages: 1, skippedGarbled: 0, skippedRegulatory: 0 }
        };
    }

    if (typeof window.pdfjsLib === 'undefined') {
        throw new Error('PDF.js library did not load (check internet connection) — you can still paste text directly below.');
    }

    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const maxPages = Math.min(pdf.numPages, 30);

    const usablePageBlocks = [];
    let skippedGarbled = 0;
    let skippedRegulatory = 0;
    let hitRegulatoryAppendix = false;

    for (let p = 1; p <= maxPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const { lines, medianSize } = reconstructPageLines(content.items || []);
        const rawPageText = lines.map(l => l.text).join('\n').trim();
        if (!rawPageText) continue;

        if (isGarbledText(rawPageText)) {
            skippedGarbled += 1;
            continue;
        }

        if (isRegulatoryBoilerplate(rawPageText)) {
            skippedRegulatory += 1;
            if (usablePageBlocks.length >= 3 && /\bform\s+10-[kq]\b|securities\s+and\s+exchange\s+commission/i.test(rawPageText)) {
                hitRegulatoryAppendix = true;
            }
            continue;
        }

        if (hitRegulatoryAppendix) {
            skippedRegulatory += 1;
            continue;
        }

        const formattedLines = [];
        for (const l of lines) {
            const clean = stripControlChars(l.text);
            if (!clean || isRunningHeaderOrFooter(clean) || isGarbledText(clean)) continue;
            if (isCleanVisualHeading(clean, l.maxSize, medianSize)) {
                formattedLines.push(`\n## ${clean}\n`);
            } else {
                formattedLines.push(clean);
            }
        }

        const pageBlock = formattedLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
        if (pageBlock.length >= 60) {
            usablePageBlocks.push(pageBlock);
        }
    }

    if (!usablePageBlocks.length) {
        throw new Error('This PDF contains mostly unreadable/broken font encodings or scanned images with no extractable text layer. Try pasting the readable text directly below.');
    }

    return {
        title: name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '),
        fileName: name,
        text: usablePageBlocks.join('\n\n'),
        pageCount: pdf.numPages,
        pdfDoc: pdf,
        extractionMeta: {
            scannedPages: maxPages,
            usablePages: usablePageBlocks.length,
            skippedGarbled,
            skippedRegulatory
        }
    };
}

// ============================================================================
// 4. Content-Aware Chapter Discovery & Plain-Language Distillation
// ============================================================================
const TOPIC_THEMES = [
    {
        id: 'overview',
        badge: 'Executive Overview',
        defaultTitle: 'Year in Review & Strategic Highlights',
        keywords: ['annual', 'stockholder', 'perspective', 'transformative', 'mission', 'summary', 'executive', 'overview', 'resilience', 'prepared for the future']
    },
    {
        id: 'performance',
        badge: 'Results & Performance',
        defaultTitle: 'Portfolio & Financial Performance',
        keywords: ['ffo', 'noi', 'leased', 'rent', 'collections', 'revenue', 'portfolio', 'balance sheet', 'liquidity', 'million', 'billion', 'growth', 'market', 'funding', 'savings', 'budget', 'valuation']
    },
    {
        id: 'response',
        badge: 'Response, Safety & Equity',
        defaultTitle: 'Pandemic Response, Safety & Community Impact',
        keywords: ['covid', 'pandemic', 'safety', 'health', 'ppe', 'air purification', 'diversity', 'equity', 'inclusion', 'dei', 'social justice', 'esg', 'environmental', 'energy', 'climate', 'sustainability', 'community', 'emissions']
    },
    {
        id: 'platform',
        badge: 'Platform & Technology',
        defaultTitle: 'Operations, Platform & Technology',
        keywords: ['platform', 'acquisition', 'normandy', 'integration', 'technology', 'mobile app', 'gateway', 'vts', 'hqo', 'aquicore', 'measurabl', 'lease', 'tenant', 'operations', 'transit', 'corridor', 'ridership']
    },
    {
        id: 'future',
        badge: 'Development & Future',
        defaultTitle: 'Future Developments & Growth Pipeline',
        keywords: ['development', 'redevelopment', 'future', 'delivering', 'mass timber', 'broadway', 'madison', 'franklin', 'construction', 'renovation', '2022', '2023', '2024', '2027', 'capital priorities', 'pipeline']
    },
    {
        id: 'governance',
        badge: 'Leadership & Governance',
        defaultTitle: 'Leadership & Board Governance',
        keywords: ['board of directors', 'chair of our board', 'independent director', 'executive vice president', 'chief executive', 'leadership', 'committee', 'governance', 'officer']
    }
];

function classifyTheme(heading, body) {
    const hay = `${heading} ${body}`.toLowerCase();
    let best = TOPIC_THEMES[0];
    let bestScore = -1;

    for (const theme of TOPIC_THEMES) {
        let score = 0;
        for (const kw of theme.keywords) {
            if (hay.includes(kw)) {
                score += heading.toLowerCase().includes(kw) ? 3 : 1;
            }
        }
        if (score > bestScore) {
            bestScore = score;
            best = theme;
        }
    }
    return best;
}

function splitCleanSentences(text) {
    return String(text || '')
        .replace(/\n+/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .split(/(?<=[.!?])\s+/)
        .map(s => s.trim())
        .filter(s => s.length >= 30 && s.length <= 360)
        .filter(s => !isGarbledText(s) && !isRegulatoryBoilerplate(s) && !isRunningHeaderOrFooter(s));
}

function distillChapterDigest(bodyText, maxSentences = 3) {
    const sentences = splitCleanSentences(bodyText);
    if (!sentences.length) {
        const fallback = stripControlChars(bodyText).slice(0, 320);
        return fallback.length >= 320 ? `${fallback}...` : fallback;
    }

    const scored = sentences.map((sent, idx) => {
        let score = 0;
        if (idx === 0) score += 2.5;
        if (/\$\d|\d+(?:\.\d+)?%|\d+\s+(?:million|billion|thousand|square feet|sf|rsf|buildings|cities|floors)/i.test(sent)) score += 3.5;
        if (/\b(achieved|completed|launched|expanded|opened|installed|acquired|invested|saved|grew|reduced|delivered|established|built|partnering|elected)\b/i.test(sent)) score += 2.0;
        if (sent.length >= 75 && sent.length <= 220) score += 1.5;
        if (/^(dear |thank you|on the cover|see the reconciliations|unless otherwise noted)/i.test(sent)) score -= 4;
        if (/^\d+\s+for the description/i.test(sent)) score -= 5;
        return { sent, idx, score };
    });

    const chosen = scored
        .sort((a, b) => b.score - a.score)
        .slice(0, maxSentences)
        .sort((a, b) => a.idx - b.idx)
        .map(x => x.sent);

    return chosen.join(' ');
}

function extractBestChapterStat(text) {
    const rx = /(\$\d[\d,.]*(?:\s*(?:million|billion|thousand|M|B))?(?:\s*per\s*share)?|\d+(?:\.\d+)?%|\b\d{1,3}(?:,\d{3})+\+?\s+(?:SF|RSF|square feet|buildings|signs|cabs|metric tons|riders)\b)/gi;
    const matches = String(text || '').match(rx) || [];
    for (const m of matches) {
        const clean = m.trim();
        if (clean.length >= 3 && !/^\$0\.01$/.test(clean)) return clean;
    }
    return '';
}

function detectUsefulSections(cleanText) {
    const rawBlocks = cleanText.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
    const keptBlocks = [];
    let droppedGarbledBlocks = 0;
    let droppedRegulatoryBlocks = 0;

    for (const block of rawBlocks) {
        const cleanLines = block.split('\n').filter(line => {
            const trimmed = line.trim();
            if (!trimmed) return false;
            if (isGarbledText(trimmed)) { droppedGarbledBlocks += 1; return false; }
            if (isRegulatoryBoilerplate(trimmed)) { droppedRegulatoryBlocks += 1; return false; }
            if (isRunningHeaderOrFooter(trimmed)) return false;
            return true;
        });

        const joined = cleanLines.join('\n').trim();
        if (!joined) continue;
        if (isGarbledText(joined)) { droppedGarbledBlocks += 1; continue; }
        if (isRegulatoryBoilerplate(joined)) { droppedRegulatoryBlocks += 1; continue; }
        keptBlocks.push(joined);
    }

    const rawSections = [];
    let currentTitle = '';
    let currentParts = [];

    const flush = () => {
        const body = currentParts.join('\n\n').trim();
        if (body.length >= 80) {
            rawSections.push({ heading: currentTitle || 'Executive Summary', body });
        }
        currentParts = [];
    };

    for (const block of keptBlocks) {
        const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
        for (const line of lines) {
            if (line.startsWith('## ')) {
                flush();
                currentTitle = line.replace(/^##\s+/, '').trim();
            } else if (
                lines.length === 1 &&
                line.length >= 6 &&
                line.length <= 60 &&
                !/[.!?,;:”"'-]$/.test(line) &&
                !/^[•\-–—\d$%“"]/.test(line) &&
                isTitleCaseHeading(line)
            ) {
                flush();
                currentTitle = line;
            } else {
                currentParts.push(line);
            }
        }
    }
    flush();

    let candidateSections = rawSections;
    const totalWords = keptBlocks.join(' ').split(/\s+/).filter(Boolean).length;

    if (candidateSections.length <= 2 && totalWords >= 220) {
        const allSentences = splitCleanSentences(keptBlocks.join(' '));
        const buckets = new Map();

        for (const sent of allSentences) {
            const theme = classifyTheme('', sent);
            if (!buckets.has(theme.id)) {
                buckets.set(theme.id, { theme, sentences: [] });
            }
            buckets.get(theme.id).sentences.push(sent);
        }

        const clustered = [];
        for (const entry of buckets.values()) {
            if (entry.sentences.length >= 2) {
                clustered.push({
                    heading: entry.theme.defaultTitle,
                    badge: entry.theme.badge,
                    body: entry.sentences.join(' ')
                });
            }
        }
        if (clustered.length >= 3) {
            candidateSections = clustered;
        }
    }

    const uselessHeadingRx = /^(form\s+10-[kq]|table\s+of\s+contents|annual\s+report|20\d{2}\s+annual\s+report|reconciliations?|signatures?|exhibits?|dear\s+stockholders?,?|noi\s+by\s+market\s*\d*)$/i;

    const refined = [];
    for (const sec of candidateSections) {
        const theme = classifyTheme(sec.heading, sec.body);
        const cleanHead = sec.heading.replace(/\s+\d+$/, '').trim();
        const heading = uselessHeadingRx.test(cleanHead) ? theme.defaultTitle : cleanHead;
        const words = sec.body.split(/\s+/).filter(Boolean).length;
        if (words < 35) continue;

        const existing = refined.find(r => r.heading.toLowerCase() === heading.toLowerCase());
        if (existing) {
            existing.fullBody += '\n\n' + sec.body;
            existing.words += words;
        } else {
            refined.push({
                heading,
                badge: sec.badge || theme.badge,
                fullBody: sec.body,
                words
            });
        }
    }

    const finalChapters = refined.slice(0, 6).map(ch => ({
        heading: ch.heading,
        badge: ch.badge,
        summary: distillChapterDigest(ch.fullBody, 3),
        fullExcerpt: ch.fullBody.length > 900 ? `${ch.fullBody.slice(0, 897)}...` : ch.fullBody,
        keyStat: extractBestChapterStat(ch.fullBody)
    }));

    return {
        cleanNarrativeText: keptBlocks.join('\n\n'),
        chapters: finalChapters,
        droppedGarbledBlocks,
        droppedRegulatoryBlocks
    };
}

export function analyzeCustomReport(title, rawText, extractionMeta = null) {
    const cleaned = detectUsefulSections(String(rawText || '').replace(/\r\n/g, '\n'));
    const cleanText = cleaned.cleanNarrativeText;
    const words = cleanText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const readMins = Math.max(1, Math.round(wordCount / 220));

    const sentences = splitCleanSentences(cleanText);

    const statRegex = /(\$\d[\d,.]*(?:\s*(?:million|billion|thousand|M|B))?(?:\s*per\s*share)?|\d+(?:\.\d+)?%|\b\d{1,3}(?:,\d{3})+\+?\s+(?:SF|RSF|square feet|buildings|signs|cabs|metric tons|riders|employees|properties)\b)/gi;
    const stats = [];
    const seenVals = new Set();

    for (const sent of sentences) {
        if (/par\s+value|file\s+number|employer\s+identification|zip\s+code/i.test(sent)) continue;
        const matches = sent.match(statRegex) || [];
        for (const m of matches) {
            const norm = m.trim();
            if (/^\$0\.01$/.test(norm)) continue;
            if (!seenVals.has(norm.toLowerCase()) && stats.length < 6) {
                seenVals.add(norm.toLowerCase());
                stats.push({
                    value: norm,
                    context: sent.length > 140 ? `${sent.slice(0, 137)}...` : sent
                });
            }
        }
    }

    const years = Array.from(new Set((cleanText.match(/\b(?:201\d|202\d)\b/g) || []))).sort();

    const leadCandidate = sentences.find(s =>
        s.length >= 65 &&
        !/^(on the cover|dear |unless otherwise noted|\d+\s+based on)/i.test(s)
    ) || sentences[0] || cleanText.slice(0, 220);

    const chapters = cleaned.chapters.length
        ? cleaned.chapters
        : [{
            heading: 'Key Briefing Highlights',
            badge: 'Summary',
            summary: distillChapterDigest(cleanText, 3),
            fullExcerpt: cleanText.slice(0, 800),
            keyStat: stats[0]?.value || ''
        }];

    const totalSkippedGarbled = (extractionMeta?.skippedGarbled || 0) + cleaned.droppedGarbledBlocks;
    const totalSkippedRegulatory = (extractionMeta?.skippedRegulatory || 0) + cleaned.droppedRegulatoryBlocks;

    const sourceGrade = estimateReadingGrade(cleanText);
    const briefingGrade = estimateReadingGrade(chapters.map(c => c.summary).join(' '));
    const chartMetrics = extractChartableSeries(stats);
    const takeaways = chapters.slice(0, 3).map(c => ({
        title: c.heading,
        detail: c.summary.split(/(?<=[.!?])\s+/)[0] || c.summary
    }));

    return {
        title: (title || 'Untitled Report').trim(),
        wordCount,
        readMins,
        years,
        stats,
        chapters,
        takeaways,
        chartMetrics,
        sourceGrade,
        briefingGrade,
        leadSummary: leadCandidate,
        filterSummary: {
            scannedPages: extractionMeta?.scannedPages || null,
            usablePages: extractionMeta?.usablePages || null,
            skippedGarbled: totalSkippedGarbled,
            skippedRegulatory: totalSkippedRegulatory
        }
    };
}

export function buildCustomMarkdown(report) {
    return [
        `# ${report.title}`,
        '',
        `> **At a Glance (${report.wordCount.toLocaleString('en-US')} readable words • ~${report.readMins} min web read):** ${report.leadSummary}`,
        '',
        ...(report.stats.length ? [
            '## Standout Figures Extracted',
            ...report.stats.map(s => `- **${s.value}** — ${s.context}`),
            ''
        ] : []),
        `## Scannable Web Briefing Chapters (${report.chapters.length})`,
        ...report.chapters.flatMap((c, i) => [
            `### ${i + 1}. ${c.heading} [${c.badge}]`,
            c.summary,
            ''
        ]),
        '---',
        '_Generated locally via cgibsonlab.com/projects/pdf-to-story/_'
    ].join('\n');
}

export function buildCustomBriefingHtml(report) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(report.title)} — Web Briefing</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 820px; margin: 2rem auto; padding: 0 1.25rem; color: #0f172a; line-height: 1.6; }
  .hero { background: #0f172a; color: #fff; padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin: 1.25rem 0; }
  .stat { background: #f8fafc; border: 1px solid #e2e8f0; border-top: 3px solid #2563eb; border-radius: 8px; padding: 0.85rem; }
  .stat strong { font-size: 1.3rem; display: block; }
  section { background: #f8fafc; border-left: 4px solid #15803d; padding: 1rem 1.15rem; border-radius: 8px; margin-bottom: 1rem; }
  .tag { display: inline-block; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #1d4ed8; margin-bottom: 0.25rem; }
</style>
</head>
<body>
  <header class="hero">
    <h1>${escapeHtml(report.title)}</h1>
    <p>${escapeHtml(report.leadSummary)}</p>
  </header>
  ${report.stats.length ? `<div class="stats">${report.stats.map(s => `<div class="stat"><strong>${escapeHtml(s.value)}</strong><span>${escapeHtml(s.context)}</span></div>`).join('')}</div>` : ''}
  ${report.chapters.map((c, i) => `<section><div class="tag">${escapeHtml(c.badge)}</div><h2>${i + 1}. ${escapeHtml(c.heading)}</h2><p>${escapeHtml(c.summary)}</p></section>`).join('\n  ')}
</body>
</html>`;
}

export function triggerFileDownload(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ============================================================================
// 5. Reading Grade, Auto-Chartable Stat Series & Simulated Print Pages
// ============================================================================
function countSyllables(word = '') {
    const w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 1;
    if (w.length <= 3) return 1;
    const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    const m = cleaned.match(/[aeiouy]{1,2}/g);
    return Math.max(1, m ? m.length : 1);
}

export function estimateReadingGrade(text = '') {
    const sentences = splitCleanSentences(text);
    const words = String(text || '').match(/[A-Za-z][A-Za-z'-]*/g) || [];
    if (words.length < 30 || !sentences.length) return 10.5;
    const sampleWords = words.slice(0, 600);
    const syllables = sampleWords.reduce((sum, w) => sum + countSyllables(w), 0);
    const avgWordsPerSent = words.length / Math.max(1, sentences.length);
    const avgSylPerWord = syllables / Math.max(1, sampleWords.length);
    const grade = 0.39 * avgWordsPerSent + 11.8 * avgSylPerWord - 15.59;
    return Number(Math.max(6.0, Math.min(18.0, grade)).toFixed(1));
}

function makeShortStatLabel(statValue, context = '') {
    // Strip the stat value itself and pull 3–5 meaningful nearby words for chart axis labels
    const clean = String(context || '')
        .replace(statValue, '')
        .replace(/[^\w\s-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const stop = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'our', 'are', 'was', 'were', 'have', 'has', 'had', 'will', 'their', 'which', 'been', 'into', 'also', 'over', 'year', 'about', 'through', 'these', 'such', 'other', 'than', 'its', 'they', 'we', 'in', 'of', 'to', 'on', 'at', 'as', 'by', 'is', 'be', 'or', 'an', 'a', 'of', 'per', 'all']);
    const words = clean.split(' ').filter(w => w.length > 2 && !stop.has(w.toLowerCase()));
    const picked = words.slice(0, 4).join(' ');
    return picked ? (picked.length > 28 ? `${picked.slice(0, 26)}…` : picked) : statValue;
}

export function extractChartableSeries(stats = []) {
    const pctItems = [];
    const dollarItems = [];

    for (const st of stats) {
        const valStr = String(st.value || '').trim();
        const pctMatch = valStr.match(/^(\d+(?:\.\d+)?)%$/);
        if (pctMatch) {
            const num = parseFloat(pctMatch[1]);
            if (Number.isFinite(num) && num > 0 && num <= 100) {
                pctItems.push({
                    label: makeShortStatLabel(valStr, st.context),
                    displayValue: valStr,
                    numericValue: num,
                    context: st.context
                });
            }
            continue;
        }

        const dolMatch = valStr.match(/^\$(\d[\d,.]*)\s*(billion|million|thousand|B|M|K)?/i);
        if (dolMatch) {
            let num = parseFloat(dolMatch[1].replace(/,/g, ''));
            const unit = (dolMatch[2] || '').toLowerCase();
            if (unit === 'billion' || unit === 'b') num *= 1000; // normalize to $ Millions
            else if (unit === 'thousand' || unit === 'k') num /= 1000;
            else if (!unit) num /= 1000000;
            if (Number.isFinite(num) && num >= 0.05) {
                dollarItems.push({
                    label: makeShortStatLabel(valStr, st.context),
                    displayValue: valStr,
                    numericValue: Number(num.toFixed(2)),
                    context: st.context
                });
            }
        }
    }

    const metrics = {};
    if (pctItems.length >= 2) {
        metrics.percent = {
            id: 'percent',
            label: 'Key Percentages (%)',
            unit: '%',
            axisTitle: 'Reported Percentage (%)',
            subtitle: 'Auto-extracted percentage figures from your uploaded report',
            rows: pctItems.slice(0, 6)
        };
    }
    if (dollarItems.length >= 2) {
        metrics.dollars = {
            id: 'dollars',
            label: 'Dollar Figures ($M)',
            unit: 'M',
            axisTitle: 'Reported Dollar Scale ($ Millions)',
            subtitle: 'Auto-extracted dollar milestones normalized to $ Millions',
            rows: dollarItems.slice(0, 6)
        };
    }

    return metrics;
}

export function buildSimulatedTextPages(title, rawText) {
    const clean = String(rawText || '').replace(/\r\n/g, '\n').trim();
    const paras = clean.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
    const pages = {};
    let pageNum = 1;
    let bucket = [];
    let charCount = 0;

    for (const p of paras) {
        bucket.push(p);
        charCount += p.length;
        if (charCount >= 1100 || bucket.length >= 4) {
            pages[pageNum] = {
                pageNum: `Page ${pageNum}`,
                runningHead: `${(title || 'Uploaded Report').toUpperCase()} — STATIC PRINT VIEW`,
                title: pageNum === 1 ? (title || 'Uploaded Report') : `${title || 'Uploaded Report'} (cont.)`,
                meta: 'Simulated 2-column dense print layout from pasted/text source',
                sectionLabel: `SECTION ${pageNum}`,
                paragraphs: bucket,
                footnote: 'Dense static text layout prior to plain-language web restructuring.',
                frictionNote: 'Dense unformatted prose requires readers to scan manually for key statistics and takeaways.'
            };
            pageNum += 1;
            bucket = [];
            charCount = 0;
            if (pageNum > 8) break;
        }
    }
    if (bucket.length && pageNum <= 8) {
        pages[pageNum] = {
            pageNum: `Page ${pageNum}`,
            runningHead: `${(title || 'Uploaded Report').toUpperCase()} — STATIC PRINT VIEW`,
            title: pageNum === 1 ? (title || 'Uploaded Report') : `${title || 'Uploaded Report'} (cont.)`,
            meta: 'Simulated 2-column dense print layout from pasted/text source',
            sectionLabel: `SECTION ${pageNum}`,
            paragraphs: bucket,
            footnote: 'Dense static text layout prior to plain-language web restructuring.',
            frictionNote: 'Dense unformatted prose requires readers to scan manually for key statistics and takeaways.'
        };
    }
    return pages;
}
