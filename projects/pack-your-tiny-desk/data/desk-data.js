/* ==========================================================================
   Pack Your Tiny Desk — Shelf Objects, Crowd Vibes & Curated Setlists
   16 quirky objects (mixing real Tiny Desk shelf lore with everyday public
   radio charm), 3 crowd vibes, and 4 starter 3-song acoustic setlists.
   ========================================================================== */

window.TINY_DESK_DATA = {
  shelfItems: [
    {
      id: 'emmy-hat',
      name: 'Emmy Award Hat Rack',
      tag: 'Real Tiny Desk Lore',
      color: '#D4A017',
      story: 'An actual Emmy statuette casually holding a baseball cap behind the desk — peak humble public-radio energy.',
      svg: '<path d="M18 38h20l-2-5H20l-2 5zm7-5h6v-8h-6v8zm3-18c-4 0-7 3-7 7h14c0-4-3-7-7-7z" fill="#D4A017"/><path d="M19 15c2-5 16-5 18 0H19z" fill="#D62021"/><rect x="17" y="14" width="22" height="3" rx="1.5" fill="#111111"/>'
    },
    {
      id: 'sleigh-bells',
      name: 'Office Sleigh Bells',
      tag: 'Real Tiny Desk Lore',
      color: '#C0392B',
      story: 'Borrowed as a joke during a holiday office prank years ago and quietly turned into permanent desk percussion.',
      svg: '<rect x="12" y="18" width="32" height="7" rx="3.5" fill="#8B3A2B"/><circle cx="18" cy="29" r="4.5" fill="#E6B800"/><circle cx="28" cy="31" r="4.5" fill="#E6B800"/><circle cx="38" cy="29" r="4.5" fill="#E6B800"/><circle cx="18" cy="29" r="1.4" fill="#111"/><circle cx="28" cy="31" r="1.4" fill="#111"/><circle cx="38" cy="29" r="1.4" fill="#111"/>'
    },
    {
      id: 'rainforest-box',
      name: 'Rainforest Smoke Alarm Box',
      tag: 'Real Tiny Desk Lore',
      color: '#1B7A4A',
      story: 'A famous gag gift box tucked on the shelf with an NPR inside joke printed right on the side.',
      svg: '<rect x="13" y="10" width="30" height="28" rx="4" fill="#1B7A4A"/><rect x="17" y="14" width="22" height="10" rx="2" fill="#FFFFFF"/><circle cx="28" cy="31" r="4" fill="#D62021"/><circle cx="28" cy="31" r="1.5" fill="#FFFFFF"/>'
    },
    {
      id: 'mini-diorama',
      name: 'Fan-Made Mini Diorama',
      tag: 'Real Tiny Desk Lore',
      color: '#237BBD',
      story: 'A tiny shoebox-sized replica of the desk itself, sent in by a listener with way better craft-glue skills than us.',
      svg: '<rect x="11" y="13" width="34" height="25" rx="3" fill="#237BBD"/><rect x="15" y="17" width="26" height="17" fill="#FAF8F4"/><rect x="19" y="27" width="18" height="6" fill="#9C6644"/><circle cx="28" cy="23" r="3" fill="#D62021"/>'
    },
    {
      id: 'toy-duck',
      name: 'Yellow Toy Duck',
      tag: 'Real Tiny Desk Lore',
      color: '#F59E0B',
      story: 'Silently judges every soundcheck from the second shelf without ever missing a beat.',
      svg: '<ellipse cx="29" cy="29" rx="11" ry="8" fill="#FBBF24"/><circle cx="22" cy="19" r="6" fill="#FBBF24"/><polygon points="16,19 11,21 16,23" fill="#EA580C"/><circle cx="21" cy="18" r="1.4" fill="#111"/>'
    },
    {
      id: 'toy-keyboard',
      name: 'Mini Toy Keyboard',
      tag: 'Desk Percussion',
      color: '#111111',
      story: 'At least three Grammy winners have spotted this 2-octave plastic synth and immediately insisted on playing it live.',
      svg: '<rect x="10" y="16" width="36" height="20" rx="3" fill="#111111"/><rect x="13" y="21" width="30" height="12" fill="#FFFFFF"/><rect x="17" y="21" width="3" height="7" fill="#111"/><rect x="23" y="21" width="3" height="7" fill="#111"/><rect x="31" y="21" width="3" height="7" fill="#111"/><rect x="37" y="21" width="3" height="7" fill="#111"/>'
    },
    {
      id: 'vinyl-stack',
      name: 'Stack of Unopened Vinyl',
      tag: 'Music Desk',
      color: '#D62021',
      story: 'Promo records piled six inches high with sticky notes reading "listen before Friday meeting!"',
      svg: '<rect x="11" y="29" width="34" height="6" rx="1.5" fill="#237BBD"/><rect x="13" y="23" width="30" height="6" rx="1.5" fill="#111111"/><rect x="12" y="17" width="32" height="6" rx="1.5" fill="#D62021"/><circle cx="28" cy="13" r="5" fill="#222"/><circle cx="28" cy="13" r="1.8" fill="#D62021"/>'
    },
    {
      id: 'tote-bag',
      name: '1998 Canvas Tote Bag',
      tag: 'Public Radio Classic',
      color: '#C8A97E',
      story: 'Softened by 28 years of farmers market runs and pledge-drive loyalty. Practically indestructible.',
      svg: '<path d="M21 16c0-6 14-6 14 0" fill="none" stroke="#8C6D46" stroke-width="2.5"/><rect x="15" y="16" width="26" height="22" rx="3" fill="#E6D7BC" stroke="#8C6D46" stroke-width="1.5"/><rect x="20" y="23" width="5" height="7" fill="#D62021"/><rect x="26" y="23" width="5" height="7" fill="#111"/><rect x="32" y="23" width="5" height="7" fill="#237BBD"/>'
    },
    {
      id: 'iced-coffee',
      name: 'Emergency Iced Coffee',
      tag: 'DC Workday Fuel',
      color: '#6F4E37',
      story: 'Essential fuel for surviving a 9:30 AM soundcheck and a 4:00 PM deadline in the same hallway.',
      svg: '<path d="M19 16h18l-2.5 22h-13L19 16z" fill="#A47148"/><path d="M19 16h18v5H19z" fill="#F3E5D8"/><rect x="27" y="8" width="2.5" height="12" fill="#1B7A4A"/><rect x="18" y="14" width="20" height="3" rx="1.5" fill="#DCE0E5"/>'
    },
    {
      id: 'potted-plant',
      name: 'Optimistic Desk Plant',
      tag: 'Office Flora',
      color: '#1B7A4A',
      story: 'Somehow thrives under fluorescent office lights and occasional applause.',
      svg: '<path d="M20 27h16l-2.5 11h-11L20 27z" fill="#C25934"/><path d="M28 27c-8-2-10-11-3-14 3 4 3 9 3 14z" fill="#1B7A4A"/><path d="M28 27c8-2 10-11 3-14-3 4-3 9-3 14z" fill="#2CA368"/>'
    },
    {
      id: 'boombox',
      name: 'Retro Cassette Boombox',
      tag: 'Analog Vibes',
      color: '#374151',
      story: 'No Wi-Fi, no algorithm, two giant knobs — still looks cooler than any smart speaker.',
      svg: '<rect x="10" y="16" width="36" height="21" rx="3" fill="#2D333B"/><path d="M18 16v-4h20v4" fill="none" stroke="#111" stroke-width="2.5"/><circle cx="18" cy="27" r="5" fill="#111" stroke="#9AA3AE" stroke-width="1.5"/><circle cx="38" cy="27" r="5" fill="#111" stroke="#9AA3AE" stroke-width="1.5"/><rect x="25" y="23" width="6" height="6" rx="1" fill="#D62021"/>'
    },
    {
      id: 'ukulele',
      name: 'Tiny Desk Ukulele',
      tag: 'Always Ready',
      color: '#B45309',
      story: 'Leaning right behind the chair in case an artist wants an impromptu encore.',
      svg: '<circle cx="24" cy="30" r="7" fill="#C67B30"/><circle cx="26" cy="24" r="5" fill="#C67B30"/><circle cx="25" cy="28" r="2.2" fill="#4A2511"/><rect x="29" y="10" width="3.5" height="14" transform="rotate(24 29 10)" fill="#783F1A"/>'
    },
    {
      id: 'headphones',
      name: 'Well-Loved Studio Cans',
      tag: 'Audio Craft',
      color: '#111111',
      story: 'Coiled cord, slightly scuffed earpads, and 10,000 hours of careful tape edits behind them.',
      svg: '<path d="M16 27v-4c0-7 5-12 12-12s12 5 12 12v4" fill="none" stroke="#111111" stroke-width="3.5"/><rect x="12" y="24" width="6" height="12" rx="3" fill="#D62021"/><rect x="38" y="24" width="6" height="12" rx="3" fill="#237BBD"/>'
    },
    {
      id: 'notebook',
      name: 'Dog-Eared Interview Pad',
      tag: 'Reporting',
      color: '#237BBD',
      story: 'Filled with half-legible follow-up questions and one grocery list on the back page.',
      svg: '<rect x="16" y="10" width="24" height="28" rx="3" fill="#237BBD"/><rect x="20" y="16" width="16" height="2.5" fill="#FFFFFF"/><rect x="20" y="21" width="13" height="2.5" fill="#FFFFFF"/><rect x="20" y="26" width="15" height="2.5" fill="#FFFFFF"/>'
    },
    {
      id: 'bobblehead',
      name: 'Mystery Bobblehead',
      tag: 'Office Mascot',
      color: '#6D3B7D',
      story: 'Nobody remembers who brought it in 2017, but everyone agrees it can never leave.',
      svg: '<rect x="21" y="34" width="14" height="4" rx="1" fill="#111"/><path d="M23 24h10l2 10H21l2-10z" fill="#237BBD"/><circle cx="28" cy="16" r="7.5" fill="#F3C69F"/><circle cx="25.5" cy="15" r="1.2" fill="#111"/><circle cx="30.5" cy="15" r="1.2" fill="#111"/><path d="M25.5 19c1.5 1.5 3.5 1.5 5 0" fill="none" stroke="#111" stroke-width="1.3"/>'
    },
    {
      id: 'warm-lamp',
      name: 'Warm Brass Desk Lamp',
      tag: 'Cozy Glow',
      color: '#D97706',
      story: 'Turns a fluorescent Tuesday office corner into the warmest little venue in Washington.',
      svg: '<rect x="20" y="34" width="16" height="4" rx="1.5" fill="#92400E"/><path d="M28 34V21l-5-6" fill="none" stroke="#B45309" stroke-width="3"/><polygon points="15,18 28,11 32,20 18,22" fill="#F59E0B"/>'
    }
  ],

  crowdVibes: [
    {
      id: 'tuesday-lunch',
      label: '15 Staffers on a Tuesday Lunch',
      desc: 'Quiet, intimate hallway crowd holding sandwiches and grinning from behind monitors.',
      count: 6
    },
    {
      id: 'packed-hallway',
      label: 'Packed Hallway Standing Room',
      desc: 'Word got out at 10 AM — people are perched on rolling chairs three rows deep.',
      count: 13
    },
    {
      id: 'friday-groove',
      label: 'Friday Afternoon Office Groove',
      desc: 'Phones away, shoulders swaying, everyone pretending they do not have one last email to send.',
      count: 10
    }
  ],

  starterPresets: [
    {
      id: 'indie-folk',
      label: 'Warm Indie & Folk',
      artist: 'Phoebe Bridgers & Friends (Dream Set)',
      hostNote: 'Recorded on a rainy Thursday right after the morning news meeting.',
      shelf: ['emmy-hat', 'tote-bag', 'potted-plant', 'warm-lamp', 'vinyl-stack'],
      songs: [
        { title: 'Motion Sickness', artist: 'Phoebe Bridgers', note: 'Stripped-down acoustic opener' },
        { title: 'Dreams Tonite', artist: 'Alvvays', note: 'Quiet vocal harmonies in the hallway' },
        { title: 'Harvest Moon', artist: 'Neil Young', note: 'Surprise acoustic sing-along closer' }
      ]
    },
    {
      id: 'neo-soul',
      label: 'Neo-Soul & Groove',
      artist: 'Anderson .Paak & The Free Nationals (Dream Set)',
      hostNote: 'Standing room only by the second chorus — zero people looking at their laptops.',
      shelf: ['sleigh-bells', 'boombox', 'iced-coffee', 'toy-keyboard', 'headphones'],
      songs: [
        { title: 'Come Down', artist: 'Anderson .Paak', note: 'Tight snare & office head-nods' },
        { title: 'Cranes in the Sky', artist: 'Solange', note: 'Hushed room, horn section tucked by the shelves' },
        { title: 'Electric Relaxation', artist: 'A Tribe Called Quest', note: 'Laid-back upright bass flip' }
      ]
    },
    {
      id: 'afternoon-jazz',
      label: 'Late-Afternoon Jazz',
      artist: 'Robert Glasper & Friends (Dream Set)',
      hostNote: 'Warm Rhodes keys drifting past the fundraising desks at 3:30 PM.',
      shelf: ['rainforest-box', 'mini-diorama', 'vinyl-stack', 'warm-lamp', 'notebook'],
      songs: [
        { title: 'Afro Blue', artist: 'Robert Glasper', note: 'Unrushed piano & cymbal brush opener' },
        { title: 'Blue in Green', artist: 'Miles Davis', note: 'Pin-drop quiet in the office' },
        { title: 'Red Clay', artist: 'Freddie Hubbard', note: 'Big brass finish that wakes up the fourth floor' }
      ]
    },
    {
      id: 'acoustic-roots',
      label: 'Roots & Strings',
      artist: 'Khruangbin + Leon Bridges (Dream Set)',
      hostNote: 'Golden-hour DC light coming through the office windows.',
      shelf: ['ukulele', 'toy-duck', 'tote-bag', 'bobblehead', 'potted-plant'],
      songs: [
        { title: 'Texas Sun', artist: 'Khruangbin & Leon Bridges', note: 'Easygoing guitar bounce' },
        { title: 'Beyond', artist: 'Leon Bridges', note: 'Pure warmth in one take' },
        { title: 'White Gloves', artist: 'Khruangbin', note: 'Soft, swaying closer' }
      ]
    }
  ]
};
