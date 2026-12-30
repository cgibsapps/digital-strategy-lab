// Completed Work Ledger Analytics & Date-Range Multi-Format Export Studio (Email, Styled PDF, CSV Spreadsheet, TXT/MD Doc, Standalone HTML)

import { formatShortDate } from './dailyAdvisor.js';
import { escapeHtml, scrubNumber } from './privacyEngine.js';

export const COMPLETED_CATEGORIES = [
  'Web Page Update',
  'Solo SEO / Cleanup',
  'Async Colleague Delivery',
  'Mailchimp & Email',
  'Team Contact Embed',
  'Async Workflow Win',
  'Governance & Directory',
  'Strategic Audit'
];

export const EXPORT_AUDIENCES = [
  {
    id: 'manager-1on1',
    label: 'Manager 1:1 / Weekly Update',
    subtitle: 'Crisp, scannable recap for your Tuesday 1:1 showing clear momentum with zero hand-holding.',
    greeting: 'Hi Kortnee,',
    subjectPrefix: 'DAR Web & Email Completed Work Update',
    intro: 'Here is a clear summary of everything completed across alum.howard.edu, giving.howard.edu, dar.howard.edu, and Mailchimp during this window—so our check-in stays focused on decisions rather than status chasing:'
  },
  {
    id: 'raise-remote',
    label: 'Raise / Scope & Remote-Work Business Case',
    subtitle: 'Executive ROI framing emphasizing proactive ownership, autonomous shipping, and meeting hours eliminated.',
    greeting: 'Hi Kortnee and DAR Leadership,',
    subjectPrefix: 'DAR Digital Operations Impact & Autonomy Report',
    intro: 'Below is a documented ledger of completed digital deliverables, proactive technical/SEO improvements, and asynchronous workflow efficiencies achieved during this period—demonstrating self-directed ownership across all three domains and Mailchimp without requiring in-person oversight:'
  },
  {
    id: 'stakeholder-recap',
    label: 'Division / Leadership Recap',
    subtitle: 'Warm cross-department summary highlighting refreshed pages, campaign launches, and donor-facing polish.',
    greeting: 'Hello DAR Team,',
    subjectPrefix: 'DAR Digital Ecosystem Recap & Wins',
    intro: 'Sharing a quick, plain-English recap of website, newsletter, and campaign updates shipped across our division between these dates:'
  },
  {
    id: 'interview-walkthrough',
    label: 'Interview Portfolio Case Summary',
    subtitle: 'Outcome-driven systems narrative designed to share in hiring conversations (auto-scrubbed in Interview Mode).',
    greeting: 'Digital Operations Impact Summary',
    subjectPrefix: 'Advancement Web & Lifecycle Operations — Verified Output Ledger',
    intro: 'Snapshot of independently shipped digital operations work, proactive site governance, and asynchronous stakeholder workflows managed through a custom-built internal command workbench:'
  }
];

