/* ==========================================================================
   NPR Station Fundraising Portal — Logic & Draft Helpers (v4)
   - helpCallRequested takes top priority -> flips NPR Team View immediately
     to "Call This Station Today"
   - evaluateRepoGoal tracks the 50% Month-1 Shared Resource Library goal
   ========================================================================== */

window.NPR_PORTAL_ENGINE = (function () {
  'use strict';

  const STORAGE_KEY = 'cgibsonlab_npr_portal_state_v4';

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
    let routeLabel = 'All Set (Newsletter Only)';
    let recommendation = 'This station is in good shape. Keep helping them through the monthly newsletter and shared guides.';
    let stationFriendlyStatus = 'You are all set for FY27! Everything required for your station tier is done.';
    let triggeredByStationRequest = false;

    if (station.helpCallRequested) {
      risk = 'human-call';
      route = 'HUMAN_CALL';
      routeLabel = 'Call This Station Today';
      triggeredByStationRequest = true;
      const noteText = station.helpCallNote ? ` Note from station: "${station.helpCallNote}"` : '';
      recommendation = `${station.devLead} asked for a 10-minute help call from Local Station View${station.helpCallRequestedAt ? ' on ' + station.helpCallRequestedAt : ''}. Call them today.${noteText}`;
      stationFriendlyStatus = 'Help call requested! The NPR team now sees "Call This Station Today" on their dashboard and will reach out soon.';
    } else if (requiresRevPrograms && !revEligible && (station.daysToDeadline <= 21 || station.nudgesSent >= 2)) {
      risk = 'human-call';
      route = 'HUMAN_CALL';
      routeLabel = 'Call This Station Today';
      recommendation = `$${station.revenueAtStake.toLocaleString()} in station funding is at risk with ${station.daysToDeadline} days left and ${station.nudgesSent} emails already sent. Call ${station.devLead} today to help finish ${missingRequired.join(' and ')}.`;
      stationFriendlyStatus = `Action needed soon (${station.daysToDeadline} days left): Finish ${missingRequired.join(' and ')} to keep your $${station.revenueAtStake.toLocaleString()} FY27 Q3 funding on track. Ask for a quick 10-minute help call below anytime.`;
    } else if (requiresRevPrograms && !revEligible) {
      risk = 'auto-nudge';
      route = 'TECH_FIRST';
      routeLabel = 'Send Email Checklist';
      recommendation = `Still missing ${missingRequired.join(' and ')} with ${station.daysToDeadline} days left. Send the 1-page IT/Finance setup sheet now, and plan to call if it is still open at 21 days.`;
      stationFriendlyStatus = `Almost there (${station.daysToDeadline} days left): Finish ${missingRequired.join(' and ')} before the FY27 Q3 deadline. Open the 1-page setup guide if your IT or finance helper needs clear steps.`;
    } else if (!c.tierBriefed) {
      risk = 'auto-nudge';
      route = 'HYBRID';
      routeLabel = 'Invite to Group Training';
      recommendation = 'Invite them to the next New Staff Training group and share the plain-English Tier Benefits page. Offer a friendly 15-minute phone hello if they are brand new.';
      stationFriendlyStatus = 'Welcome! Whenever you have 3 minutes, check "My Tier Benefits" to see what comes with your tier, or drop into our next small-group training.';
    } else if (!c.donorMatching) {
      risk = 'on-track';
      route = 'HYBRID';
      routeLabel = 'Optional Program Note';
      recommendation = 'Their funding deadline is safe. Share the simple 2-page handout on optional Basic Donor Data Matching with zero pressure.';
      stationFriendlyStatus = 'Your FY27 funding checklist is complete! Basic Donor Data Matching is optional whenever your team has time to look at it.';
    }

    return {
      score,
      revEligible,
      missingRequired,
      risk,
      route,
      routeLabel,
      recommendation,
      stationFriendlyStatus,
      triggeredByStationRequest
    };
  }

  function evaluateRepoGoal(stations) {
    const list = Array.isArray(stations) ? stations : [];
    const total = list.length || 1;
    const accessed = list.filter(s => s.repoAccessedMonth1).length;
    const pct = Math.round((accessed / total) * 100);
    const targetCount = Math.ceil(total * 0.5);
    const needed = Math.max(0, targetCount - accessed);
    return {
      accessed,
      total,
      pct,
      targetCount,
      needed,
      goalMet: pct >= 50
    };
  }

  function buildStationOutreachDraft(station) {
    const evalRes = evaluateStation(station);
    if (station.helpCallRequested) {
      const noteLine = station.helpCallNote
        ? `\n\nI saw your note too: "${station.helpCallNote}" — I will make sure we jump straight to that so we don’t waste your time.`
        : '';
      return {
        subject: `Got your request — let’s do a quick 10-minute help call (${station.callLetters})`,
        body: `Hi ${station.devLead},\n\nI saw your request for a 10-minute help call for ${station.callLetters}.${noteLine}\n\nCould we connect today or tomorrow morning? Send over one or two times that fit your schedule and I will call you directly — no slide deck, just practical help.\n\nBest,\nChristian Gibson`
      };
    }
    if (evalRes.risk === 'human-call') {
      return {
        subject: `Quick 10-minute check-in to protect ${station.callLetters} funding`,
        body: `Hi ${station.devLead},\n\nI am reaching out personally because I want to make sure ${station.callLetters} does not miss the $${station.revenueAtStake.toLocaleString()} FY27 Q3 NPR Network funding you are planning on.\n\nRight now our checklist shows ${evalRes.missingRequired.join(' and ')} still open with ${station.daysToDeadline} days left. I know small teams have a lot on their plates, especially when finance or IT sign-offs take extra time, so you do not have to sort through long instructions on your own.\n\nCould we talk on the phone for 10 minutes tomorrow or Thursday? I will send over a simple 1-page checklist you can hand straight to whoever needs to sign off.\n\nBest,\nChristian Gibson`
      };
    }
    if (!station.checklist.donorMatching) {
      return {
        subject: `No-pressure handout on Basic Donor Data Matching for ${station.callLetters}`,
        body: `Hi ${station.devLead},\n\nThank you for keeping ${station.callLetters} in great shape for FY27! As a quick reminder, Basic Donor Data Matching is completely optional. Your funding and tier benefits do not require it.\n\nWhen you have a quiet week, it can be a nice way to spot supporters who already give to both ${station.callLetters} and NPR. And just to be clear, NPR never contacts a matched major donor without getting a written "yes" from your station first.\n\nHere is the live handout inside our Shared Resource Library (no login needed): cgibsonlab.com/projects/npr-network-portal/?view=station&module=resources\n\nHappy to chat for 10 minutes if helpful, or you can save it for later.\n\nBest,\nChristian Gibson`
      };
    }
    return {
      subject: `Thank you + quick peer-story idea for ${station.callLetters}`,
      body: `Hi ${station.devLead},\n\nI just wanted to say thank you. ${station.callLetters} is ready across FY27 tier benefits, NPR+, Streamline, and Basic Donor Data Matching.\n\nBecause your team handled setup so smoothly, would you be open to sharing a 3-minute tip at next month’s ${station.tier} Station Chat? Smaller teams learn so much faster from another station lead than from a slide deck.\n\nThank you for everything you do for your local listeners,\nChristian Gibson`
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
      conservativeLift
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
      'Ready to Ask Soon': 18,
      'Active Joint Cultivation': 15,
      'Early Conversations': 10,
      'Thank-You Visit Only': 6
    }[input.stage] || 8;

    const hostPoints = {
      'Available': 12,
      'Busy — Needs 3 Weeks': 7,
      'Very Busy Week (Waitlist)': 3
    }[input.hostAvailability] || 7;

    const total = Math.min(100, tierPoints + valuePoints + stagePoints + hostPoints);

    let decision = 'Offer Kind Alternative (Public Tour or Virtual Q&A)';
    let badgeClass = 'badge-neutral';
    let rationaleSummary = 'Private staff-hosted spots are limited this week. Protect the relationship by offering a warm public tour welcome or a private 25-minute Zoom Q&A with a producer.';

    if (total >= 78) {
      decision = 'Top Priority';
      badgeClass = 'badge-green';
      rationaleSummary = 'Strong fit based on station tier and active joint fundraising goal. Hold a private HQ slot, schedule a short planning call with the NPR gift officer, and follow up 30 and 90 days after the visit.';
    } else if (total >= 56) {
      decision = 'Standard Queue (Flexible Dates)';
      badgeClass = 'badge-blue';
      rationaleSummary = 'Good fit when studio calendars allow. Ask the station for 2 or 3 flexible dates at least 3 to 4 weeks out before confirming with the donor.';
    }

    const replyDraft = total >= 78
      ? `Hi ${input.station} team,\n\nGood news! Based on our NPR HQ Tour priority guide (${input.tier} Tier and active joint fundraising plans), we can put ${input.prospectName} at the top of our tour schedule.\n\nHere is what happens next:\n1. I will hold two good studio times over the next 3 weeks.\n2. Let us have a quick 15-minute phone call with your NPR gift officer so the visit fits your goals.\n3. After the visit, I will check back in at 30 and 90 days so we can track the outcome together.\n\nBest,\nNetwork Philanthropy Team`
      : total >= 56
      ? `Hi ${input.station} team,\n\nThank you for sending the NPR HQ tour request for ${input.prospectName}. Under our tour guide, this visit fits into our Standard Queue.\n\nBecause studio and host schedules fill up fast, could you share 2 or 3 flexible dates at least 3 to 4 weeks away? Once we lock a date, I will send a simple prep sheet for your donor.\n\nBest,\nNetwork Philanthropy Team`
      : `Hi ${input.station} team,\n\nThank you so much for thinking of NPR HQ for ${input.prospectName}. We love celebrating loyal local supporters.\n\nBecause staff-hosted studio spots are limited across hundreds of stations, private slots are typically saved for active joint major-gift visits. Instead of making you wait on an uncertain list, I would love to offer two reliable choices right away:\n1. Reserved spots on NPR’s guided public HQ tour with a warm personal hello from our team, OR\n2. A private 25-minute Zoom Q&A with an NPR producer from one of their favorite shows.\n\nPlease let me know which option your donor would enjoy most and I will set it up this week.\n\nWarmly,\nNetwork Philanthropy Team`;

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
    if (!c.relationshipConfirmed) missing.push('Station connection confirmed');
    if (!c.affirmativeConsent) missing.push('Written "yes" from station');
    if (!c.multiStationAligned) missing.push('All matched stations consulted');
    if (!c.jointCreditLogged) missing.push('Shared thank-you plan agreed');
    return {
      unlocked: allCleared,
      missing,
      statusLabel: allCleared ? 'PERMISSION CONFIRMED — OK TO WORK TOGETHER' : 'OUTREACH LOCKED — DO NOT CONTACT DONOR YET'
    };
  }

  function formatDirectorBrief(packet) {
    const today = new Date().toISOString().slice(0, 10);
    const opts = (packet.options || []).map((o, i) => `  ${i + 1}. ${o}`).join('\n');
    return [
      '====================================================================',
      '1-PAGE SUMMARY FOR DIRECTOR REVIEW (CONTESTED DONOR CASE)',
      `Date: ${today} | Prepared by Senior Manager (Facts & Options Only)`,
      '====================================================================',
      '',
      `CASE:              ${packet.title || 'Untitled Case'}`,
      `DONOR RECORD:      ${packet.donorLabel || '—'}`,
      `STATIONS INVOLVED: ${packet.stationsInvolved || '—'} (${packet.tier || '—'} Tier)`,
      `PERMISSION STATUS: ${packet.gateStatus || 'OUTREACH LOCKED'}`,
      '',
      '1. VERIFIED GIVING FACTS',
      `   ${packet.givingHistory || '—'}`,
      '',
      '2. THE STATION’S POINT OF VIEW (STATED FAIRLY)',
      `   ${packet.stationPosition || '—'}`,
      '',
      '3. WHAT THE DONOR HAS SHARED',
      `   ${packet.donorSignal || '—'}`,
      '',
      '4. CLEAR OPTIONS FOR THE DIRECTOR TO CHOOSE FROM',
      opts || '   —',
      '',
      '5. NEXT STEP (NO DECISION MADE WITHOUT DIRECTOR APPROVAL)',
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
      'COLLABORATIVE PHILANTHROPY ADVISORY COUNCIL — 60-MINUTE AGENDA',
      `Date: ${meetingDate || 'FY27 Q2 Meeting'} | Volunteer Co-Chairs: ${coChairNames || 'Rachel Osei (WPTC) & Elena Vasquez (WBAY)'}`,
      'Prepared with input from both council members and small-station inbox emails',
      '--------------------------------------------------------------------',
      '00–05 min | Welcome and Thank-Yous (Co-Chairs)',
      '05–15 min | Quick Check: What Council Members Said vs. What Smaller Stations Emailed'
    ];
    let min = 15;
    themes.forEach((t, idx) => {
      const next = min + 12;
      const tag = t.blindSpot ? '[SMALL-STATION PRIORITY]' : '[SHARED PRIORITY]';
      lines.push(`${String(min).padStart(2, '0')}–${String(next).padStart(2, '0')} min | Topic ${idx + 1}: ${t.theme} ${tag}`);
      lines.push(`          Numbers: ${t.councilMentions} council mentions vs. ${t.quietInboxMentions} station inbox emails (${t.affectedTiers.join(', ')})`);
      lines.push(`          Suggested Fix: ${t.actionProposal}`);
      min = next;
    });
    lines.push(`${String(min).padStart(2, '0')}–60 min | Next Steps, Who Owns What, and What to Put in Next Month’s Newsletter`);
    lines.push('--------------------------------------------------------------------');
    lines.push('Reminder: Save station notes in Salesforce within 24 hours so other NPR teams stay in the loop.');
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
    } catch (e) { /* ignore */ }
  }

  function resetState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* ignore */ }
  }

  return {
    evaluateStation,
    evaluateRepoGoal,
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
