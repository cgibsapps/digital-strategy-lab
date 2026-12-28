// axisA: +gardener (soil/autonomy) vs -carpenter (outcome/structure)
// axisB: +commons (gift economy/village) vs -nuclear (private bubble/market)
export const DIAGNOSTIC_QS = [
  {
    id: 'q1',
    prompt: 'A Saturday morning opens up with zero commitments on the family calendar. Which impulse pulls harder?',
    a: { text: 'Protect unstructured backyard/park wandering so curiosity sets the pace, even if nothing gets checked off.', dA: +1, dB: 0 },
    b: { text: 'Use the bonus window for a purposeful skill-building activity or enrichment project so the morning feels productive.', dA: -1, dB: 0 }
  },
  {
    id: 'q2',
    prompt: 'A child (or mentee) builds a lopsided tower that is clearly about to topple. What feels most natural in the moment?',
    a: { text: 'Step in lightly to show the sturdier base pattern now so they feel the satisfaction of a strong build.', dA: -1, dB: 0 },
    b: { text: 'Let it crash cheerfully and ask what they noticed, even if frustration pops up for two minutes.', dA: +1, dB: 0 }
  },
  {
    id: 'q3',
    prompt: 'When you imagine a great neighborhood for raising kids, which feels more essential?',
    a: { text: 'A tight-knit block where neighbors swap favors, tools, and porch dinners, even if it comes with occasional drop-ins.', dA: 0, dB: +1 },
    b: { text: 'A peaceful, well-resourced sanctuary where your immediate household has maximum privacy and control over routines.', dA: 0, dB: -1 }
  },
  {
    id: 'q4',
    prompt: 'Your future child reveals an obsessive passion for something completely outside your strengths (e.g., insects, theater, or beat-making).',
    a: { text: 'Feel thrilled to learn alongside them as an amateur, even if you can\'t map a clear career path for it.', dA: +1, dB: 0 },
    b: { text: 'Support it while silently steering them toward structured programs that build durable credentials too.', dA: -1, dB: 0 }
  },
  {
    id: 'q5',
    prompt: 'How do you usually frame community volunteering or park cleanups?',
    a: { text: 'Reciprocity: "This park takes care of our lungs and mood every week, so we take care of it back."', dA: 0, dB: +1 },
    b: { text: 'Character & resume building: "Showing up teaches discipline, leadership, and civic responsibility."', dA: 0, dB: -1 }
  },
  {
    id: 'q6',
    prompt: 'You read a scary headline about competitive admissions or future job markets. What happens inside your chest?',
    a: { text: 'I immediately start researching milestones and back-planning skills to make sure our family stays ahead.', dA: -1, dB: 0 },
    b: { text: 'I zoom out, the world changes too fast to engineer outcomes; adaptability and warmth matter more than checklists.', dA: +1, dB: 0 }
  },
  {
    id: 'q7',
    prompt: 'When hosting a holiday or family dinner, which standard feels closer to home?',
    a: { text: 'Open extra chairs for neighbors or friends without nearby family, even if the table gets slightly chaotic.', dA: 0, dB: +1 },
    b: { text: 'Keep the guest list intimate and intentional so your core circle gets calm, high-quality time.', dA: 0, dB: -1 }
  },
  {
    id: 'q8',
    prompt: 'Which compliment about your parenting or mentorship would mean more to you 20 years from now?',
    a: { text: '"You gave me safe ground to become someone you never could have predicted."', dA: +1, dB: 0 },
    b: { text: '"Your high standards and clear structure helped me reach goals I would have missed on my own."', dA: -1, dB: 0 }
  },
  {
    id: 'q9',
    prompt: 'You buy or grow extra produce, books, or gear. What is your default instinct?',
    a: { text: 'Pass the surplus into a neighborhood Buy Nothing group, Little Free Library, or friend\'s porch right away.', dA: 0, dB: +1 },
    b: { text: 'Organize and store it cleanly, or resell it, to keep household resources efficient and waste-free.', dA: 0, dB: -1 }
  },
  {
    id: 'q10',
    prompt: 'A child struggles for 15 minutes trying to resolve a small disagreement with a friend.',
    a: { text: 'Stay nearby as a calm witness and only intervene if safety breaks, letting messy social negotiation teach them.', dA: +1, dB: 0 },
    b: { text: 'Step in promptly to mediate a fair turn-taking rule so play stays harmonious and respectful.', dA: -1, dB: 0 }
  },
  {
    id: 'q11',
    prompt: 'When spending time in nature on a weekend walk, what feels most natural?',
    a: { text: 'Slow down to learn local tree names, birds, and seasonal rhythms, treating the land like a neighbor.', dA: 0, dB: +1 },
    b: { text: 'Focus on the scenic workout, fresh air, and hitting your step or mileage target cleanly.', dA: 0, dB: -1 }
  },
  {
    id: 'q12',
    prompt: 'When a carefully planned family season goes sideways due to surprises, which mindset lands faster?',
    a: { text: 'Audit where the plan slipped and tighten the system so next quarter runs cleanly on rails.', dA: -1, dB: 0 },
    b: { text: 'Laugh, prune what no longer fits, and treat the surprise as unexpected compost for something new.', dA: +1, dB: 0 }
  }
];

export const ARCHETYPES = {
  steward: {
    name: 'The Reciprocal Gardener',
    badge: 'High Soil Building • High Gift Economy',
    summary: 'You naturally create spacious, surprising soil AND weave your home into a generous neighborhood commons. Your watch-out: make sure gentle daily rhythms and clear safety boundaries still stay steady when life gets busy.'
  },
  sanctuary: {
    name: 'The Sanctuary Gardener',
    badge: 'High Soil Building • High Nuclear Focus',
    summary: 'You protect curiosity, autonomy, and low-pressure wonder inside your home. Your growth edge from Braiding Sweetgrass: invite the wider neighborhood and living land into your family rituals so warmth ripples beyond your front door.'
  },
  civicArchitect: {
    name: 'The Civic Carpenter',
    badge: 'High Outcome Structure • High Gift Economy',
    summary: 'You care deeply about community citizenship AND bring strong, high-standards structure. Your growth edge from Gopnik: leave unscheduled messy margin where a child can surprise you without a rubric attached.'
  },
  anxiousArchitect: {
    name: 'The High-Craft Carpenter',
    badge: 'High Outcome Structure • High Nuclear Focus',
    summary: 'You pour extraordinary care, planning, and protection into the people you love, which can silently turn into outcome anxiety. Your unlock: build a real Surrender List and trade two rigid expectations for one playful community habit.'
  }
};
