/* ==========================================================================
   Hit the Post: Public Radio Clock Game Data (v2)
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
      note: 'Steady sponsor thank-you. Good for filling a bigger gap.'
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
      shortLine: 'Acoustic guitar and upright bass',
      note: 'Classic public-radio transition music between segments.'
    },
    {
      id: 'extra-q',
      label: 'One More Question',
      seconds: 7,
      kind: 'fill',
      color: '#237BBD',
      shortLine: '"Before we let you go, one quick question..."',
      note: 'Easy way to stretch a good interview a few more seconds.'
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
      note: 'Short 4-second update when you are almost at the post.'
    },
    {
      id: 'breath',
      label: 'Short Host Pause',
      seconds: 2,
      kind: 'fill',
      color: '#575E68',
      shortLine: 'Easy 2-second studio pause',
      note: 'A little breathing room so the host does not sound rushed.'
    },
    {
      id: 'micro-fade',
      label: '1-Second Music Tail',
      seconds: 1,
      kind: 'fill',
      color: '#575E68',
      shortLine: 'Soft chime ring-out',
      note: 'Small 1-second nudge to land right on 01:00.0.'
    },
    {
      id: 'trim',
      label: 'Signal Host: Wrap Faster',
      seconds: -3,
      kind: 'trim',
      color: '#B45309',
      shortLine: 'Hand wave through the studio glass',
      note: 'Shaves 3 seconds off if you packed a little too much in.'
    }
  ],

  rounds: [
    {
      id: 'round-1',
      number: 1,
      title: 'Quiet Tuesday Morning',
      subtitle: 'Warm-up round to get a feel for the clock.',
      setup: 'Your guest gave a short, clear answer and wrapped 19 seconds early. Fill the gap so the show lands between 00:59.0 and 01:00.0.',
      startElapsed: 41.0,
      requiredCardId: null,
      requiredHint: 'Any mix of cards works here. Aim right for 60.0s.',
      liveClockSpeed: 0.45,
      cityName: 'Des Moines'
    },
    {
      id: 'round-2',
      number: 2,
      title: 'Pledge-Drive Scramble',
      subtitle: 'Local stations are waiting for their break.',
      setup: 'The interview wrapped 26 seconds early, and the producer tapped the glass asking for at least one Local Station ID Cue (+5s) before the top of the hour.',
      startElapsed: 34.0,
      requiredCardId: 'station-id',
      requiredHint: 'Include at least one "Local Station ID Cue (+5s)".',
      liveClockSpeed: 0.65,
      cityName: 'Minneapolis'
    },
    {
      id: 'round-3',
      number: 3,
      title: 'Breaking News Shuffle',
      subtitle: 'A quick script change opened 15.5 seconds.',
      setup: 'You have 15.5 seconds left to hit the exact 01:00.0 post, and you need a Button Music Bed (+8s) so the tone resets before the newsroom comes on.',
      startElapsed: 44.5,
      requiredCardId: 'music-bed',
      requiredHint: 'Include at least one "Button Music Bed (+8s)".',
      liveClockSpeed: 0.85,
      cityName: 'Portland'
    }
  ],

  badges: [
    {
      minScore: 270,
      title: 'Studio 2A Ready',
      line: 'Steady hands, no dead air, and every local station got a clean handoff. You definitely belong behind the glass.'
    },
    {
      minScore: 200,
      title: 'Clock Sheet Certified',
      line: 'Nice shift! Maybe one commuter noticed a short pause, but the local stations stayed right on schedule.'
    },
    {
      minScore: 120,
      title: 'Saved by the Button Music',
      line: 'Things got a little bumpy behind the glass, but you kept the show moving and landed on your feet.'
    },
    {
      minScore: 0,
      title: 'Cut Off Mid-Word',
      line: 'Your host was still finishing a sentence when the local weather jingle kicked in. Give it another shift!'
    }
  ]
};
