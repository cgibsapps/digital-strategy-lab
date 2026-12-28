export const AUDIT_DOMAINS = [
  {
    id: 'health',
    name: 'Health & Vitality',
    short: 'Health',
    prompt: 'What is your baseline for sleep, physical energy, and conditioning? Where is the friction?',
    ripple: ['Career', 'Passion', 'Relationships'],
    rippleWeight: 1.25,
    microPivot: 'Do a 5-minute morning stretch or brisk walk around the block instead of skipping movement completely.'
  },
  {
    id: 'finance',
    name: 'Finance & Wealth',
    short: 'Finance',
    prompt: 'Do your money habits fund freedom or feed background anxiety?',
    ripple: ['Time Mastery', 'Relationships', 'Health'],
    rippleWeight: 1.15,
    microPivot: 'Spend 5 minutes reviewing one automated savings transfer rather than avoiding the whole budget.'
  },
  {
    id: 'relationships',
    name: 'Relationships & Anchors',
    short: 'Relationships',
    prompt: 'Are you investing proactively in your partner, family, and close village?',
    ripple: ['Purpose', 'Health', 'Passion'],
    rippleWeight: 1.2,
    microPivot: 'Send one genuine, unhurried appreciation message or hold a 10-minute phone-free check-in tonight.'
  },
  {
    id: 'purpose',
    name: 'Purpose & Core Identity',
    short: 'Purpose',
    prompt: 'Strip away job titles: who are you at your core, and are your days aligned with it?',
    ripple: ['Career', 'Learning', 'Relationships'],
    rippleWeight: 1.1,
    microPivot: 'Write one sentence answering: "What actually matters today beyond clearing my inbox?"'
  },
  {
    id: 'passion',
    name: 'Passion & Creative Flow',
    short: 'Passion',
    prompt: 'How often in the last 90 days did you create something purely for the joy of it?',
    ripple: ['Health', 'Purpose', 'Learning'],
    rippleWeight: 0.95,
    microPivot: 'Give yourself 10 guilt-free minutes to tinker, sketch, cook, or write with zero audience.'
  },
  {
    id: 'career',
    name: 'Career & Trajectory',
    short: 'Career',
    prompt: 'Does your work stretch your real strengths, or are you running on autopilot?',
    ripple: ['Finance', 'Purpose', 'Time Mastery'],
    rippleWeight: 1.05,
    microPivot: 'Advance one high-leverage project for 15 focused minutes before opening messages.'
  },
  {
    id: 'learning',
    name: 'Learning & Growth',
    short: 'Learning',
    prompt: 'Is your reading and study structured around curiosity, or reactive scrolling?',
    ripple: ['Career', 'Purpose', 'Passion'],
    rippleWeight: 1.0,
    microPivot: 'Read just two pages of your current book or save one takeaway from a long-form lecture.'
  },
  {
    id: 'time',
    name: 'Time Mastery & Space',
    short: 'Time Mastery',
    prompt: 'Do you steer your calendar and home environment, or do they steer you?',
    ripple: ['Health', 'Learning', 'Passion', 'Relationships'],
    rippleWeight: 1.35,
    microPivot: 'Protect one 25-minute calendar block tomorrow and clear one small surface in your workspace.'
  }
];

export const DEFAULT_STATE = {
  scores: { health: 6, finance: 6, relationships: 7, purpose: 6, passion: 5, career: 6, learning: 6, time: 4 },
  notes: {},
  deepWhy: '',
  tueMorning: '',
  tueMidday: '',
  tueEvening: '',
  legacyNote: '',
  milestone3Yr: '',
  yearTheme: '',
  seasons: [
    { q: 'Q1 (Jan–Mar)', theme: 'Audit & Foundation', metric: '' },
    { q: 'Q2 (Apr–Jun)', theme: 'Build Momentum', metric: '' },
    { q: 'Q3 (Jul–Sep)', theme: 'Deepen Craft & Rest', metric: '' },
    { q: 'Q4 (Oct–Dec)', theme: 'Harvest & Re-Align', metric: '' }
  ],
  goals: [
    { area: 'Time Mastery & Space', title: '', action: '' },
    { area: 'Health & Vitality', title: '', action: '' },
    { area: 'Relationships & Anchors', title: '', action: '' }
  ],
  notToDo: ''
};

export const SAMPLE_STATE = {
  scores: { health: 5, finance: 7, relationships: 8, purpose: 7, passion: 4, career: 6, learning: 7, time: 3 },
  notes: {
    time: 'Work spills into evenings and crowds out workouts and creative hobbies.',
    passion: 'Haven\'t built something just for fun in 2 months.'
  },
  deepWhy: 'I am building a calm, intentional home for my partner and future child, where curiosity, financial steadiness, and warmth are everyday defaults rather than rare luxuries.',
  tueMorning: 'I wake at 6:30 AM rested, walk 25 minutes outside before checking my phone, and share coffee and breakfast unhurried.',
  tueMidday: 'I run two protected 90-minute deep-focus blocks on meaningful creative/strategic work and wrap cleanly by 5:00 PM.',
  tueEvening: 'Phones dock at 7:00 PM. We cook together, read or tinker for 30 minutes, and wind down in bed by 10:15 PM.',
  legacyNote: 'A strong family culture documented in our values playbook, lasting local neighborhood roots, and useful creative tools that help people live calmer lives.',
  milestone3Yr: '12+ months financial runway, automatic 4x/week movement routine, Monday couples seminar thriving, and clear work-life calendar boundaries.',
  yearTheme: 'The Year of Calm Margin & Systems',
  seasons: [
    { q: 'Q1 (Jan–Mar)', theme: 'Reclaim the Calendar', metric: '3 protected focus blocks/week' },
    { q: 'Q2 (Apr–Jun)', theme: 'Vitality Baseline', metric: '7.5 hrs sleep + 4 workouts/week' },
    { q: 'Q3 (Jul–Sep)', theme: 'Creative Sandbox', metric: 'Ship 2 personal passion projects' },
    { q: 'Q4 (Oct–Dec)', theme: 'Family Systems Review', metric: 'Complete annual alignment retreat' }
  ],
  goals: [
    { area: 'Time Mastery & Space', title: 'Lock in a hard 5:30 PM work shutdown 4 nights/week', action: 'Run a 10-minute Sunday Pivot every Sunday at 6:30 PM to pre-block the week.' },
    { area: 'Health & Vitality', title: 'Restore a 10:30 PM wind-down and 3 morning strength sessions/week', action: 'Charge phone outside the bedroom starting tonight.' },
    { area: 'Passion & Creative Flow', title: 'Protect 2 hours every Saturday morning for outcome-free creating', action: 'Keep sketchbook/laptop setup ready on Friday night so friction is zero.' }
  ],
  notToDo: 'Pause unpaid side favors that don\'t match our year theme; zero work email after 6 PM; no short-form scrolling in bed.'
};