export function filterCompletedLog(log = [], { startDate = '', endDate = '', category = 'all', query = '' } = {}, cleanTextFn = (v) => v) {
  const q = String(query || '').trim().toLowerCase();
  return (log || [])
    .filter(item => {
      if (startDate && item.date < startDate) return false;
      if (endDate && item.date > endDate) return false;
      if (category && category !== 'all' && item.category !== category) return false;
      if (q) {
        const hay = cleanTextFn(`${item.title} ${item.category} ${item.domain} ${item.beforeState} ${item.afterOutcome} ${item.notes || ''}`).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || String(b.id).localeCompare(String(a.id)));
}

export function computeLedgerStats(entries = []) {
  const totalDone = entries.length;
  const proactiveCount = entries.filter(e => e.proactive !== false).length;
  const proactivePct = totalDone ? Math.round((proactiveCount / totalDone) * 100) : 0;
  const soloCount = entries.filter(e => e.category === 'Solo SEO / Cleanup' || e.category === 'Strategic Audit' || e.category === 'Governance & Directory').length;
  const pageUpdatesCount = entries.filter(e => e.category === 'Web Page Update' || e.category === 'Team Contact Embed').length;
  const asyncCount = entries.filter(e => e.category === 'Async Colleague Delivery' || e.category === 'Async Workflow Win').length;
  const emailCount = entries.filter(e => e.category === 'Mailchimp & Email').length;
  const beforeAfterCount = entries.filter(e => (e.beforeState || '').trim() && (e.afterOutcome || '').trim()).length;
  const totalMinsSaved = entries.reduce((sum, e) => sum + (Number(e.minsSaved) || 0), 0);
  const hoursSaved = Math.round((totalMinsSaved / 60) * 10) / 10;

  const byCategory = {};
  for (const e of entries) {
    const cat = e.category || 'Other';
    byCategory[cat] = (byCategory[cat] || 0) + 1;
  }

  return {
    totalDone,
    proactiveCount,
    proactivePct,
    soloCount,
    pageUpdatesCount,
    asyncCount,
    emailCount,
    beforeAfterCount,
    totalMinsSaved,
    hoursSaved,
    byCategory
  };
}

export function getDateRangeLabel(startDate, endDate) {
  if (startDate && endDate) return `${formatShortDate(startDate)} – ${formatShortDate(endDate)}`;
  if (startDate) return `Since ${formatShortDate(startDate)}`;
  if (endDate) return `Through ${formatShortDate(endDate)}`;
  return 'All Recorded Dates';
}

export function buildSummaryEmail(entries, stats, opts, state, cleanText) {
  const aud = EXPORT_AUDIENCES.find(a => a.id === opts.audience) || EXPORT_AUDIENCES[0];
  const rangeLabel = getDateRangeLabel(opts.startDate, opts.endDate);
  const ib = state.impactBrief || {};
  const s = state.settings;

  const lines = [];
  lines.push(`Subject: ${cleanText(aud.subjectPrefix)} (${rangeLabel})`);
  lines.push('');
  lines.push(cleanText(aud.greeting));
  lines.push('');
  lines.push(cleanText(aud.intro));
  lines.push('');
  lines.push('AT A GLANCE — VALUE & WORKFLOW IMPACT');
  lines.push(`• Total Completed Deliverables: ${stats.totalDone} (${stats.proactivePct}% initiated proactively without waiting on requests)`);
  lines.push(`• Estimated Meeting & Chasing Time Saved: ~${stats.hoursSaved} hours (${stats.asyncCount} async workflows/turnarounds + ${stats.soloCount} solo technical/SEO wins)`);
  if (opts.includeKpis) {
    lines.push(`• Website & Email Snapshot: ${scrubNumber(ib.ga4Users || 4095, s).toLocaleString()} GA4 users | ${ib.mailOpenRate || 34.5}% Mailchimp Open Rate | ${ib.mailCtr || 3.8}% CTR`);
  }
  lines.push('');

  // Group by category for super-easy executive skimming
  lines.push(`COMPLETED WORK (${rangeLabel})`);
  if (!entries.length) {
    lines.push('• No completed items logged inside this date range yet.');
  } else {
    const grouped = {};
    for (const e of entries) {
      if (!grouped[e.category]) grouped[e.category] = [];
      grouped[e.category].push(e);
    }
    for (const [cat, list] of Object.entries(grouped)) {
      lines.push(`\n[${cat.toUpperCase()} — ${list.length}]`);
      for (const item of list) {
        lines.push(`• ${formatShortDate(item.date)} — ${cleanText(item.title)} (${cleanText(item.domain)})`);
        if (opts.includeBeforeAfter && item.beforeState && item.afterOutcome) {
          lines.push(`  Before: ${cleanText(item.beforeState)}`);
          lines.push(`  After:  ${cleanText(item.afterOutcome)}`);
        }
      }
    }
  }

  if (opts.includeFriction && (state.frictionLog || []).length) {
    lines.push('');
    lines.push('OPEN TECHNICAL / PERMISSION DEPENDENCIES (LOGGED FOR VISIBILITY)');
    for (const f of state.frictionLog.slice(0, 4)) {
      lines.push(`• [${cleanText(f.owner)}] ${cleanText(f.title)} — Status: ${f.status}`);
    }
  }

  lines.push('');
  if (opts.audience === 'raise-remote') {
    lines.push('OPERATIONAL TAKEAWAY');
    lines.push(`By running our 3-domain web ecosystem and Mailchimp calendar through structured asynchronous intake and automated freshness monitoring, ${stats.proactivePct}% of completed deliverables were identified and shipped proactively while reclaiming ~${stats.hoursSaved} hours of meeting overhead.`);
    lines.push('');
  }
  lines.push(cleanText('Best,\nChristian Gibson'));
  return lines.join('\n');
}

export function buildTextOrMarkdownDoc(entries, stats, opts, state, cleanText, isMarkdown = false) {
  const aud = EXPORT_AUDIENCES.find(a => a.id === opts.audience) || EXPORT_AUDIENCES[0];
  const rangeLabel = getDateRangeLabel(opts.startDate, opts.endDate);
  const ib = state.impactBrief || {};
  const s = state.settings;
  const h1 = isMarkdown ? '# ' : '';
  const h2 = isMarkdown ? '## ' : '';
  const hr = isMarkdown ? '\n---\n' : '\n====================================================================\n';

  const lines = [];
  lines.push(`${h1}${cleanText(aud.subjectPrefix)}`);
  lines.push(`Period Covered: ${rangeLabel}`);
  lines.push(`Audience Context: ${aud.label}`);
  lines.push(`Prepared By: ${cleanText('Christian Gibson, Web Developer — DAR Digital Operations')}`);
  lines.push(hr);

  lines.push(`${h2}1. Executive Summary & System ROI`);
  lines.push(`- Total Completed Items: ${stats.totalDone}`);
  lines.push(`- Proactive Ownership Rate: ${stats.proactivePct}% (${stats.proactiveCount} of ${stats.totalDone} items initiated proactively)`);
  lines.push(`- Meeting & Chasing Hours Reclaimed: ${stats.hoursSaved} hrs`);
  lines.push(`- Solo Technical / SEO Wins (Zero Waiting): ${stats.soloCount}`);
  lines.push(`- Pages Refreshed & Team Embeds: ${stats.pageUpdatesCount}`);
  lines.push(`- Before -> After Proof Receipts Logged: ${stats.beforeAfterCount}`);
  if (opts.includeKpis) {
    lines.push(`- Ecosystem Reach (GA4 Baseline): ${scrubNumber(ib.ga4Users || 4095, s).toLocaleString()} users | ${scrubNumber(ib.ga4Views || 6716, s).toLocaleString()} views | ${ib.ga4Engagement || 45.9}% engagement`);
    lines.push(`- Mailchimp Performance: ${ib.mailOpenRate || 34.5}% Open Rate | ${ib.mailCtr || 3.8}% CTR`);
  }
  lines.push('');

  lines.push(`${h2}2. Breakdown by Work Category`);
  for (const [cat, count] of Object.entries(stats.byCategory)) {
    lines.push(`- ${cat}: ${count}`);
  }
  lines.push('');

  if (opts.includeBeforeAfter) {
    const receipts = entries.filter(e => e.beforeState && e.afterOutcome);
    if (receipts.length) {
      lines.push(`${h2}3. Permanent Before -> After Impact Receipts`);
      for (const r of receipts) {
        lines.push(`* [${formatShortDate(r.date)}] ${cleanText(r.title)} (${cleanText(r.domain)})`);
        lines.push(`  - BEFORE: ${cleanText(r.beforeState)}`);
        lines.push(`  - AFTER:  ${cleanText(r.afterOutcome)}`);
      }
      lines.push('');
    }
  }

  lines.push(`${h2}4. Complete Chronological Deliverables Ledger (${entries.length} Items)`);
  if (isMarkdown) {
    lines.push('| Date | Category | Domain / Team | Deliverable | Origin | Mins Saved |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | :---: |');
    for (const e of entries) {
      lines.push(`| ${e.date} | ${e.category} | ${cleanText(e.domain)} | ${cleanText(e.title).replace(/\|/g, '/')} | ${e.proactive !== false ? 'Proactive' : 'Requested'} | ${e.minsSaved || 0}m |`);
    }
  } else {
    for (const e of entries) {
      lines.push(`[${e.date}] (${e.category} | ${cleanText(e.domain)} | ${e.proactive !== false ? 'Proactive' : 'Requested'} | ${e.minsSaved || 0}m saved)`);
      lines.push(`  Deliverable: ${cleanText(e.title)}`);
      if (e.afterOutcome) lines.push(`  Outcome:     ${cleanText(e.afterOutcome)}`);
    }
  }

  if (opts.includeFriction && (state.frictionLog || []).length) {
    lines.push('');
    lines.push(`${h2}5. Documented Permission & Technical Dependencies`);
    for (const f of state.frictionLog) {
      lines.push(`- [${f.date}] ${cleanText(f.owner)} (${f.category}): ${cleanText(f.title)} — Impact: ${cleanText(f.impact)} [Status: ${f.status}]`);
    }
  }

  return lines.join('\n');
}

export function buildCsvExport(entries, cleanText) {
  const esc = (v) => {
    const s = String(v ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };
  const header = [
    'Date Completed',
    'Category',
    'Domain / Team',
    'Deliverable Title',
    'Origin',
    'Before State',
    'After / Outcome',
    'Est. Minutes Saved',
    'Source Module'
  ];
  const rows = [header.map(esc).join(',')];
  for (const e of entries) {
    rows.push([
      e.date,
      e.category,
      cleanText(e.domain || ''),
      cleanText(e.title || ''),
      e.proactive !== false ? 'Proactive (Self-Initiated)' : 'Requested',
      cleanText(e.beforeState || ''),
      cleanText(e.afterOutcome || ''),
      Number(e.minsSaved) || 0,
      e.source || 'Workbench'
    ].map(esc).join(','));
  }
  // UTF-8 BOM ensures Excel opens special characters/dashes cleanly
  return '\uFEFF' + rows.join('\r\n');
}

export function buildStyledReportHtml(entries, stats, opts, state, cleanHtml, { standalone = false } = {}) {
  const aud = EXPORT_AUDIENCES.find(a => a.id === opts.audience) || EXPORT_AUDIENCES[0];
  const rangeLabel = getDateRangeLabel(opts.startDate, opts.endDate);
  const ib = state.impactBrief || {};
  const s = state.settings;
  const maxCatCount = Math.max(1, ...Object.values(stats.byCategory));
  const receipts = entries.filter(e => (e.beforeState || '').trim() && (e.afterOutcome || '').trim());

  const bodyInner = `
    <div class="rep-doc">
      <header class="rep-header">
        <div>
          <div class="rep-eyebrow">${cleanHtml('Division of Development & Alumni Relations • Digital Operations Report')}</div>
          <h1 class="rep-h1">${cleanHtml(aud.subjectPrefix)}</h1>
          <div class="rep-meta">
            <strong>Period:</strong> ${escapeHtml(rangeLabel)} &nbsp;&bull;&nbsp;
            <strong>Context:</strong> ${escapeHtml(aud.label)} &nbsp;&bull;&nbsp;
            <strong>Prepared by:</strong> ${cleanHtml('Christian Gibson, Web Developer')}
          </div>
        </div>
        <div class="rep-badge-box">
          <div class="rep-badge-num">${stats.totalDone}</div>
          <div class="rep-badge-lbl">DELIVERABLES<br>COMPLETED</div>
        </div>
      </header>

      <p class="rep-intro">${cleanHtml(aud.intro)}</p>

      <div class="rep-kpi-grid">
        <div class="rep-kpi">
          <div class="rep-kpi-lbl">PROACTIVE RATE</div>
          <div class="rep-kpi-val">${stats.proactivePct}%</div>
          <div class="rep-kpi-sub">${stats.proactiveCount} of ${stats.totalDone} self-initiated</div>
        </div>
        <div class="rep-kpi">
          <div class="rep-kpi-lbl">HOURS RECLAIMED</div>
          <div class="rep-kpi-val">${stats.hoursSaved}h</div>
          <div class="rep-kpi-sub">Async &amp; streamlined workflows</div>
        </div>
        <div class="rep-kpi">
          <div class="rep-kpi-lbl">SOLO / PAGE WINS</div>
          <div class="rep-kpi-val">${stats.soloCount} / ${stats.pageUpdatesCount}</div>
          <div class="rep-kpi-sub">Zero-waiting fixes &amp; refreshes</div>
        </div>
        <div class="rep-kpi">
          <div class="rep-kpi-lbl">${opts.includeKpis ? 'GA4 / MAILCHIMP' : 'BEFORE→AFTER PROOF'}</div>
          <div class="rep-kpi-val">${opts.includeKpis ? `${ib.mailOpenRate || 34.5}%` : stats.beforeAfterCount}</div>
          <div class="rep-kpi-sub">${opts.includeKpis ? `${scrubNumber(ib.ga4Users || 4095, s).toLocaleString()} users • ${ib.mailCtr || 3.8}% CTR` : 'Documented state upgrades'}</div>
        </div>
      </div>

      ${Object.keys(stats.byCategory).length ? `
        <section class="rep-section">
          <h2 class="rep-h2">Output Mix by Category</h2>
          <div class="rep-bars">
            ${Object.entries(stats.byCategory).sort((a, b) => b[1] - a[1]).map(([cat, count]) => `
              <div class="rep-bar-row">
                <span class="rep-bar-name">${escapeHtml(cat)}</span>
                <div class="rep-bar-track"><div class="rep-bar-fill" style="width:${Math.round((count / maxCatCount) * 100)}%;"></div></div>
                <strong class="rep-bar-val">${count}</strong>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

      ${opts.includeBeforeAfter && receipts.length ? `
        <section class="rep-section">
          <h2 class="rep-h2">Before &rarr; After Impact Receipts (Anti-Amnesia Proof)</h2>
          <div class="rep-receipt-grid">
            ${receipts.slice(0, 8).map(r => `
              <div class="rep-receipt-card">
                <div class="rep-receipt-top">
                  <strong>${cleanHtml(r.title)}</strong>
                  <span>${formatShortDate(r.date)} &bull; ${cleanHtml(r.domain)}</span>
                </div>
                <div class="rep-ba-row"><span class="rep-tag-before">BEFORE</span> ${cleanHtml(r.beforeState)}</div>
                <div class="rep-ba-row"><span class="rep-tag-after">AFTER</span> ${cleanHtml(r.afterOutcome)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

      <section class="rep-section">
        <h2 class="rep-h2">Chronological Completed Work Ledger (${entries.length} Items)</h2>
        <table class="rep-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Domain / Team</th>
              <th>Deliverable &amp; Outcome</th>
              <th>Origin</th>
              <th>Saved</th>
            </tr>
          </thead>
          <tbody>
            ${entries.map(e => `
              <tr>
                <td class="rep-nowrap">${formatShortDate(e.date)}</td>
                <td><span class="rep-pill">${escapeHtml(e.category)}</span></td>
                <td>${cleanHtml(e.domain)}</td>
                <td>
                  <strong>${cleanHtml(e.title)}</strong>
                  ${e.afterOutcome ? `<div class="rep-sub">${cleanHtml(e.afterOutcome)}</div>` : ''}
                </td>
                <td>${e.proactive !== false ? 'Proactive' : 'Requested'}</td>
                <td class="rep-nowrap">${e.minsSaved || 0}m</td>
              </tr>
            `).join('') || '<tr><td colspan="6">No completed items logged in this date range.</td></tr>'}
          </tbody>
        </table>
      </section>

      ${opts.includeFriction && (state.frictionLog || []).length ? `
        <section class="rep-section">
          <h2 class="rep-h2">Documented Platform &amp; Permission Dependencies</h2>
          <ul class="rep-list">
            ${state.frictionLog.map(f => `
              <li><strong>${cleanHtml(f.owner)} (${escapeHtml(f.category)}):</strong> ${cleanHtml(f.title)} &mdash; <em>${cleanHtml(f.impact)}</em> [${escapeHtml(f.status)}]</li>
            `).join('')}
          </ul>
        </section>
      ` : ''}

      <footer class="rep-footer">
        Generated from ${cleanHtml('DAR Digital Ops Command Workbench')} &bull; Range: ${escapeHtml(rangeLabel)}
      </footer>
    </div>
  `;

  if (!standalone) return bodyInner;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${cleanHtml(aud.subjectPrefix)} (${escapeHtml(rangeLabel)})</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #181715; background: #F7F5F0; margin: 0; padding: 28px; line-height: 1.5; }
  .rep-doc { max-width: 920px; margin: 0 auto; background: #FFF; padding: 36px 40px; border-radius: 12px; border: 1px solid #DFD8CB; box-shadow: 0 8px 28px rgba(0,0,0,0.06); }
  .rep-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; border-bottom: 3px solid #0B2D52; padding-bottom: 16px; margin-bottom: 18px; }
  .rep-eyebrow { font-family: ui-monospace, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #1F6F54; font-weight: 700; }
  .rep-h1 { font-family: Georgia, serif; font-size: 26px; margin: 5px 0 6px; color: #0B2D52; }
  .rep-meta { font-size: 12.5px; color: #555; }
  .rep-badge-box { background: #0B2D52; color: #FFF; border-radius: 10px; padding: 10px 16px; text-align: center; min-width: 110px; }
  .rep-badge-num { font-family: Georgia, serif; font-size: 28px; font-weight: 700; line-height: 1; }
  .rep-badge-lbl { font-size: 9.5px; letter-spacing: 0.07em; margin-top: 4px; opacity: 0.9; }
  .rep-intro { font-size: 14px; color: #3D3934; margin: 0 0 18px; }
  .rep-kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 22px; }
  .rep-kpi { background: #F7F5F0; border: 1px solid #DFD8CB; border-left: 4px solid #0B2D52; border-radius: 8px; padding: 12px; }
  .rep-kpi-lbl { font-family: ui-monospace, monospace; font-size: 10px; color: #666; font-weight: 700; }
  .rep-kpi-val { font-family: Georgia, serif; font-size: 22px; font-weight: 700; color: #0B2D52; margin: 3px 0; }
  .rep-kpi-sub { font-size: 11.5px; color: #555; }
  .rep-section { margin-top: 22px; }
  .rep-h2 { font-family: Georgia, serif; font-size: 17px; color: #0B2D52; border-bottom: 1px solid #DFD8CB; padding-bottom: 5px; margin: 0 0 12px; }
  .rep-bars { display: flex; flex-direction: column; gap: 7px; }
  .rep-bar-row { display: grid; grid-template-columns: 190px 1fr 34px; align-items: center; gap: 10px; font-size: 12.5px; }
  .rep-bar-track { height: 10px; background: #EFECE5; border-radius: 999px; overflow: hidden; }
  .rep-bar-fill { height: 100%; background: #1F6F54; border-radius: 999px; }
  .rep-receipt-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .rep-receipt-card { border: 1px solid #DFD8CB; border-radius: 8px; padding: 11px 13px; background: #FAF8F4; font-size: 12.5px; }
  .rep-receipt-top { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 6px; font-size: 12px; color: #555; }
  .rep-receipt-top strong { color: #181715; }
  .rep-ba-row { margin-top: 4px; }
  .rep-tag-before { background: #FCECEF; color: #B02A37; font-weight: 700; font-size: 10px; padding: 1px 5px; border-radius: 4px; margin-right: 4px; }
  .rep-tag-after { background: #E8F5EF; color: #1F6F54; font-weight: 700; font-size: 10px; padding: 1px 5px; border-radius: 4px; margin-right: 4px; }
  .rep-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  .rep-table th { text-align: left; background: #F1EDE5; padding: 8px 10px; font-size: 10.5px; text-transform: uppercase; color: #555; border-bottom: 1.5px solid #C6BCAA; }
  .rep-table td { padding: 8px 10px; border-bottom: 1px solid #E8E3D9; vertical-align: top; }
  .rep-nowrap { white-space: nowrap; }
  .rep-sub { font-size: 11.5px; color: #555; margin-top: 2px; }
  .rep-pill { background: #EBF1F8; color: #0B2D52; font-size: 10.5px; font-weight: 600; padding: 2px 7px; border-radius: 999px; white-space: nowrap; }
  .rep-list { margin: 0; padding-left: 18px; font-size: 12.5px; }
  .rep-list li { margin-bottom: 5px; }
  .rep-footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #DFD8CB; font-size: 11px; color: #777; text-align: right; }
  @media print { body { background: #FFF; padding: 0; } .rep-doc { box-shadow: none; border: none; padding: 0; max-width: 100%; } }
</style>
</head>
<body>${bodyInner}</body>
</html>`;
}
