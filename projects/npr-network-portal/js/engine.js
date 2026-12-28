/* ==========================================================================
   NPR Station Fundraising Portal Logic & Draft Helpers (v6)
   ========================================================================== */

window.NPR_PORTAL_ENGINE = (function () {
  'use strict';

  const STORAGE_KEY = 'cgibsonlab_npr_portal_state_v6';

  function firstName(full) {
    return String(full || '').split(' ')[0].trim() || 'there';
  }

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
      stationFriendlyStatus = 'Help call requested. The NPR team now sees "Call This Station Today" on their dashboard and will reach out soon.';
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
      recommendation = 'Invite them to the next New Staff Training group and share the Tier Benefits page. Offer a quick 15-minute phone hello if they are brand new.';
      stationFriendlyStatus = 'Welcome! Whenever you have 3 minutes, check "My Tier Benefits" to see what comes with your tier, or drop into our next small-group training.';
    } else if (!c.donorMatching) {
      risk = 'on-track';
      route = 'HYBRID';
      routeLabel = 'Optional Program Note';
      recommendation = 'Their funding deadline is safe. Share the 2-page handout on optional Basic Donor Data Matching whenever it fits.';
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
    const name = firstName(station.devLead);
    if (station.helpCallRequested) {
      const noteLine = station.helpCallNote
        ? ` I saw your note about "${station.helpCallNote}", so we can jump straight into that.`
        : '';
      return {
        subject: `Quick 10-minute help call for ${station.callLetters}`,
        body: `Hey ${name},\n\nHope you are having a great day. I saw your request for a quick help call for ${station.callLetters}.${noteLine}\n\nI have 10-15 minutes open later today or tomorrow morning. Send over a time that works for you and I will call you directly.\n\nBest,\nChristian`
      };
    }
    if (evalRes.risk === 'human-call') {
      const missingText = evalRes.missingRequired.length ? evalRes.missingRequired.join(' and ') : 'your FY27 setup';
      return {
        subject: `Quick check-in on ${missingText} for ${station.callLetters}`,
        body: `Hey ${name},\n\nHope you are having a great day.\n\nI know you all are super busy at ${station.callLetters} right now, so let me know if you need any help getting ${missingText} done before the deadline (${station.daysToDeadline} days left, with $${station.revenueAtStake.toLocaleString()} in funding tied to it). We really appreciate the work you do, so just let me know if you need anything.\n\nBest,\nChristian`
      };
    }
    if (!station.checklist.donorMatching) {
      return {
        subject: `Quick note on donor data matching for ${station.callLetters}`,
        body: `Hi ${name},\n\nI hope everything is going well. I just wanted to make sure I let you know that donor data matching isn’t required for funding. Aspects can be confusing for some stations, so just let me know if you want to speak more about this. I should have 10-15 minutes to talk later today.\n\nBest,\nChristian`
      };
    }
    return {
      subject: `Quick thank you + peer chat idea for ${station.callLetters}`,
      body: `Hey ${name},\n\nHope you are having a great week. Thanks for getting ${station.callLetters} all set for FY27 across NPR+, Streamline, and donor matching.\n\nWould you be open to sharing a quick 3-minute tip at next month’s ${station.tier} Station Chat? Smaller stations always love hearing how another shop got through setup smoothly.\n\nBest,\nChristian`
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
      'Busy (Needs 3 Weeks)': 7,
      'Very Busy Week (Waitlist)': 3
    }[input.hostAvailability] || 7;

    const total = Math.min(100, tierPoints + valuePoints + stagePoints + hostPoints);

    let decision = 'Offer Kind Alternative (Public Tour or Virtual Q&A)';
    let badgeClass = 'badge-neutral';
    let rationaleSummary = 'Private staff-hosted spots are limited this week. Offer a warm public tour welcome or a private 25-minute Zoom Q&A with a producer.';

    if (total >= 78) {
      decision = 'Top Priority';
      badgeClass = 'badge-green';
      rationaleSummary = 'Strong fit based on station tier and active joint fundraising goal. Hold a private HQ slot, schedule a short planning call with the NPR gift officer, and check back at 30 and 90 days after the visit.';
    } else if (total >= 56) {
      decision = 'Standard Queue (Flexible Dates)';
      badgeClass = 'badge-blue';
      rationaleSummary = 'Good fit when studio calendars allow. Ask the station for 2 or 3 flexible dates at least 3 to 4 weeks out before confirming with the donor.';
    }

    const replyDraft = total >= 78
      ? `Hi ${input.station} team,\n\nGood news! Based on our NPR HQ Tour priority guide (${input.tier} Tier and active joint fundraising plans), we can put ${input.prospectName} at the top of our schedule.\n\nI will hold two studio times over the next 3 weeks and set up a quick 15-minute call with your NPR gift officer so the visit fits your goals. After the visit, I will check back in at 30 and 90 days so we can log the outcome together.\n\nBest,\nChristian`
      : total >= 56
      ? `Hi ${input.station} team,\n\nThanks for sending the NPR HQ tour request for ${input.prospectName}. Under our tour guide, this fits into our Standard Queue.\n\nBecause studio and host calendars fill up fast, could you send 2 or 3 flexible dates at least 3 to 4 weeks out? Once we lock a date, I will send over a short prep sheet for your donor.\n\nBest,\nChristian`
      : `Hi ${input.station} team,\n\nThanks for thinking of NPR HQ for ${input.prospectName}. We love celebrating loyal local supporters.\n\nPrivate staff-hosted spots are tight right now and reserved for active joint major-gift visits, so I want to offer two reliable options right away: reserved spots on NPR’s guided public HQ tour with a personal hello from our team, or a private 25-minute Zoom Q&A with a producer from one of their favorite shows.\n\nLet me know which sounds better for your donor and I will get it set up this week.\n\nBest,\nChristian`;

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
      statusLabel: allCleared ? 'PERMISSION CONFIRMED: OK TO WORK TOGETHER' : 'OUTREACH LOCKED: DO NOT CONTACT DONOR YET'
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
      `DONOR RECORD:      ${packet.donorLabel || 'n/a'}`,
      `STATIONS INVOLVED: ${packet.stationsInvolved || 'n/a'} (${packet.tier || 'n/a'} Tier)`,
      `PERMISSION STATUS: ${packet.gateStatus || 'OUTREACH LOCKED'}`,
      '',
      '1. VERIFIED GIVING FACTS',
      `   ${packet.givingHistory || 'n/a'}`,
      '',
      '2. THE STATION’S POINT OF VIEW (STATED FAIRLY)',
      `   ${packet.stationPosition || 'n/a'}`,
      '',
      '3. WHAT THE DONOR HAS SHARED',
      `   ${packet.donorSignal || 'n/a'}`,
      '',
      '4. CLEAR OPTIONS FOR THE DIRECTOR TO CHOOSE FROM',
      opts || '   n/a',
      '',
      '5. NEXT STEP (NO DECISION MADE WITHOUT DIRECTOR APPROVAL)',
      `   ${packet.recommendedNext || 'n/a'}`,
      '===================================================================='
    ].join('\n');
  }

  function renderMacro(macro, stationName, leadName) {
    const st = (stationName || 'WBLU-FM').trim();
    const ld = (leadName || 'Tanya').trim();
    return {
      subject: macro.subject.replace(/\{\{STATION\}\}/g, st).replace(/\{\{LEAD\}\}/g, ld),
      body: macro.body.replace(/\{\{STATION\}\}/g, st).replace(/\{\{LEAD\}\}/g, ld)
    };
  }

  function buildCouncilAgenda(selectedThemes, coChairNames, meetingDate) {
    const themes = selectedThemes.length ? selectedThemes : [];
    const lines = [
      'COLLABORATIVE PHILANTHROPY ADVISORY COUNCIL (60-MINUTE AGENDA)',
      `Date: ${meetingDate || 'FY27 Q2 Meeting'} | Volunteer Co-Chairs: ${coChairNames || 'Rachel Osei (WPTC) & Keisha Grant (WBAY)'}`,
      'Prepared with input from both council members and small-station inbox emails',
      '--------------------------------------------------------------------',
      '00-05 min | Welcome and Thank-Yous (Co-Chairs)',
      '05-15 min | Quick Check: What Council Members Said vs. What Smaller Stations Emailed'
    ];
    let min = 15;
    themes.forEach((t, idx) => {
      const next = min + 12;
      const tag = t.blindSpot ? '[SMALL-STATION PRIORITY]' : '[SHARED PRIORITY]';
      lines.push(`${String(min).padStart(2, '0')}-${String(next).padStart(2, '0')} min | Topic ${idx + 1}: ${t.theme} ${tag}`);
      lines.push(`          Numbers: ${t.councilMentions} council mentions vs. ${t.quietInboxMentions} station inbox emails (${t.affectedTiers.join(', ')})`);
      lines.push(`          Suggested Fix: ${t.actionProposal}`);
      min = next;
    });
    lines.push(`${String(min).padStart(2, '0')}-60 min | Next Steps, Who Owns What, and What to Put in Next Month’s Newsletter`);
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
