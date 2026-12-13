import { escapeHtml } from './helpers.js';

export const SAMPLE_CUSTOM_REPORT = {
    title: '2026 Mid-Atlantic Transit & Clean Commute Annual Report',
    text: `Executive Summary
Across 14 regional transit corridors in 2026, ridership grew 18.4% year-over-year after off-peak rail frequencies doubled from every 20 minutes to every 10 minutes. Over $420 million in household fuel and parking costs were saved by commuters switching from single-occupancy cars to electric rail and bus rapid transit.

Key Regional Findings
Morning rush-hour delays fell by 31% on lines with dedicated bus lanes. Nearly 64% of riders surveyed in March 2026 cited predictable 10-minute headways as more important than new station amenities. Municipalities that added covered bike lockers saw last-mile station access climb 27% within 9 months.

Funding & 2027 Capital Priorities
State and federal grants covered $185 million of zero-emission fleet upgrades, cutting regional transit tailpipe emissions by 42,000 metric tons of CO2 annually. Expanding late-night service past 11:30 PM for shift workers remains the top unmet priority heading into FY 2027.`
};

export async function extractPdfFileText(file) {
    if (!file) throw new Error('No file selected.');
    const name = file.name || 'Uploaded Report';

    if (name.toLowerCase().endsWith('.txt') || name.toLowerCase().endsWith('.md')) {
        const text = await file.text();
        return { title: name.replace(/\.(txt|md)$/i, ''), text, pageCount: 1 };
    }

    if (typeof window.pdfjsLib === 'undefined') {
        throw new Error('PDF.js library did not load (check internet connection) — you can still paste text directly below.');
    }

    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const maxPages = Math.min(pdf.numPages, 25);
    const pageTexts = [];

    for (let p = 1; p <= maxPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const line = content.items.map(it => it.str).join(' ');
        pageTexts.push(line);
    }

    return {
        title: name.replace(/\.pdf$/i, ''),
        text: pageTexts.join('\n\n'),
        pageCount: pdf.numPages
    };
}

export function analyzeCustomReport(title, rawText) {
    const cleanText = String(rawText || '').replace(/\r\n/g, '\n').trim();
    const words = cleanText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const readMins = Math.max(1, Math.round(wordCount / 220));

    // Split into meaningful sentences
    const sentences = cleanText
        .replace(/\n+/g, ' ')
        .split(/(?<=[.!?])\s+/)
        .map(s => s.trim())
        .filter(s => s.length >= 25);

    // Extract standout numeric stats (percentages, dollar figures, large numbers with units)
    const statRegex = /(\$\d[\d,.]*(?:\s*(?:million|billion|thousand|M|B|K))?|\d+(?:\.\d+)?%|\b\d{1,3}(?:,\d{3})+\s+[a-zA-Z]+)/gi;
    const stats = [];
    const seenVals = new Set();

    for (const sent of sentences) {
        const matches = sent.match(statRegex) || [];
        for (const m of matches) {
            const norm = m.trim();
            if (!seenVals.has(norm.toLowerCase()) && stats.length < 6) {
                seenVals.add(norm.toLowerCase());
                stats.push({
                    value: norm,
                    context: sent.length > 130 ? `${sent.slice(0, 127)}...` : sent
                });
            }
        }
    }

    // Extract years / dates
    const years = Array.from(new Set((cleanText.match(/\b(?:19|20)\d{2}\b/g) || []))).sort();

    // Build scannable sections from paragraphs or headings
    const blocks = cleanText.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
    const chapters = [];
    let currentHeading = 'Key Findings';
    let buffer = [];

    blocks.forEach(block => {
        const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
        if (lines.length > 1 && lines[0].length <= 72 && !/[.!?]$/.test(lines[0])) {
            if (buffer.length) {
                chapters.push({ heading: currentHeading, body: buffer.join(' ') });
                buffer = [];
            }
            currentHeading = lines[0];
            buffer.push(lines.slice(1).join(' '));
        } else if (lines.length === 1 && lines[0].length <= 68 && !/[.!?]$/.test(lines[0])) {
            if (buffer.length) {
                chapters.push({ heading: currentHeading, body: buffer.join(' ') });
                buffer = [];
            }
            currentHeading = lines[0];
        } else {
            buffer.push(lines.join(' '));
        }
    });
    if (buffer.length) {
        chapters.push({ heading: currentHeading, body: buffer.join(' ') });
    }

    // Ensure at least 2 scannable cards if text had no headings
    const finalChapters = chapters.length >= 2
        ? chapters.slice(0, 6)
        : [
            { heading: 'At-a-Glance Lead', body: sentences.slice(0, 2).join(' ') || cleanText.slice(0, 260) },
            { heading: 'Core Findings & Takeaways', body: sentences.slice(2, 5).join(' ') || cleanText.slice(260, 600) || 'Add more paragraphs to expand chapters.' }
        ];

    const leadSummary = sentences[0] || cleanText.slice(0, 220);

    return {
        title: (title || 'Untitled Report').trim(),
        wordCount,
        readMins,
        years,
        stats,
        chapters: finalChapters,
        leadSummary
    };
}

export function buildCustomMarkdown(report) {
    return [
        `# ${report.title}`,
        '',
        `> **At a Glance (${report.wordCount.toLocaleString('en-US')} words • ~${report.readMins} min web read):** ${report.leadSummary}`,
        '',
        ...(report.stats.length ? [
            '## Standout Figures Extracted',
            ...report.stats.map(s => `- **${s.value}** — ${s.context}`),
            ''
        ] : []),
        '## Scannable Web Briefing Chapters',
        ...report.chapters.flatMap(c => [`### ${c.heading}`, c.body, '']),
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
</style>
</head>
<body>
  <header class="hero">
    <h1>${escapeHtml(report.title)}</h1>
    <p>${escapeHtml(report.leadSummary)}</p>
  </header>
  ${report.stats.length ? `<div class="stats">${report.stats.map(s => `<div class="stat"><strong>${escapeHtml(s.value)}</strong><span>${escapeHtml(s.context)}</span></div>`).join('')}</div>` : ''}
  ${report.chapters.map(c => `<section><h2>${escapeHtml(c.heading)}</h2><p>${escapeHtml(c.body)}</p></section>`).join('\n  ')}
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
