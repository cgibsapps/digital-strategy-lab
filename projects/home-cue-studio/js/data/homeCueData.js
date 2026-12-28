export const HOME_ZONES = [
  {
    id: 'bookshelf',
    name: 'Bookshelf & Wall Art',
    eyebrow: 'Visual Defaults',
    defaultVote: 'Whatever happens to be on the bestseller rack or blank walls.',
    laws: [
      { key: 'obvious', name: '1. Make It Obvious', action: 'Place 3–5 culturally rich, identity-affirming books face-out at eye level in the living room or nursery.' },
      { key: 'attractive', name: '2. Make It Attractive', action: 'Frame artwork, photography, and family heritage maps that celebrate beauty, warmth, and joy, not only struggle.' },
      { key: 'easy', name: '3. Make It Easy', action: 'Keep a 5-book rotating basket right beside the couch so diverse storytelling takes zero digging.' },
      { key: 'satisfying', name: '4. Make It Satisfying', action: 'Let everyone pick a "Book of the Month" to add to the home library with a handwritten date note inside the cover.' }
    ]
  },
  {
    id: 'table',
    name: 'Kitchen & Dinner Table',
    eyebrow: 'Daily Conversation Hub',
    defaultVote: 'Rushed meals, phones on the table, or logistical stress recaps.',
    laws: [
      { key: 'obvious', name: '1. Make It Obvious', action: 'Put a wooden bowl for docking phones by the entryway and a small jar of curiosity/heritage prompts on the table.' },
      { key: 'attractive', name: '2. Make It Attractive', action: 'Rotate music playlists and recipes tied to both sides of your family history and global flavors.' },
      { key: 'easy', name: '3. Make It Easy', action: 'Pick one weekly theme night (e.g., Sunday Story Soup) so meaningful rituals don\'t require gourmet prep.' },
      { key: 'satisfying', name: '4. Make It Satisfying', action: 'Close dinner with one specific process appreciation ("I loved how you...") so the table feels warm.' }
    ]
  },
  {
    id: 'screens',
    name: 'Screens, Music & Media',
    eyebrow: 'Algorithmic Environment',
    defaultVote: 'Default autoplay feeds dominated by narrow tropes or high-anxiety news.',
    laws: [
      { key: 'obvious', name: '1. Make It Obvious', action: 'Pin curated, diverse documentaries, podcasts, and kids\' media profiles to Row 1 of the home TV.' },
      { key: 'attractive', name: '2. Make It Attractive', action: 'Pair Friday movie night with creators, illustrators, and storytellers from varied backgrounds.' },
      { key: 'easy', name: '3. Make It Easy', action: 'Pre-build a 10-show "Zero-Scroll Approved" list so tired evenings still default to great stories.' },
      { key: 'satisfying', name: '4. Make It Satisfying', action: 'Spend 3 fun minutes after a show asking: "Whose perspective did that story center, and who was missing?"' }
    ]
  },
  {
    id: 'village',
    name: 'Community & Calendar',
    eyebrow: 'Your Local Village',
    defaultVote: 'Accidental isolation inside work routines and homogenous social loops.',
    laws: [
      { key: 'obvious', name: '1. Make It Obvious', action: 'Mark local cultural festivals, library story hours, and neighborhood cleanups on the shared wall calendar at the start of each quarter.' },
      { key: 'attractive', name: '2. Make It Attractive', action: 'Pair community events with a favorite local bakery or park picnic so showing up feels celebratory.' },
      { key: 'easy', name: '3. Make It Easy', action: 'Join one recurring local group (e.g., EmbraceRace webinars or a neighborhood mutual-aid walk) instead of hunting from scratch.' },
      { key: 'satisfying', name: '4. Make It Satisfying', action: 'Invite one neighbor or diverse family friend over for low-stakes porch coffee or potluck once a month.' }
    ]
  }
];

export const DEFAULT_HOME_STATE = {
  activeZone: 'bookshelf',
  toggles: { 'bookshelf:obvious': true, 'table:obvious': true },
  stacks: [
    { anchor: 'After we sit down for Sunday breakfast', habit: 'We share one family history story or read a chapter from a diverse picture book.' }
  ],
  traditions: [
    { when: 'First Saturday of each season', what: 'Visit a local cultural museum, neighborhood festival, or heritage restaurant together.' }
  ],
  manifesto: {
    honesty: 'We will always tell you the real, age-appropriate truth about history and race, never hiding reality behind comfortable myths.',
    safety: 'Our home is a judgment-free sanctuary. Any painful comment, confusion, or hard question you bring home will be met with calm presence first.',
    pride: 'Your blended heritage is a superpower, not a puzzle to explain away. Every branch of your family tree is celebrated openly in this house.',
    joy: 'Knowing hard truths will never steal our warmth, humor, or bold ambition. We expect joy, deep love, and big dreams for your life.'
  }
};
