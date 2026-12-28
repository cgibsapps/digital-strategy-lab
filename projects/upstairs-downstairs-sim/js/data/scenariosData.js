export const SCENARIOS = [
  {
    id: 'p1', category: 'parenting', age: 'Toddler (Age 3)', title: 'The Grocery Aisle Toy Meltdown',
    initialHeat: 84,
    setup: 'You gently take away a glass jar your toddler grabbed off a grocery shelf. They drop to the floor wailing while shoppers glance over.',
    choices: [
      {
        label: 'Manager / Immediate Logic',
        line: '"Stop crying right now! That is glass and you know better. Everybody is staring at you!"',
        heatDelta: +14,
        quality: 'bad',
        verdict: 'Heat spikes to 98%. Shaming and lecturing hit an offline upstairs brain, triggering deeper panic and louder crying.',
        unlock: null
      },
      {
        label: 'Fix / Bribe Fast',
        line: '"Okay, okay, shhh, if you stand up right now I will buy you candy at checkout."',
        heatDelta: -10,
        quality: 'mid',
        verdict: 'Short-term quiet, long-term trap. It teaches the downstairs brain that public meltdowns win negotiations.',
        unlock: null
      },
      {
        label: 'Connect & Redirect (Whole-Brain)',
        line: 'Kneel to eye level, calm voice: "You really wanted to hold that shiny jar. It is so frustrating when I have to take it away. I have to keep your hands safe, do you want to hold the cereal box or push the cart?"',
        heatDelta: -48,
        quality: 'good',
        verdict: 'Connection calms the alarm first ("Name it to tame it"), holds the safety boundary firmly, and hands back a small slice of autonomy.',
        unlock: 'Once breathing steadies: "Next aisle, you can be our official apple picker."'
      }
    ]
  },
  {
    id: 'p2', category: 'parenting', age: 'Elementary (Age 8)', title: 'Tears Over a Hard Math Worksheet',
    initialHeat: 76,
    setup: 'Your 8-year-old throws their pencil down and yells, "I am stupid! I hate math and I am never doing this!"',
    choices: [
      {
        label: 'Manager / Take Over',
        line: '"Don\'t talk like that, you\'re super smart! Move over, let me just show you how to do problems 1 through 5."',
        heatDelta: +8,
        quality: 'bad',
        verdict: 'Dismisses the feeling ("don\'t talk like that") and grabs control of the homework, silently confirming they couldn\'t handle it alone.',
        unlock: null
      },
      {
        label: 'Connect + Consultant Pivot',
        line: '"Man, your brain feels totally fried on this sheet right now. Want to take a 5-minute water break, and then tell me which single problem looks least annoying to start with?"',
        heatDelta: -44,
        quality: 'good',
        verdict: 'Validates exhaustion, lowers cortisol with a brief break, and hands agency back with a low-friction choice.',
        unlock: 'Upstairs brain back online: "Show me your strategy on #2, I\'m here as your consultant if you get stuck."'
      },
      {
        label: 'Strict Consequence',
        line: '"No screens for a week until that attitude changes and every problem is finished."',
        heatDelta: +18,
        quality: 'bad',
        verdict: 'Turns a skill frustration into a power struggle and wires math to toxic stress.',
        unlock: null
      }
    ]
  },
  {
    id: 'p3', category: 'parenting', age: 'Pre-Teen (Age 11)', title: 'Cut From the Travel Team',
    initialHeat: 80,
    setup: 'Your child gets in the car after tryouts, stares out the window, and whispers that they didn\'t make the roster.',
    choices: [
      {
        label: 'Silver-Lining Rush',
        line: '"Honestly that coach plays favorites anyway! Plus now we have our weekends back, let\'s look at the bright side."',
        heatDelta: +6,
        quality: 'bad',
        verdict: 'Rushing to silver linings accidentally signals that grief isn\'t welcome, and nudges them toward an external locus of control (blaming the coach).',
        unlock: null
      },
      {
        label: 'Non-Anxious Presence',
        line: 'Put a hand on their shoulder: "I\'m so sorry, buddy. You worked really hard for that and it hurts. I\'m right here, do you want quiet music on the ride home or do you want to vent?"',
        heatDelta: -46,
        quality: 'good',
        verdict: 'Holds spacious warmth without fixing or minimizing. Gives them control over how to process the first 20 minutes.',
        unlock: 'Later that evening: "Whenever you\'re ready, we can talk about what you want next, whether that\'s rec league, training, or trying something totally new."'
      },
      {
        label: 'Immediate Action Plan',
        line: '"Okay, tomorrow we\'re hiring a private trainer and practicing drills every morning before school."',
        heatDelta: +12,
        quality: 'bad',
        verdict: 'Your own parental anxiety jumps into Manager mode before their heart has even processed the disappointment.',
        unlock: null
      }
    ]
  },
  {
    id: 'p4', category: 'parenting', age: 'Teen (Age 15)', title: 'Curfew Blow-Up',
    initialHeat: 86,
    setup: 'Your teen walks in 35 minutes late and snaps before you speak: "You\'re the strictest parents alive! Everyone else stays out until midnight!"',
    choices: [
      {
        label: 'Match the Volume',
        line: '"Excuse me?! Do NOT walk into my house with that tone! Give me your phone right now, you\'re grounded for a month!"',
        heatDelta: +12,
        quality: 'bad',
        verdict: 'Both lids are now flipped. You joined their downstairs brain, turning a safety/trust conversation into trench warfare.',
        unlock: null
      },
      {
        label: 'Steady Boundary + Delayed Redirect',
        line: 'Low, calm voice: "I\'m really glad you\'re home safe. You\'re heated and I was worried, so tonight isn\'t the moment to hash out rules. Get some sleep, and at breakfast let\'s talk through how we rebuild curfew trust."',
        heatDelta: -50,
        quality: 'good',
        verdict: 'Models emotional mastery (co-regulation). Keeps the boundary crystal clear while refusing to debate with a flooded nervous system at 11:35 PM.',
        unlock: 'Next morning (Upstairs Brain online): "Walk me through what happened and what plan would help me trust a later curfew next month."'
      },
      {
        label: 'Cave to Avoid Conflict',
        line: '"Fine, whatever, just go to bed. I guess midnight is okay if everyone else is doing it."',
        heatDelta: -14,
        quality: 'mid',
        verdict: 'Drops heat briefly but erodes reliable guardrails, teens actually feel safer when boundaries are warm AND steady.',
        unlock: null
      }
    ]
  },
  {
    id: 'p5', category: 'parenting', age: 'Elementary (Age 9)', title: 'Hurtful Comment About Identity at School',
    initialHeat: 82,
    setup: 'At dinner your child mentions another kid told them they "don\'t look like" one of their parents and teased them about their background.',
    choices: [
      {
        label: 'Minimize / Colorblind Brush-Off',
        line: '"Oh honey, kids just say silly things, don\'t think about race, we\'re all just human on the inside."',
        heatDelta: +6,
        quality: 'bad',
        verdict: 'Leaves the child feeling unseen and unprepared. Silence teaches them that tough realities about identity aren\'t safe to bring home.',
        unlock: null
      },
      {
        label: 'Truth Foundation + Warm Validation',
        line: '"I\'m really glad you told me. That comment was unfair and it makes total sense it felt weird or hurtful. Our family\'s blend is something to be deeply proud of, how did it feel in your stomach when they said it?"',
        heatDelta: -48,
        quality: 'good',
        verdict: 'Combines emotional validation (Whole-Brain Child), identity affirmation (Nayani), and calm truth-telling without crushing joy.',
        unlock: 'Follow-up practice: "Want to brainstorm two calm comebacks you feel good using if someone says something clueless again?"'
      },
      {
        label: 'Anxious Escalation',
        line: '"Who was it?! I\'m emailing the principal and calling their parents tonight!"',
        heatDelta: +10,
        quality: 'bad',
        verdict: 'Hijacks the child\'s agency with parental alarm, making them hesitant to share future school moments for fear of drama.',
        unlock: null
      }
    ]
  },
  {
    id: 'p6', category: 'parenting', age: 'Teen (Age 16)', title: 'Wants to Quit Piano After 6 Years',
    initialHeat: 72,
    setup: 'Your teen tells you they want to quit piano lessons, something you loved and paid thousands for, so they can learn digital music production.',
    choices: [
      {
        label: 'Carpenter / Sunk-Cost Guilt',
        line: '"After everything we spent? You\'re going to regret quitting when you\'re older. You\'re finishing through senior year."',
        heatDelta: +18,
        quality: 'bad',
        verdict: 'Classic Carpenter parenting, defending your sunk cost instead of their intrinsic drive, breeding quiet resentment.',
        unlock: null
      },
      {
        label: 'Gardener / Consultant Pivot',
        line: '"Honestly my first instinct is sadness because I love hearing you play, AND it\'s your life. Walk me through what excites you about production and how you\'d finish out this month gracefully with your teacher."',
        heatDelta: -46,
        quality: 'good',
        verdict: 'Models honest self-awareness while honoring autonomy and teaching responsible transitions.',
        unlock: 'Result: Your teen stays energized about music on their own terms and learns how to exit commitments with integrity.'
      },
      {
        label: 'Detached Shrug',
        line: '"Do whatever you want, I don\'t care."',
        heatDelta: +4,
        quality: 'mid',
        verdict: 'Feels cold and withdraws supportive mentorship; consulting means staying warmly engaged without controlling.',
        unlock: null
      }
    ]
  },
  {
    id: 'c1', category: 'couples', age: 'Partner Dynamic', title: 'After-Work Venting Spiral',
    initialHeat: 78,
    setup: 'Your partner walks in exhausted, venting about a chaotic manager who dumped a last-minute project on them.',
    choices: [
      {
        label: 'Unsolicited Manager Fix',
        line: '"Well, you should have pushed back on Tuesday. Here\'s the exact email you need to send tonight to set boundaries..."',
        heatDelta: +14,
        quality: 'bad',
        verdict: 'Jumping into fix-it mode implies they mishandled their own job and adds another "boss" at home.',
        unlock: null
      },
      {
        label: 'Consultant Check-In',
        line: '"That sounds exhausting, no wonder your shoulders are up to your ears. Do you want to just vent and get a hug, or do you want to brainstorm strategy together after dinner?"',
        heatDelta: -48,
        quality: 'good',
        verdict: 'Classic Stixrud/Johnson Consultant question: validates stress first and lets your partner choose the mode of support.',
        unlock: 'Partner relaxes immediately: "Just 5 minutes to vent, then honestly I would love your eyes on my draft."'
      },
      {
        label: 'One-Up Stress',
        line: '"You think that\'s bad? Wait until you hear what happened to me today..."',
        heatDelta: +12,
        quality: 'bad',
        verdict: 'Turns co-regulation into a stress competition so neither person feels heard.',
        unlock: null
      }
    ]
  },
  {
    id: 'c2', category: 'couples', age: 'Partner Dynamic', title: 'Household Chore Micromanaging',
    initialHeat: 74,
    setup: 'You notice your partner loading the dishwasher or folding laundry differently than your preferred system, and irritation flares.',
    choices: [
      {
        label: 'Manager Correction',
        line: '"Why are you putting the bowls there? If you don\'t angle them my way they don\'t rinse properly, here, let me redo it."',
        heatDelta: +18,
        quality: 'bad',
        verdict: 'Redoing a partner\'s effort punishes initiative and trains them to stop volunteering.',
        unlock: null
      },
      {
        label: 'Surrender the Outcome (Gardener Lens)',
        line: 'Take a breath, let go of the 10% style difference, and say: "Thank you for knocking out the kitchen tonight, it feels so good walking into a clean counter."',
        heatDelta: -46,
        quality: 'good',
        verdict: 'Protects relational warmth over minor procedural perfection. Saves energy for issues that actually matter.',
        unlock: 'Bonus: If a genuine efficiency tip matters, bring it up playfully during a calm moment, never mid-chore.'
      },
      {
        label: 'Silent Resentment Fix',
        line: 'Say nothing, wait until they leave the room, then loudly rearrange everything yourself.',
        heatDelta: +10,
        quality: 'bad',
        verdict: 'Passive-aggressive managing erodes trust even faster than blunt criticism.',
        unlock: null
      }
    ]
  },
  {
    id: 'c3', category: 'couples', age: 'Partner Dynamic', title: 'Budget & Spending Anxiety',
    initialHeat: 82,
    setup: 'A surprise car repair bill hits the same week you wanted to book a weekend trip. Tension rises fast around money.',
    choices: [
      {
        label: 'Blame & Audit',
        line: '"If we hadn\'t spent so much dining out last month this wouldn\'t even be an issue!"',
        heatDelta: +16,
        quality: 'bad',
        verdict: 'Triggers shame and defensive counter-auditing instead of shared problem-solving.',
        unlock: null
      },
      {
        label: 'Us vs. The Problem (Upstairs Reset)',
        line: '"Ugh, surprise bills always spike my anxiety. Let\'s pause for 10 minutes so neither of us talks from panic, then pull up the numbers together as a team."',
        heatDelta: -48,
        quality: 'good',
        verdict: 'Names your own nervous-system state honestly ("my anxiety is spiking") and puts both partners on the same side of the table.',
        unlock: 'Team result: You tweak the trip budget calmly instead of turning a car repair into a relationship wound.'
      },
      {
        label: 'Avoidance',
        line: '"Let\'s just put it on the card and not talk about it, money talks ruin my mood."',
        heatDelta: +6,
        quality: 'mid',
        verdict: 'Pushes anxiety underground where it silently compounds into toxic stress.',
        unlock: null
      }
    ]
  },
  {
    id: 'c4', category: 'couples', age: 'Partner Dynamic', title: 'In-Law Boundary Friction',
    initialHeat: 80,
    setup: 'A relative makes a passive-aggressive comment about how you run your home or plan to raise future kids.',
    choices: [
      {
        label: 'Attack Their Family',
        line: '"Your family ALWAYS oversteps and you never stand up to them!"',
        heatDelta: +18,
        quality: 'bad',
        verdict: 'Global accusations ("always/never") force your partner to defend their family instead of aligning with you.',
        unlock: null
      },
      {
        label: 'Shared Values Alignment',
        line: '"That comment stung me a bit. I love your family, and I want us to feel like a united team. Can we decide together on one warm, clear boundary phrase for next time?"',
        heatDelta: -46,
        quality: 'good',
        verdict: 'Separates love for family from clarity of household boundaries, keeping your partner in collaborative Consultant mode.',
        unlock: 'Drafted boundary: "Thanks for caring, we\'ve put a lot of thought into our approach and we\'re sticking with it."'
      },
      {
        label: 'Swallow It Forever',
        line: 'Pretend it didn\'t bother you while silently dreading every holiday visit.',
        heatDelta: +8,
        quality: 'mid',
        verdict: 'Unspoken friction accumulates until it erupts over something small months later.',
        unlock: null
      }
    ]
  },
  {
    id: 'c5', category: 'couples', age: 'Partner Dynamic', title: 'Big Career Pivot Doubt',
    initialHeat: 72,
    setup: 'Your partner is torn about leaving a safe job for a stretch opportunity and keeps looping on worst-case scenarios.',
    choices: [
      {
        label: 'Decide For Them',
        line: '"Just take it, you\'re overthinking this. Anyone would jump at that offer."',
        heatDelta: +10,
        quality: 'bad',
        verdict: 'Removes their agency, so if the new role gets bumpy later, they feel pushed rather than self-driven.',
        unlock: null
      },
      {
        label: 'Non-Anxious Consultant',
        line: '"I trust your judgment completely, and we\'ll be steady either way. What excites you most about the leap, and what single piece of data would make the decision feel 20% clearer?"',
        heatDelta: -44,
        quality: 'good',
        verdict: 'Offers emotional safety net ("we\'ll be steady") plus one crisp thinking question that re-engages their upstairs brain.',
        unlock: 'Clarity unlock: Your partner maps the real downside and makes an empowered choice.'
      },
      {
        label: 'Project Your Own Fear',
        line: '"Honestly the market is scary right now, don\'t risk our stability."',
        heatDelta: +14,
        quality: 'bad',
        verdict: 'Transfers unexamined anxiety instead of evaluating real financial runway together.',
        unlock: null
      }
    ]
  },
  {
    id: 'c6', category: 'couples', age: 'Partner Dynamic', title: 'Sunday Evening Schedule Clash',
    initialHeat: 76,
    setup: 'Both of you realize Sunday at 8 PM that you double-booked a hectic week with zero downtime built in, and tempers get snappy.',
    choices: [
      {
        label: 'Keep Score',
        line: '"I\'ve been carrying the calendar all month, why didn\'t you check the shared invite?!"',
        heatDelta: +16,
        quality: 'bad',
        verdict: 'Scorekeeping flips both lids at 8 PM right before Monday morning.',
        unlock: null
      },
      {
        label: 'Name the Lid + Co-Regulate',
        line: '"Pause, I can hear my own voice getting sharp because I\'m tired. Let\'s take 60 seconds, grab tea, and see which one thing we can cancel or delegate this week."',
        heatDelta: -50,
        quality: 'good',
        verdict: 'Self-naming ("my lid is starting to flip") immediately disarms defensiveness and moves both partners back into problem-solving.',
        unlock: 'System win: You cancel one low-priority obligation and protect Thursday evening recovery.'
      },
      {
        label: 'Grind Through Exhausted',
        line: '"Whatever, we\'ll just power through and sleep next weekend."',
        heatDelta: +8,
        quality: 'mid',
        verdict: 'Guarantees chronic sleep debt and higher conflict heat all week.',
        unlock: null
      }
    ]
  }
];

export const DEFAULT_SCRIPTS = [
  'Do you want me to just listen, brainstorm together, or help solve this?',
  'I trust your judgment, how are you thinking about handling that?',
  'You are really frustrated right now, and that makes sense. Let\'s breathe for a minute before we figure out the next step.',
  'My own lid is starting to flip, give me 3 minutes to reset so I can hear you well.',
  'I love you too much to fight about this tonight. Let\'s talk calmly in the morning.'
];
