/* ==========================================================================
   NPR Network Philanthropy Portal — Pure Logic & Scoring Engine
   Zero external dependencies. Keeps all calculations, rubrics, and
   plain-English draft builders cleanly separated from DOM rendering.
   ========================================================================== */

window.NPR_PORTAL_ENGINE = (function () {
  'use strict';

  const STORAGE_KEY = 'cgibsonlab_npr_portal_state_v1';

  function evaluateStation(station) {
    const c = station.checklist || {};
    const requiresRevPrograms = station.tier === 'Collaboration' || station.tier === 'Music';

    let score = 0;
    if (c.tierBriefed) score += 20;
    if (c.nprPlus) score += 30;
    if (c.streamline) score += 30;
    if (c.donorMatching) score += 20;

    const missingRequired = [];
    if (requiresRevPrograms) {
      if (!c.nprPlus) missingRequired.push('NPR+');
      if (!c.streamline) missingRequired.push('Streamline');
    }

    const revEligible = !requiresRevPrograms || (c.nprPlus && c.streamline);

    let risk = 'on-track';
    let route = 'TECH_FIRST';
    let routeLabel = 'Self-Serve / Newsletter';
    let recommendation = 'Station is on track. Keep them supported via monthly digest and verified repository links.';

    if (requiresRevPrograms && !revEligible && (station.daysToDeadline <= 21 || station.nudgesSent >= 2)) {
      risk = 'human-call';
      route = 'HUMAN_CALL';
      routeLabel = '1:1 Human Call Required';
      recommendation = `Revenue distribution ($${station.revenueAtStake.toLocaleString()}) is at risk with ${station.daysToDeadline} days left and ${station.nudgesSent} prior nudges. Call ${station.devLead} today to clear ${missingRequired.join(' & ')} blockers.`;
    } else if (requiresRevPrograms && !revEligible) {
      risk = 'auto-nudge';
      route = 'TECH_FIRST';
      routeLabel = 'Automated Nudge + Ticket Kit';
      recommendation = `Missing ${missingRequired.join(' & ')} with ${station.daysToDeadline} days left. Send the 1-page Streamline/NPR+ IT Handoff Kit and schedule an automatic check-in at Day 21.`;
    } else if (!c.tierBriefed) {
      risk = 'auto-nudge';
      route = 'HYBRID';
      routeLabel = 'Cohort Invite + Optional Hello';
      recommendation = 'Enroll in next Cohort Onboarding track and share the 1-page FY27 Tier Benefits card. Offer an optional 15-min hello if this is a brand-new lead.';
    } else if (!c.donorMatching) {
      risk = 'on-track';
      route = 'HYBRID';
      routeLabel = 'Optional Pitch -> Targeted Follow-Up';
      recommendation = 'Revenue distribution is safe! Share the voluntary Basic Donor Data Matching board one-pager—prioritize a live call only if collaborative upside is High.';
    }

    return {
      score,
      revEligible,
      missingRequired,
      risk,
      route,
      routeLabel,
      recommendation
    };
  }

  function buildStationOutreachDraft(station) {
    const evalRes = evaluateStation(station);
    if (evalRes.risk === 'human-call') {
      return {
        subject: `Quick 10-min check-in to protect ${station.callLetters}’s FY27 Q3 revenue distribution`,
        body: `Hi ${station.devLead},\n\nI’m reaching out directly because I want to make sure ${station.callLetters} doesn’t lose the $${station.revenueAtStake.toLocaleString()} FY27 Q3 NPR Network revenue distribution you’re counting on.\n\nRight now our tracker shows ${evalRes.missingRequired.join(' and ')} still open with ${station.daysToDeadline} days left. I know small-shop calendars get slammed—especially when licensee finance or IT sign-offs stall things—so please don’t feel like you have to wade through a long manual alone.\n\nCan we hop on a 10-minute call tomorrow or Thursday? I’ll bring a 1-page plain-English handoff checklist tailored for your team so we can clear this cleanly.\n\nWarmly,\nChristian Gibson\nSenior Manager, Network Philanthropy`
      };
    }
    if (!station.checklist.donorMatching) {
      return {
        subject: `No-pressure note on Basic Donor Data Matching for ${station.callLetters}`,
        body: `Hi ${station.devLead},\n\nFirst, great work keeping ${station.callLetters} in strong shape for FY27! As a quick reminder, Basic Donor Data Matching is completely optional—your tier benefits and revenue distribution do not require it.\n\nThat said, stations in the ${station.tier} tier with your profile often uncover 10–20 shared supporters who already love both local public radio and NPR—without risking local renewals (we enforce a strict affirmative-consent lock before any national outreach).\n\nI’m attaching our 2-page plain-English explainer you can share with your GM or board anytime. Happy to chat for 10 minutes if it’s useful, or leave it right in your toolkit for next quarter.\n\nBest,\nChristian Gibson\nSenior Manager, Network Philanthropy`
      };
    }
    return {
      subject: `Thank you + FY27 Q2 peer spotlight idea for ${station.callLetters}`,
      body: `Hi ${station.devLead},\n\nJust wanted to send a quick thank-you—${station.callLetters} is 100% ready across FY27 tier onboarding, NPR+, Streamline, and Basic Donor Data Matching.\n\nBecause your team navigated this so smoothly, would you be open to sharing a 3-minute peer tip at next month’s ${station.tier} Tier Roundtable? Smaller shops learn ten times faster from a fellow station lead than from a slide deck.\n\nAppreciate everything you do for listeners in your market,\nChristian Gibson\nSenior Manager, Network Philanthropy`
    };
  }

  function estimateMatchingLift(activeDonors, avgGift, tier) {
    const donors = Math.max(100, Number(activeDonors) || 1500);
    const gift = Math.max(25, Number(avgGift) || 110);
    const tierFactor = tier === 'Collaboration' ? 0.014 : (tier === 'Music' ? 0.011 : 0.008);
    const matchedMidMajor = Math.max(3, Math.round(donors * tierFactor));
    const conservativeLift = Math.round(matchedMidMajor * Math.max(450, gift * 4.5));
    const collaborativePool = Math.round(matchedMidMajor * 0.35);
    return {
      matchedMidMajor,
      collaborativePool: Math.max(1, collaborativePool),
      conservativeLift,
      localRetentionNote: '0% forced cannibalization — affirmative station consent is required before any NPR action.'
    };
  }

  function scoreHqTour(input) {
    const tierPoints = { Collaboration: 30, Music: 24, Membership: 16 }[input.tier] || 16;

    const val = Number(input.prospectValue) || 0;
    let valuePoints = 8;
    if (val >= 150000) valuePoints = 40;
    else if (val >= 50000) valuePoints = 32;
    else if (val >= 15000) valuePoints = 22;
    else if (val >= 5000) valuePoints = 14;

    const stagePoints = {
      'Pre-Solicitation Briefing': 18,
      'Active Joint Cultivation': 15,
      'Major Discovery': 10,
      'General Stewardship': 6
    }[input.stage] || 8;

    const hostPoints = {
      'Available': 12,
      'Tight — Needs 3 Weeks': 7,
      'Peak Broadcast Week (Waitlist)': 3
    }[input.hostAvailability] || 7;

    const total = Math.min(100, tierPoints + valuePoints + stagePoints + hostPoints);

    let decision = 'Graceful Alternative (Virtual Studio Briefing / Public Tour)';
    let badgeClass = 'badge-neutral';
    let rationaleSummary = 'Score falls below active collaborative HQ threshold during tight host windows. Preserve the relationship warmly with a structured virtual newsroom/music briefing or public tour option.';

    if (total >= 78) {
      decision = 'Priority Fast-Track';
      badgeClass = 'badge-green';
      rationaleSummary = 'High combined tier fit and collaborative prospect value. Reserve private HQ slot, pair NPR Gift Officer + station lead on pre-tour call, and lock 30/90-day solicitation follow-up.';
    } else if (total >= 56) {
      decision = 'Standard Queue (Date-Flexible)';
      badgeClass = 'badge-amber';
      rationaleSummary = 'Solid strategic alignment. Confirm flexible 3–4 week window with internal hosts and align joint stewardship goals before promising a fixed studio time.';
    }

    const replyDraft = total >= 78
      ? `Hi ${input.station} team,\n\nGreat news—based on our FY27 HQ Tour Priority Policy (${input.tier} Tier + collaborative prospect alignment), we are fast-tracking your request for ${input.prospectName}.\n\nNext steps:\n1. I’ll hold two studio-friendly host windows in the next 3 weeks.\n2. Let’s do a quick 15-minute alignment call with your assigned NPR Gift Officer so the tour supports your exact cultivation goal.\n3. After the visit, I’ll follow up at 30 and 90 days so we can log joint stewardship and solicitation outcomes cleanly.\n\nWarmly,\nNetwork Philanthropy`
      : total >= 56
      ? `Hi ${input.station} team,\n\nThank you for submitting the HQ tour request for ${input.prospectName}. Under our FY27 HQ Tour Policy, this visit qualifies for our Standard Queue.\n\nBecause internal newsroom and host calendars fill quickly, could you share 2–3 flexible date options at least 3–4 weeks out? Once locked, we’ll share a crisp prep guide so your donor has a memorable visit.\n\nWarmly,\nNetwork Philanthropy`
      : `Hi ${input.station} team,\n\nThank you so much for thinking of NPR HQ for ${input.prospectName}—we genuinely love celebrating loyal local supporters.\n\nTo keep studio access fair and sustainable across hundreds of stations, private staff-hosted HQ slots are currently prioritized for active collaborative solicitations. Rather than putting you on an uncertain waitlist, I’d love to offer two reliable options right away:\n1. Priority seats on NPR’s guided public HQ tour paired with a warm welcome note from our team, OR\n2. A private 25-minute virtual briefing with an NPR producer tailored to their favorite show.\n\nLet me know which feels most meaningful for your donor and I’ll set it up this week!\n\nWarmly,\nNetwork Philanthropy`;

    return {
      total,
      breakdown: { tierPoints, valuePoints, stagePoints, hostPoints },
      decision,
      badgeClass,
      rationaleSummary,
      replyDraft
    };
  }

  function evaluateConsentGate(checks) {
    const c = checks || {};
    const allCleared = Boolean(c.relationshipConfirmed && c.affirmativeConsent && c.multiStationAligned && c.jointCreditLogged);
    const missing = [];
    if (!c.relationshipConfirmed) missing.push('Station relationship confirmed');
    if (!c.affirmativeConsent) missing.push('Affirmative station consent documented');
    if (!c.multiStationAligned) missing.push('Multi-station overlap aligned');
    if (!c.jointCreditLogged) missing.push('Joint stewardship credit agreed');
    return {
      unlocked: allCleared,
      missing,
      statusLabel: allCleared ? 'CONSENT CLEARED — JOINT CULTIVATION AUTHORIZED' : 'OUTREACH LOCKED — DO NOT ACT ON MATCHED DONOR'
    };
  }

  function formatDirectorBrief(packet) {
    const today = new Date().toISOString().slice(0, 10);
    const opts = (packet.options || []).map((o, i) => `  ${i + 1}. ${o}`).join('\n');
    return [
      '====================================================================',
      'NPR NETWORK PHILANTHROPY — 1-PAGE DIRECTOR CONTESTED-CASE BRIEF',
      `Prepared: ${today} | Role Scope: Senior Manager (Facts & Options Only — For Director Adjudication)`,
      '====================================================================',
      '',
      `CASE TITLE:        ${packet.title || 'Untitled Case'}`,
      `DONOR RECORD:      ${packet.donorLabel || '—'}`,
      `STATIONS INVOLVED: ${packet.stationsInvolved || '—'} (${packet.tier || '—'} Tier)`,
      `CONSENT GATE:      ${packet.gateStatus || 'OUTREACH LOCKED'}`,
      '',
      '1. VERIFIED FACTS & GIVING HISTORY',
      `   ${packet.givingHistory || '—'}`,
      '',
      '2. STATION POSITION (REPRESENTED FAIRLY IN THEIR OWN WORDS)',
      `   ${packet.stationPosition || '—'}`,
      '',
      '3. DONOR SIGNAL & MISSION CONTEXT',
      `   ${packet.donorSignal || '—'}`,
      '',
      '4. THREE DECISION OPTIONS FOR DIRECTOR REVIEW',
      opts || '   —',
      '',
      '5. RECOMMENDED NEXT STEP (NO UNILATERAL ADJUDICATION TAKEN)',
      `   ${packet.recommendedNext || '—'}`,
      '===================================================================='
    ].join('\n');
  }

  function renderMacro(macro, stationName, leadName) {
    const st = (stationName || 'WBLU-FM').trim();
    const ld = (leadName || 'Maya').trim();
    return {
      subject: macro.subject.replace(/\{\{STATION\}\}/g, st).replace(/\{\{LEAD\}\}/g, ld),
      body: macro.body.replace(/\{\{STATION\}\}/g, st).replace(/\{\{LEAD\}\}/g, ld)
    };
  }

  function buildCouncilAgenda(selectedThemes, coChairNames, meetingDate) {
    const themes = selectedThemes.length ? selectedThemes : [];
    const lines = [
      `COLLABORATIVE PHILANTHROPY ADVISORY COUNCIL — 60-MIN AGENDA`,
      `Date: ${meetingDate || 'FY27 Q2 Session'} | Volunteer Co-Chairs: ${coChairNames || 'Rachel Osei (WPTC) & Elena Vasquez (WBAY)'}`,
      `Prepared by: Senior Manager, Network Philanthropy (Balanced with Quiet-Station Inbox Intelligence)`,
      '--------------------------------------------------------------------',
      '00–05 min | Mission Opening & Gratitude (Co-Chairs)',
      '05–15 min | Network Pulse Snapshot: Council Voices vs. Quiet-Station Inbox Signals'
    ];
    let min = 15;
    themes.forEach((t, idx) => {
      const next = min + 12;
      const tag = t.blindSpot ? '[EQUITY BLIND-SPOT ALERT]' : '[CONSENSUS PRIORITY]';
      lines.push(`${String(min).padStart(2, '0')}–${String(next).padStart(2, '0')} min | Topic ${idx + 1}: ${t.theme} ${tag}`);
      lines.push(`          Signal: ${t.councilMentions} council mentions vs. ${t.quietInboxMentions} inbox tickets (${t.affectedTiers.join(', ')})`);
      lines.push(`          Proposed Action: ${t.actionProposal}`);
      min = next;
    });
    lines.push(`${String(min).padStart(2, '0')}–60 min | Decisions, Internal NPR Owners & Next Newsletter Takeaways`);
    lines.push('--------------------------------------------------------------------');
    lines.push('Post-Meeting Guardrail: Log all station feedback in Salesforce CRM within 24 hours for cross-department continuity.');
    return lines.join('\n');
  }

  function loadState(defaultState) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      const parsed = JSON.parse(raw);
      return Object.assign(JSON.parse(JSON.stringify(defaultState)), parsed);
    } catch (e) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore storage quota errors */ }
  }

  function resetState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* ignore */ }
  }

  return {
    evaluateStation,
    buildStationOutreachDraft,
    estimateMatchingLift,
    scoreHqTour,
    evaluateConsentGate,
    formatDirectorBrief,
    renderMacro,
    buildCouncilAgenda,
    loadState,
    saveState,
    resetState
  };
})();
