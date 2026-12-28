/* ==========================================================================
   Hit the Post — Public Radio Clock Game Data
   Plain-English broadcast timing rounds & producer cards.
   ========================================================================== */

window.HIT_THE_POST_DATA = {
  targetSec: 60.0,
  winMin: 59.0,
  winMax: 60.0,

  cards: [
    {
      id: 'underwriting',
      label: 'Sponsor Read',
      seconds: 12,
      kind: 'fill',
      color: '#237BBD',
      shortLine: '"Support for NPR comes from..."',
      note: 'Calm, steady sponsor thank-you. Great for filling a big gap.'
    },
    {
      id: 'promo',
      label: 'Tonight’s Show Promo',
      seconds: 9,
      kind: 'fill',
      color: '#111111',
      shortLine: '"Later today on All Things Considered..."',
      note: 'Teases an evening story to keep listeners tuned in.'
    },
    {
      id: 'music-bed',
      label: 'Button Music Bed',
      seconds: 8,
      kind: 'fill',
      color: '#D62021',
      shortLine: 'Warm acoustic guitar & upright bass',
      note: 'Classic public-radio transition music between segments.'
    },
    {
      id: 'followup',
      label: 'Quick Host Follow-Up',
      seconds: 7,
      kind: 'fill',
      color: '#237BBD',
      shortLine: '"Before we let you go, one fast question..."',
      note: 'Natural way to stretch a great interview a few more seconds.'
    },
    {
      id: 'station-id',
      label: 'Local Station ID Cue',
      seconds: 5,
      kind: 'fill',
      color: '#D62021',
      shortLine: '"You’re listening to your local member station."',
      note: 'Gives local stations a smooth handoff into local news or weather.'
    },
    {
      id: 'weather',
      label: 'Commuter Headline',
      seconds: 4,
      kind: 'fill',
      color: '#111111',
      shortLine: '"Rain clearing out along the East Coast..."',
      note: 'Snappy 4-second check-in when you are almost at the post.'
    },
    {
      id: 'breath',
      label: 'Calm Host Pause',
      seconds: 2,
      kind: 'fill',
      color: '#575E68',
      shortLine: 'Unrushed 2-second studio breath',
      note: 'A tiny bit of breathing room so the host does not sound rushed.'
    },
    {
      id: 'micro-fade',
      label: '1-Second Music Tail',
      seconds: 1,
      kind: 'fill',
      color: '#575E68',
      shortLine: 'Gentle chime ring-out',
      note: 'Precision 1-second nudge to land right on 01:00.0.'
    },
    {
      id: 'trim',
      label: 'Signal Host: Wrap Faster',
      seconds: -3,
      kind: 'trim',
      color: '#B45309',
      shortLine: 'Hand-wave through the studio glass',
      note: 'Shaves 3 seconds off if you accidentally packed too much!'
    }
  ],

  rounds: [
    {
      id: 'round-1',
      number: 1,
      title: 'Quiet Tuesday Morning',
      subtitle: 'Warm-up round — get a feel for the clock.',
      setup: 'Your guest gave a crisp, thoughtful answer and finished 19 seconds early. Fill the gap so the show lands between 00:59.0 and 01:00.0.',
      startElapsed: 41.0,
      requiredCardId: null,
      requiredHint: 'Any clean mix of cards works here — aim right for 60.0s.',
      liveClockSpeed: 0.45,
      cityName: 'Des Moines'
    },
    {
      id: 'round-2',
      number: 2,
      title: 'Pledge-Drive Scramble',
      subtitle: 'Local stations are waiting for their break!',
      setup: 'The interview wrapped 26 seconds early — AND the producer tapped the glass asking you to include at least one Local Station ID Cue (+5s) before the top of the hour.',
      startElapsed: 34.0,
      requiredCardId: 'station-id',
      requiredHint: 'Must include at least one "Local Station ID Cue (+5s)".',
      liveClockSpeed: 0.65,
      cityName: 'Minneapolis'
    },
    {
      id: 'round-3',
      number: 3,
      title: 'Breaking News Shuffle',
      subtitle: 'A guest ran a little long, then a quick script change opened 15.5 seconds.',
      setup: 'You have 15.5 seconds left to hit the exact 01:00.0 post, AND you need to slip in a Button Music Bed (+8s) so the tone resets before the newsroom takes over.',
      startElapsed: 44.5,
      requiredCardId: 'music-bed',
      requiredHint: 'Must include at least one "Button Music Bed (+8s)".',
      liveClockSpeed: 0.85,
      cityName: 'Portland'
    }
  ],

  badges: [
    {
      minScore: 270,
      title: 'Studio 2A Ready',
      line: 'Cool hands, zero dead air, and not a single local station cut off mid-word. Someone get you a laminated clock cheat sheet.'
    },
    {
      minScore: 200,
      title: 'Laminated Cheat Sheet Certified',
      line: 'Solid broadcast instincts! Maybe one commuter heard a brief pause, but your local member stations stayed happy.'
    },
    {
      minScore: 120,
      title: 'Saved by the Button Music',
      line: 'A little chaotic behind the glass, yet somehow you kept the feed mostly upright. Acoustic guitar rescues all.'
    },
    {
      minScore: 0,
      title: 'Cut Off Mid-Syllable',
      line: 'Your host is still politely finishing their sentence while an automated weather jingle plays across three time zones. Try another shift!'
    }
  ]
};
