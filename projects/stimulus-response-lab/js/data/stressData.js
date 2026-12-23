export const STRESS_PRESETS = {
  work: [
    { text: 'Executive reorg rumors & timeline uncertainty', bucket: 'unsorted' },
    { text: 'Coworker moods and office gossip', bucket: 'unsorted' },
    { text: 'Updating my crisp accomplishments brag-doc this week', bucket: 'unsorted' },
    { text: 'Protecting my 6 PM shutdown so work stress stays out of dinner', bucket: 'unsorted' },
    { text: 'Whether leadership picks Plan A or Plan B', bucket: 'unsorted' },
    { text: 'Scheduling 2 calm networking coffee chats', bucket: 'unsorted' }
  ],
  money: [
    { text: 'Inflation and sudden repair quotes', bucket: 'unsorted' },
    { text: 'Getting two competing repair estimates calmly', bucket: 'unsorted' },
    { text: 'Pausing 2 non-essential subscriptions for 60 days', bucket: 'unsorted' },
    { text: 'Regret about not predicting the expense earlier', bucket: 'unsorted' },
    { text: 'Holding a calm team budget huddle with my partner', bucket: 'unsorted' }
  ],
  family: [
    { text: 'Relatives offering unsolicited parenting opinions', bucket: 'unsorted' },
    { text: 'Protecting our Sunday evening wind-down hour', bucket: 'unsorted' },
    { text: 'Choosing a warm, clear boundary sentence ahead of time', bucket: 'unsorted' },
    { text: 'How extended family reacts to our boundaries', bucket: 'unsorted' },
    { text: 'Prioritizing 7.5 hours of sleep before big gatherings', bucket: 'unsorted' }
  ]
};

export const MEANING_PATHS = [
  {
    id: 'creation',
    title: 'Path 1: Work & Creation',
    sub: 'Build, fix, or contribute one concrete thing.',
    prompt: 'What single small artifact, boundary, or helpful action can I create inside this tough week?'
  },
  {
    id: 'love',
    title: 'Path 2: Love & Connection',
    sub: 'Anchor in the people and beauty still right in front of you.',
    prompt: 'Who in my home or circle can I show steady warmth to tonight despite external noise?'
  },
  {
    id: 'courage',
    title: 'Path 3: Courageous Attitude',
    sub: 'When facts cannot change immediately, choose who you are inside them.',
    prompt: 'Five years from now, what version of myself will I be proud of having shown up as this week?'
  }
];
