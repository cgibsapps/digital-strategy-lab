/**
 * Curated Anti-Cliché Screen-Time Replacements matched by Energy, Mode, Cost & Domain
 */
export const TRIGGER_LABELS = {
    'morning-bed': 'Morning Bed-Scroll',
    'midday-slump': 'Midday Slump',
    'post-work': 'Post-Work Decompression',
    'couch': 'Couch Second-Screen',
    'late-night': 'Late-Night Rabbit Hole'
};

export const INTEREST_DOMAINS = [
    { id: 'cooking', label: 'Cooking & Food' },
    { id: 'music', label: 'Music & Audio' },
    { id: 'craft', label: 'Drawing & Craft' },
    { id: 'reading', label: 'Reading & Writing' },
    { id: 'fixing', label: 'Fixing & Building' },
    { id: 'outdoors', label: 'Walking & Nature' },
    { id: 'social', label: 'Friends & Games' },
    { id: 'movement', label: 'Light Movement' }
];

export const REPLACEMENTS = [
    { id: 'r01', title: '15-Min Ballpoint Window Sketch', energy: 'low', mode: 'making', cost: 'free', domain: 'craft', triggers: ['post-work', 'couch', 'late-night'], duration: 1.0, notes: 'Zero eraser allowed. Sketch rooflines, a mug, or whatever is across the room.' },
    { id: 'r02', title: 'Full-Album Listening Session (Phone in Another Room)', energy: 'low', mode: 'exploring', cost: 'free', domain: 'music', triggers: ['post-work', 'couch', 'late-night'], duration: 1.0, notes: 'Pick one classic album front-to-back with headphones or speakers.' },
    { id: 'r03', title: 'Paperback + Herbal Tea Wind-Down', energy: 'low', mode: 'exploring', cost: 'free', domain: 'reading', triggers: ['late-night', 'morning-bed', 'couch'], duration: 1.0, notes: 'Keep the paperback physically on top of your phone charger.' },
    { id: 'r04', title: 'Decompression Walk With Zero Podcast', energy: 'low', mode: 'moving', cost: 'free', domain: 'outdoors', triggers: ['post-work', 'midday-slump'], duration: 1.0, notes: 'Let your brain finish sorting the workday without feeding it new audio.' },
    { id: 'r05', title: 'Cook One High-Craft Weeknight Sauce or Soup', energy: 'medium', mode: 'making', cost: 'light', domain: 'cooking', triggers: ['post-work', 'couch'], duration: 1.5, notes: 'Chopping + simmering replaces mindless scrolling with a tactile payoff.' },
    { id: 'r06', title: 'Practice One Instrument or Rhythm Pattern', energy: 'medium', mode: 'making', cost: 'free', domain: 'music', triggers: ['post-work', 'couch'], duration: 1.0, notes: 'Even 25 minutes beats 90 minutes of algorithmic clips.' },
    { id: 'r07', title: 'Crossword / Logic Puzzle on Paper', energy: 'low', mode: 'exploring', cost: 'free', domain: 'reading', triggers: ['morning-bed', 'late-night', 'midday-slump'], duration: 0.5, notes: 'Print a pack or grab a real puzzle book for morning coffee.' },
    { id: 'r08', title: 'Walk & Voice-Call Someone You Miss', energy: 'medium', mode: 'social', cost: 'free', domain: 'social', triggers: ['post-work', 'midday-slump'], duration: 1.0, notes: 'Replaces passive social feeds with actual human conversation.' },
    { id: 'r09', title: 'Fix One Annoying Thing in Your Space', energy: 'medium', mode: 'making', cost: 'free', domain: 'fixing', triggers: ['post-work', 'couch'], duration: 1.0, notes: 'Sharpen kitchen knives, tighten a wobbly chair, or organize one drawer.' },
    { id: 'r10', title: 'Stretch + Foam Roll While Listening to Vinyl/Radio', energy: 'low', mode: 'moving', cost: 'free', domain: 'movement', triggers: ['post-work', 'late-night', 'couch'], duration: 1.0, notes: 'Replaces couch slump with real physical decompression.' },
    { id: 'r11', title: 'Handwrite 2 Postcards or Letters', energy: 'low', mode: 'social', cost: 'light', domain: 'reading', triggers: ['couch', 'late-night', 'morning-bed'], duration: 1.0, notes: 'Keep stamps and blank postcards on your desk.' },
    { id: 'r12', title: 'Weekend Neighborhood Pastry & Photo Walk', energy: 'high', mode: 'moving', cost: 'light', domain: 'outdoors', triggers: ['morning-bed', 'couch'], duration: 2.0, notes: 'Walk to a bakery you have never tried; take only 5 intentional photos.' },
    { id: 'r13', title: 'Bake Focaccia, Cookies, or Quick Pickles', energy: 'medium', mode: 'making', cost: 'light', domain: 'cooking', triggers: ['couch', 'post-work'], duration: 2.0, notes: 'High sensory reward and instant shareable gift for neighbors or friends.' },
    { id: 'r14', title: 'Board Game, Cards, or Chess With a Friend', energy: 'medium', mode: 'social', cost: 'free', domain: 'social', triggers: ['couch', 'post-work'], duration: 2.0, notes: 'Low-friction invite: 1 deck of cards, zero formal hosting.' },
    { id: 'r15', title: 'Library Stack Browse + Reading Cafe Hour', energy: 'medium', mode: 'exploring', cost: 'free', domain: 'reading', triggers: ['morning-bed', 'couch'], duration: 2.0, notes: 'Walk down one non-fiction aisle you never visit and grab 2 random books.' },
    { id: 'r16', title: 'Build a Curated 12-Track Playlist for a Friend', energy: 'low', mode: 'making', cost: 'free', domain: 'music', triggers: ['late-night', 'couch'], duration: 1.0, notes: 'Active curation instead of passive algorithmic autoplay.' },
    { id: 'r17', title: 'Rec League, Shooting Hoops, or Casual Bike Ride', energy: 'high', mode: 'moving', cost: 'free', domain: 'movement', triggers: ['post-work', 'morning-bed'], duration: 1.5, notes: 'Gets you out the door right before evening couch inertia locks in.' },
    { id: 'r18', title: 'Analog Collage, Origami, or Watercolor Postcard', energy: 'low', mode: 'making', cost: 'light', domain: 'craft', triggers: ['couch', 'late-night'], duration: 1.0, notes: 'Keeps restless hands busy while your mind exhales.' },
    { id: 'r19', title: 'Weekend Hardware / Thrift / Flea Market Hunt', energy: 'high', mode: 'exploring', cost: 'light', domain: 'fixing', triggers: ['morning-bed', 'couch'], duration: 2.0, notes: 'Bring a $15 cap and look for one genuinely useful object.' },
    { id: 'r20', title: '20-Min Morning Porch Coffee + Paper Notebook', energy: 'low', mode: 'exploring', cost: 'free', domain: 'reading', triggers: ['morning-bed'], duration: 0.5, notes: 'Breaks the reflex of reaching for feeds within 60 seconds of waking.' },
    { id: 'r21', title: 'Host a Casual "Bring One Snack" Porch/Patio Hour', energy: 'medium', mode: 'social', cost: 'light', domain: 'social', triggers: ['post-work', 'couch'], duration: 2.0, notes: 'Beats 2 hours of watching strangers on short-form video.' },
    { id: 'r22', title: 'Learn One Practical Knot, Fold, or Knife Skill', energy: 'low', mode: 'making', cost: 'free', domain: 'fixing', triggers: ['midday-slump', 'couch'], duration: 0.5, notes: 'Micro-craft you can master in one evening with your hands.' },
    { id: 'r23', title: 'Park Bench Bird / Tree / Architecture Spotting', energy: 'low', mode: 'exploring', cost: 'free', domain: 'outdoors', triggers: ['midday-slump', 'morning-bed', 'post-work'], duration: 1.0, notes: 'Notice 5 real things in your zip code you usually walk right past.' },
    { id: 'r24', title: 'Try One New Spice Blend or Pantry Experiment', energy: 'medium', mode: 'making', cost: 'light', domain: 'cooking', triggers: ['post-work', 'couch'], duration: 1.0, notes: 'Toast whole spices, make chili oil, or test a homemade dressing.' }
];
