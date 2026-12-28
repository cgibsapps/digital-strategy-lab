export const JARGON_RULES = [
    {
        pattern: /\baround the bend\b/gi,
        phrase: 'around the bend',
        polite: 'coming up in the next few weeks',
        real: 'vaguely planned with no actual date attached',
        blunt: 'nobody has put this on a calendar yet'
    },
    {
        pattern: /\bput a pin in (it|that|this)\b/gi,
        phrase: 'put a pin in it',
        polite: 'revisit this after the current sprint',
        real: 'drop this idea into a drawer and probably never open it again',
        blunt: 'we are quietly burying this topic forever'
    },
    {
        pattern: /\bcircle back\b/gi,
        phrase: 'circle back',
        polite: 'follow up next week',
        real: 'pretend we will follow up even though nobody ever circles back',
        blunt: 'this conversation is officially over and neither of us is emailing again'
    },
    {
        pattern: /\bper my last email\b/gi,
        phrase: 'per my last email',
        polite: 'as noted in my earlier message',
        real: 'I already answered this two days ago',
        blunt: 'please read the email I literally just sent you'
    },
    {
        pattern: /\bmove the needle\b/gi,
        phrase: 'move the needle',
        polite: 'produce a measurable improvement',
        real: 'actually make a difference leadership notices',
        blunt: 'do something that isn\'t busywork'
    },
    {
        pattern: /\bboil the ocean\b/gi,
        phrase: 'boil the ocean',
        polite: 'take on too much scope at once',
        real: 'overcomplicate a simple task',
        blunt: 'build a 90-tab spreadsheet for a 10-minute job'
    },
    {
        pattern: /\blow[- ]hanging fruit\b/gi,
        phrase: 'low-hanging fruit',
        polite: 'quick early wins',
        real: 'the easiest tasks we can finish before the meeting',
        blunt: 'the obvious stuff we should have fixed months ago'
    },
    {
        pattern: /\btake this offline\b/gi,
        phrase: 'take this offline',
        polite: 'discuss the details separately',
        real: 'stop arguing about this in front of 14 people',
        blunt: 'please stop talking so we can end this Zoom call on time'
    },
    {
        pattern: /\bdouble[- ]click on\b/gi,
        phrase: 'double-click on',
        polite: 'look closer at',
        real: 'spend 15 more minutes talking about',
        blunt: 'over-analyze'
    },
    {
        pattern: /\bunpack\b/gi,
        phrase: 'unpack',
        polite: 'review step by step',
        real: 'figure out what actually broke in',
        blunt: 'untangle the mess inside'
    },
    {
        pattern: /\bcross[- ]functional synergies?\b/gi,
        phrase: 'cross-functional synergy',
        polite: 'team collaboration',
        real: 'getting two departments to talk to each other',
        blunt: 'asking another team for a favor without extra budget'
    },
    {
        pattern: /\bsynerg(y|ies|istic)\b/gi,
        phrase: 'synergy',
        polite: 'helpful overlap',
        real: 'working together smoothly',
        blunt: 'two teams doing one job'
    },
    {
        pattern: /\bbandwidth\b/gi,
        phrase: 'bandwidth',
        polite: 'available time',
        real: 'time and energy left in the week',
        blunt: 'sanity left before 5 PM'
    },
    {
        pattern: /\balign on\b/gi,
        phrase: 'align on',
        polite: 'agree on',
        real: 'get everyone to stop disagreeing about',
        blunt: 'have a 45-minute meeting to decide'
    },
    {
        pattern: /\bsocialize\b/gi,
        phrase: 'socialize',
        polite: 'share early for feedback',
        real: 'warn executives before surprising them with',
        blunt: 'gently brace leadership for'
    },
    {
        pattern: /\bparadigm shift\b/gi,
        phrase: 'paradigm shift',
        polite: 'meaningful change in approach',
        real: 'a new tool or process',
        blunt: 'changing the template again'
    },
    {
        pattern: /\bideate\b/gi,
        phrase: 'ideate',
        polite: 'brainstorm',
        real: 'throw ideas on a whiteboard',
        blunt: 'stare at a blank Miro board together'
    },
    {
        pattern: /\bleverage\b/gi,
        phrase: 'leverage',
        polite: 'use',
        real: 'reuse what we already have',
        blunt: 'use'
    },
    {
        pattern: /\btouch base\b/gi,
        phrase: 'touch base',
        polite: 'check in briefly',
        real: 'ask for a status update',
        blunt: 'see if you actually started that thing'
    },
    {
        pattern: /\bquick ping\b/gi,
        phrase: 'quick ping',
        polite: 'short reminder',
        real: 'friendly nudge because this is overdue',
        blunt: 'polite panic message'
    },
    {
        pattern: /\bnet[- ]new\b/gi,
        phrase: 'net-new',
        polite: 'brand-new',
        real: 'starting from scratch',
        blunt: 'extra work we didn\'t plan for'
    },
    {
        pattern: /\bvalue[- ]add\b/gi,
        phrase: 'value-add',
        polite: 'useful benefit',
        real: 'something actually helpful',
        blunt: 'free bonus work'
    },
    {
        pattern: /\bhard stop\b/gi,
        phrase: 'hard stop',
        polite: 'firm end time',
        real: 'I need to leave this call on time',
        blunt: 'I am closing Zoom at :00 even mid-sentence'
    },
    {
        pattern: /\bthought leadership\b/gi,
        phrase: 'thought leadership',
        polite: 'expert commentary',
        real: 'a LinkedIn post with opinions',
        blunt: 'a blog post written by committee'
    },
    {
        pattern: /\bdeliverables?\b/gi,
        phrase: 'deliverable',
        polite: 'finished item',
        real: 'the actual file or page we promised',
        blunt: 'the thing people actually care about'
    },
    {
        pattern: /\bscalable ecosystems?\b/gi,
        phrase: 'scalable ecosystem',
        polite: 'repeatable setup',
        real: 'a couple of connected tools',
        blunt: 'two spreadsheets and a prayer'
    }
];

export const CORPORATE_SAMPLES = [
    {
        id: 'latrellPing',
        label: 'LaTrell Jackson Eye Roll Special',
        text: 'The thing is, we have a big Regalata Themall launch around the bend so let us put a pin in the actual user questions, circle back next Thursday, and leverage our scalable ecosystem to align on cross functional synergies.'
    },
    {
        id: 'classicSync',
        label: 'Classic Alignment Email',
        text: 'Per my last email, let\'s circle back to align on cross-functional synergies and unpack our low-hanging fruit. We don\'t want to boil the ocean given limited bandwidth, so let\'s take this offline and double-click on net-new deliverables that truly move the needle.'
    },
    {
        id: 'fridayPing',
        label: 'Friday 4:30 PM "Quick Ping"',
        text: 'Just a quick ping to touch base! Can we ideate a paradigm shift for our thought leadership and socialize it before my hard stop at 5? Looking for a quick value-add we can leverage across our scalable ecosystem.'
    },
    {
        id: 'cleanBaseline',
        label: 'Already Plain Human',
        text: 'Let\'s review the homepage draft together on Tuesday morning, cut the two confusing paragraphs, and publish the updated guide by Thursday afternoon.'
    }
];
