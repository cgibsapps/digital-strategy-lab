window.REDWOOD_TALENT_DATA = {
  modules: [
    {
      id: 'skill-lab',
      number: '01',
      accent: '#B51F29',
      viewScope: 'both',
      tag: 'SME + T&L Views',
      teamTitle: 'Shared AI Skill Lab & Prompt Pack',
      teamSummary: 'Write, test, version, and document shared Claude Skills for teammates and SME authors, then test one live on raw manager notes.',
      smeTitle: 'Copy Ready SME Prompt Cards',
      smeSummary: 'Pick a tested prompt card, paste rough notes, and get a clean starting draft that already matches Redwood standards.',
      realWorldNote: 'When busy HR partners and managers paste rough notes into raw AI chat, courses drift off brand and lose accuracy. Tested shared skills keep everyone consistent without slowing them down.'
    },
    {
      id: 'storyboarder',
      number: '02',
      accent: '#1C5C49',
      viewScope: 'both',
      tag: 'Learner + ID Views',
      teamTitle: 'Raw to Ready Course & Video Storyboarder',
      teamSummary: 'Turn incomplete notes into clear outlines, select the right adult learning format, and preview a playable 60 second captioned learning video.',
      smeTitle: '60 Second Captioned Lesson Preview',
      smeSummary: 'Watch how a busy new manager or new hire experiences the finished 60 second captioned video and quick takeaway card inside 360Learning.',
      realWorldNote: 'Not every HR update needs a 45 minute slide course. Pairing format judgment with a tight 60 second captioned video saves employee attention and build time.'
    },
    {
      id: 'kanban',
      number: '03',
      accent: '#1A1716',
      viewScope: 'team-only',
      tag: 'T&L Only',
      teamTitle: 'Talent & Learning Kanban Pull Board',
      teamSummary: 'Partner with the Senior Manager to weigh requests, recommend formats, pull work cleanly, and enforce a WIP cap of 3 active builds.',
      smeTitle: '',
      smeSummary: '',
      realWorldNote: 'Drive by Slack asks derail high priority leadership programs. A visible Kanban pull board with a strict active build cap keeps delivery predictable.'
    },
    {
      id: 'qa-gate',
      number: '04',
      accent: '#B51F29',
      viewScope: 'team-only',
      tag: 'T&L Only',
      teamTitle: '360Learning, SCORM & Caption QA Gate',
      teamSummary: 'Review AI assisted courses and videos through a locked 6 point check covering SME accuracy, WCAG contrast, WebVTT captions, and SCORM completion.',
      smeTitle: '',
      smeSummary: '',
      realWorldNote: 'Missing captions or a Rise SCORM package that sticks at 99 percent triggers instant support tickets. Locking the publish button stops avoidable errors before launch.'
    },
    {
      id: 'hris-desk',
      number: '05',
      accent: '#1C5C49',
      viewScope: 'team-only',
      tag: 'T&L Only',
      teamTitle: 'Learner Support & HRIS Sync Troubleshooter',
      teamSummary: 'Diagnose 360Learning learner issues, separate LMS settings from HRIS sync breaks and vendor bugs, and generate clean escalation packets.',
      smeTitle: '',
      smeSummary: '',
      realWorldNote: 'When an overnight HRIS department rename drops 14 new hires out of onboarding, teams lose days guessing who owns the fix. Payload diffs cut straight to root cause.'
    },
    {
      id: 'spaces-pulse',
      number: '06',
      accent: '#1A1716',
      viewScope: 'team-only',
      tag: 'T&L Only',
      teamTitle: 'Learning Spaces & SME Coaching Pulse',
      teamSummary: 'Monitor internal 360Learning spaces, see which SME authors use shared skills, send friendly 15 minute coaching notes, and export monthly reports.',
      smeTitle: '',
      smeSummary: '',
      realWorldNote: 'Templates collect dust without light coaching. Tracking which authors skip shared skills lets you offer quick, friendly help before messy drafts pile up.'
    }
  ],

  decisionScenarios: [
    {
      id: 'dec-reply-all',
      group: 'HR Operations Ask',
      label: 'HR wants a 30 minute mandatory course because someone hit Reply All on an internal email.',
      route: 'SHARE_SKILL',
      routeLabel: 'Skip Course: Send Job Aid + Slack Tip',
      why: 'A single email slip is a habit reminder, not a skill gap. Building a full course wastes hours and teaches employees to ignore internal training.',
      nextStep: 'Partner with the Senior Manager on the Kanban board to redirect this into a 3 line Slack tip and update the New Hire Email Etiquette card.',
      moduleId: 'kanban'
    },
    {
      id: 'dec-manager-notes',
      group: 'Leadership Development',
      label: 'A busy VP drops 4 pages of raw bullet notes on giving tough feedback during 1 on 1 meetings.',
      route: 'BUILD_COURSE',
      routeLabel: 'Run Shared Skill + Build 60s Video',
      why: 'Raw leadership notes hold great judgment but fail as slides. Running them through a tested Claude Skill turns them into a tight outline and captioned video fast.',
      nextStep: 'Load the notes in Tool 01, verify policy flags with the VP, preview the 60 second captioned video, and clear the Tool 04 QA gate.',
      moduleId: 'skill-lab'
    },
    {
      id: 'dec-sme-slop',
      group: 'SME Author Coaching',
      label: 'An internal SME pasted raw AI text directly into a 360Learning draft filled with buzzwords and missing alt text.',
      route: 'COACH_1ON1',
      routeLabel: 'Friendly 15 Minute Coaching Check',
      why: 'Quietly rewriting their draft fixes today only. A quick 15 minute walkthrough of the shared prompt card helps them draft cleaner material every quarter.',
      nextStep: 'Open Tool 06, send a warm coaching note with the SME copy card link, and walk through one paragraph together.',
      moduleId: 'spaces-pulse'
    },
    {
      id: 'dec-hris-drop',
      group: 'Platform & Integration',
      label: 'Fourteen new hires started Monday morning and none of them see the New Hire Onboarding space in 360Learning.',
      route: 'ESCALATE_HRIS',
      routeLabel: 'Triage Payload + Escalate to HRIS',
      why: 'A group wide enrollment drop right after a start date almost always points to an HRIS field mapping change or nightly sync failure rather than an individual login glitch.',
      nextStep: 'Inspect the nightly payload diff in Tool 05, enroll the 14 new hires manually as an immediate unblock, and hand HRIS the exact field mismatch packet.',
      moduleId: 'hris-desk'
    },
    {
      id: 'dec-scorm-99',
      group: 'Publishing Quality',
      label: 'Learners finish an Articulate Rise compliance module, yet 360Learning leaves their status stuck at 99 percent.',
      route: 'BUILD_COURSE',
      routeLabel: 'Fix SCORM Setting + Reverify QA Gate',
      why: 'Rise packages exported with a 100 percent scroll requirement fail when a learner skips one optional accordion block. Switching tracking to a completion block fixes it cleanly.',
      nextStep: 'Confirm the Articulate Rise export trigger in Tool 04 and test a fresh learner run before republishing to 360Learning.',
      moduleId: 'qa-gate'
    }
  ],

  skills: [
    {
      id: 'manager-coaching-scenario',
      fileName: 'manager_coaching_scenario.md',
      title: 'Manager Coaching Scenario Skill',
      version: 'v1.3',
      owner: 'Talent & Learning',
      audience: 'People Leader Lab & SME Authors',
      bestFor: 'Turning raw HR or VP feedback notes into practical 1 on 1 coaching scripts and 60 second video storyboards.',
      smeQuickSteps: [
        'Copy the prompt card below into Claude.',
        'Paste your rough notes or meeting bullet dump underneath the line.',
        'Check any yellow Human Review items before sending the draft to Talent & Learning.'
      ],
      smePromptCard: 'You are drafting internal leadership training for Redwood Software managers.\n\nRules:\n1. Write for busy people managers who have 10 minutes between meetings.\n2. Open with one concrete workplace situation instead of theory.\n3. Give a clear Say This / Skip This script with real human phrasing.\n4. Avoid corporate buzzwords like circle back, leverage, or synergy.\n5. Mark any HR policy date, bonus rule, or probation timeline with [HUMAN REVIEW REQUIRED].\n\nPaste raw notes below:',
      markdown: '---\nname: redwood-manager-coaching-scenario\nversion: 1.3\naudience: Redwood People Managers\noutput_formats:\n  - 360Learning micro lesson outline\n  - 60 second captioned video script\n  - Live manager discussion prompt\n---\n\n# Purpose\nTurn rough leadership notes into short, realistic manager practice without corporate filler.\n\n# Structure Rules\n1. Start with the exact moment a manager hesitates (maximum 2 sentences).\n2. Provide one clear framework (3 steps maximum).\n3. Contrast a vague response against a direct, respectful response.\n4. Include a 60 second storyboard split into 4 visual scenes with WebVTT caption lines.\n\n# Guardrails\n- Never invent HR policy timelines, performance rating rules, or legal wording.\n- Tag every policy claim with [HUMAN REVIEW REQUIRED].\n- Keep caption lines under 42 characters per line for clean mobile reading.\n- Verify WCAG contrast and alt text notes for every planned graphic.',
      changelog: [
        { ver: 'v1.3', note: 'Added 42 character caption line rule so 360Learning mobile video captions stop wrapping onto 3 lines.' },
        { ver: 'v1.2', note: 'Added mandatory [HUMAN REVIEW REQUIRED] tag after a test run guessed an old probation policy window.' },
        { ver: 'v1.0', note: 'Initial skill built from HR and Leadership Development pilot notes.' }
      ]
    },
    {
      id: 'onboarding-module',
      fileName: 'onboarding_module.md',
      title: 'New Hire Onboarding Module Skill',
      version: 'v1.2',
      owner: 'Talent & Learning',
      audience: 'HR Partners & Department Leads',
      bestFor: 'Turning scattered wiki pages and welcome emails into Day 1 through Day 30 onboarding checklists inside 360Learning.',
      smeQuickSteps: [
        'Copy the prompt card below into Claude.',
        'Paste your team wiki links, FAQ bullets, or welcome doc.',
        'Verify every tool name and Slack channel before submitting to the Kanban board.'
      ],
      smePromptCard: 'You are writing a Day 1 to Day 30 onboarding module for new Redwood Software employees.\n\nRules:\n1. Group tasks by Day 1, Week 1, and First 30 Days so nobody feels flooded on Monday morning.\n2. Name the exact person or channel to ask when stuck.\n3. Keep each lesson under 6 minutes of reading time.\n4. Flag any outdated software name or IT ticket URL with [HUMAN REVIEW REQUIRED].\n\nPaste department notes below:',
      markdown: '---\nname: redwood-onboarding-module\nversion: 1.2\naudience: New Hires (Remote US & Global)\noutput_formats:\n  - 360Learning onboarding path\n  - Day 1 quick checklist\n---\n\n# Purpose\nConvert raw team wikis into calm, sequenced onboarding steps that help new hires contribute without feeling lost.\n\n# Structure Rules\n1. Separate Must Do Today from Good to Know Later.\n2. Limit each module section to 180 words and one concrete action.\n3. Include a 2 question scenario check instead of a trivia quiz.\n\n# Guardrails\n- Flag every HRIS link, SSO login instruction, or benefits deadline with [HUMAN REVIEW REQUIRED].\n- Explain every internal acronym on first use.',
      changelog: [
        { ver: 'v1.2', note: 'Split Day 1 Must Do items from Week 2 reading after new hire feedback showed Monday overload.' },
        { ver: 'v1.1', note: 'Replaced vocabulary trivia questions with real workplace scenario checks.' }
      ]
    },
    {
      id: '60s-captioned-video',
      fileName: 'captioned_video_60s.md',
      title: '60 Second Captioned Video Script Skill',
      version: 'v1.4',
      owner: 'Talent & Learning',
      audience: 'Instructional Designers & SMEs',
      bestFor: 'Drafting tight 135 word scripts, on screen visual beats, and WebVTT caption cues for Claude assisted learning videos.',
      smeQuickSteps: [
        'Copy the prompt card below into Claude.',
        'Share one topic and the single habit you want employees to remember.',
        'Review the 4 scene timings and caption lines before recording or rendering.'
      ],
      smePromptCard: 'Write a 60 second internal training video script for Redwood Software.\n\nRules:\n1. Maximum 135 spoken words so the narrator never rushes.\n2. Split into 4 timed scenes: 00:00 Hook, 00:15 Core Habit, 00:35 Real Example, 00:50 Next Step.\n3. Include matching WebVTT caption cues and concise visual descriptions.\n4. Flag any policy or system step that needs SME verification.\n\nTopic and raw notes:',
      markdown: '---\nname: redwood-captioned-video-60s\nversion: 1.4\naudience: All Redwood Employees\noutput_formats:\n  - 4 scene storyboard\n  - Spoken voiceover script (135 words max)\n  - WebVTT (.vtt) caption track\n---\n\n# Purpose\nProduce focused 60 second learning videos that respect viewer time and pass accessibility review on the first try.\n\n# Timing Budget\n- Scene 1 (00:00 to 00:15): Name the real problem in one relatable moment.\n- Scene 2 (00:15 to 00:35): Teach one clear habit or 3 step rule.\n- Scene 3 (00:35 to 00:50): Show a concrete before and after workplace example.\n- Scene 4 (00:50 to 01:00): Point to one immediate action inside 360Learning.\n\n# Guardrails\n- Hard cap at 135 spoken words.\n- Always generate valid WebVTT timestamps and check contrast for text overlays.',
      changelog: [
        { ver: 'v1.4', note: 'Tightened word ceiling from 160 to 135 words so narration feels calm rather than rushed.' },
        { ver: 'v1.2', note: 'Added automatic WebVTT timestamp skeleton output to cut caption prep time in half.' }
      ]
    },
    {
      id: 'brand-and-wcag-check',
      fileName: 'brand_and_wcag_audit.md',
      title: 'Brand, Clarity & WCAG QA Skill',
      version: 'v1.1',
      owner: 'Talent & Learning',
      audience: 'Instructional Designers',
      bestFor: 'Running a fast pre publish quality audit on AI assisted drafts, Rise exports, and caption files before uploading to 360Learning.',
      smeQuickSteps: [
        'Copy the checklist prompt below into Claude.',
        'Paste your draft lesson copy or video transcript.',
        'Fix every flagged jargon phrase, missing alt text note, or unverified policy claim.'
      ],
      smePromptCard: 'Audit this internal Redwood Software training draft before publishing to 360Learning.\n\nCheck for:\n1. Corporate filler words (circle back, leverage, synergy, unlock potential).\n2. Paragraphs longer than 4 lines.\n3. Missing image alt text or uncaptioned video clips.\n4. Unverified HR policy dates or tool paths.\n\nReturn a concise pass/fix list.\n\nDraft text:',
      markdown: '---\nname: redwood-brand-wcag-audit\nversion: 1.1\naudience: Talent & Learning Review Desk\n---\n\n# Audit Checks\n1. Voice: Direct, warm, and aligned with Redwood core values (Work the Problem, Own the Outcome, Respect Each Other).\n2. Accessibility: Verify WCAG AA color contrast, meaningful alt text, keyboard friendly navigation, and synchronized WebVTT captions.\n3. Accuracy: List every policy rule, HRIS link, or leadership expectation requiring human SME sign off.\n4. Cognitive Load: Flag any wall of text over 75 words without a heading, list, or visual break.',
      changelog: [
        { ver: 'v1.1', note: 'Added automatic check for dense paragraphs over 75 words and unlinked Slack channel names.' }
      ]
    }
  ],

  rawInputs: [
    {
      id: 'raw-feedback',
      label: 'New Manager 1 on 1 Feedback Notes (raw Google Doc dump)',
      submittedBy: 'Greg Miller (HR Business Partner)',
      skillId: 'manager-coaching-scenario',
      storyboardId: 'sb-feedback',
      qaCourseId: 'qa-feedback',
      rawText: 'Notes from leadership sync:\n- New managers keep waiting until quarterly reviews to bring up missed deadlines\n- People get blindsided and frustrated, then HR has to mediate\n- Tell them to use Situation Behavior Impact or whatever keeps it factual and calm\n- Maybe mention the 60 day coaching probation timeline? Check with Legal/HR first\n- Need something short they can actually watch before their Tuesday 1 on 1s, not a massive deck\n- Also need video captions added before uploading to 360Learning',
      generatedOutline: [
        'Hook (1 min): Why saving feedback for quarterly reviews breaks trust and creates avoidable surprises.',
        'Core Habit (3 min): Use the 3 line Situation, Observation, Next Step check inside weekly 1 on 1 meetings.',
        'Say This vs. Skip This (3 min): Two real remote team examples turning vague frustration into calm coaching.',
        'Practice Check (2 min): Rewrite one messy Slack message into a clear 1 on 1 opener.'
      ],
      humanFlags: [
        'Human Review Required: Confirm whether Redwood HR uses a 60 day coaching timeline or manager discretion before publishing any policy number.',
        'Human Review Required: Attach and verify the final WebVTT caption timing block before publishing the 60 second video to 360Learning.'
      ],
      videoPreviewSummary: '60 second captioned video storyboard drafted (4 scenes, 128 spoken words) ready for Tool 02 preview and Tool 04 QA gate.'
    },
    {
      id: 'raw-onboarding',
      label: 'Day 15 Remote Onboarding Wiki Dump (scattered Notion bullets)',
      submittedBy: 'Keisha Grant (People Operations)',
      skillId: 'onboarding-module',
      storyboardId: 'sb-onboarding',
      qaCourseId: 'qa-onboarding',
      rawText: 'Stuff new remote hires keep asking in Week 2:\n- Where do I find my team goals and who approves software access?\n- Nobody remembers how to log PTO in the HRIS portal\n- Remind them about Redwood Core Values without sounding cheesy (Work the Problem, Be Curious, Own the Outcome)\n- Put the IT helpdesk link somewhere obvious\n- Stop sending 18 links on Day 1, wait until Day 15 for the deeper tools',
      generatedOutline: [
        'Week 2 Reset (1 min): Three things that suddenly matter on Day 15 once your laptop and logins are settled.',
        'Everyday Systems (3 min): Finding team goals, logging PTO cleanly in the HRIS, and requesting tool access.',
        'Redwood Habits in Action (2 min): How Work the Problem and Be Curious show up in async Slack threads.',
        'Quick Check (2 min): Pick the right channel for 3 common Week 2 questions.'
      ],
      humanFlags: [
        'Human Review Required: Verify the exact live HRIS PTO portal URL and IT software request form link.',
        'Human Review Required: Confirm manager buddy check in timing for non US time zones.'
      ],
      videoPreviewSummary: '60 second Day 15 check in video storyboard drafted (4 scenes, 124 spoken words) to replace a 14 page welcome PDF.'
    },
    {
      id: 'raw-perf',
      label: 'Performance Review Calibration Notes (messy email thread)',
      submittedBy: 'Samira Haddad (Talent Partner)',
      skillId: '60s-captioned-video',
      storyboardId: 'sb-perf',
      qaCourseId: 'qa-perf',
      rawText: 'Email thread summary for mid year reviews:\n- Managers write way too much vague praise ("great team player") and skip specific examples\n- Ratings calibration dates might shift by a week in Q3, confirm with Senior Manager\n- Remind leads to prep two growth goals alongside past results\n- Keep it practical so engineering and sales managers both actually use it',
      generatedOutline: [
        'The Calibration Trap (1 min): Why vague praise helps nobody during promotion or growth talks.',
        'Evidence Formula (3 min): Pair every rating with one specific project result and one observable behavior.',
        'Forward Focus (2 min): Co write two realistic Q3 growth steps before closing the review doc.',
        '5 Minute Prep Checklist (2 min): Downloadable prompt sheet managers can run before calibration.'
      ],
      humanFlags: [
        'Human Review Required: Lock final Q3 calibration dates with HR leadership before publishing timeline graphic.',
        'Human Review Required: Confirm whether self reflections open 10 or 14 days prior to manager drafts.'
      ],
      videoPreviewSummary: '60 second manager calibration prep video storyboard drafted (4 scenes, 130 spoken words) with WebVTT cues.'
    }
  ],

  storyboards: [
    {
      id: 'sb-feedback',
      title: 'First Time Manager: Calm 1 on 1 Feedback in 3 Lines',
      audience: 'People Leader Lab',
      recommendedFormat: '60 Second Captioned Video + 1 Page Script Card',
      whyNotLongCourse: 'New managers usually watch right before a Tuesday 1 on 1. A 60 second video plus a concrete script drives real behavior change faster than a 35 minute slide deck.',
      formats: [
        { name: '60 Second Captioned Video', fit: 'Best Fit', time: '1 min watch', note: 'Fast to replay right before a real 1 on 1 conversation.' },
        { name: 'Articulate Rise Micro Course', fit: 'Good Add On', time: '8 min build', note: 'Useful if paired with 2 branching script practice cards.' },
        { name: 'Live Manager Workshop', fit: 'Optional Cohort', time: '30 min live', note: 'Great for quarterly manager cohorts to role play aloud.' }
      ],
      takeaways: [
        'Bring up small course corrections inside weekly 1 on 1s instead of saving them for quarterly reviews.',
        'Stick to three calm beats: the specific moment, the team impact, and the next step together.',
        'Ask one curious question before jumping straight to a fix.'
      ],
      scenes: [
        {
          start: 0,
          end: 15,
          label: '00:00 Hook',
          visualTag: 'SCENE 01 / THE TUESDAY PAUSE',
          headline: 'Waiting until quarterly reviews turns small tweaks into big surprises.',
          body: 'When a teammate misses a handoff twice, silence feels polite in the moment and unfair two months later.',
          caption: 'Waiting until quarterly reviews turns small tweaks into avoidable surprises for your team.',
          diagramTitle: 'Old Habit vs. Weekly Habit',
          diagramItems: ['Wait 8 weeks -> Frustration builds', 'Speak in Week 1 -> 3 minute reset']
        },
        {
          start: 15,
          end: 35,
          label: '00:15 Core Habit',
          visualTag: 'SCENE 02 / THE 3 LINE RESET',
          headline: 'Use three plain lines: Moment, Impact, Next Step.',
          body: 'Skip vague labels like "be more proactive." Name the exact handoff, why it mattered, and ask what got in the way.',
          caption: 'Use three clear lines: name the specific moment, the team impact, and the next step together.',
          diagramTitle: '3 Line Script Frame',
          diagramItems: ['1. Moment: Tuesday sprint handoff', '2. Impact: QA lost half a day', '3. Next Step: Check in Thursday at 2 PM']
        },
        {
          start: 35,
          end: 50,
          label: '00:35 Real Example',
          visualTag: 'SCENE 03 / SAY THIS, SKIP THIS',
          headline: 'Trade "You need to communicate better" for one clear sentence.',
          body: '"In Tuesday standup the doc was still blank, which held up QA. What would help us flag blockers a day earlier?"',
          caption: 'Try: In Tuesday standup the doc was blank, which held up QA. How can we flag blockers earlier?',
          diagramTitle: 'Tone Check',
          diagramItems: ['Calm, direct, specific', 'Focuses on the work, respects the person']
        },
        {
          start: 50,
          end: 60,
          label: '00:50 Next Step',
          visualTag: 'SCENE 04 / TRY IT THIS WEEK',
          headline: 'Pick one upcoming 1 on 1 and jot your 3 lines before joining.',
          body: 'Grab the printable 3 Line Feedback Card right below this clip inside People Leader Lab.',
          caption: 'Before your next 1 on 1, jot three calm lines using the card right below in People Leader Lab.',
          diagramTitle: 'Action Inside 360Learning',
          diagramItems: ['Download 1 Page Script Card', 'Mark 60 Second Lesson Complete']
        }
      ]
    },
    {
      id: 'sb-onboarding',
      title: 'Day 15 Remote Onboarding: Where Everything Actually Lives',
      audience: 'New Hire Onboarding Space',
      recommendedFormat: '60 Second Captioned Video + Articulate Rise Checklist',
      whyNotLongCourse: 'New hires forget Day 1 slide dumps by Friday. A 60 second Day 15 check in meets them right when they actually need PTO, IT, and goal tools.',
      formats: [
        { name: '60 Second Captioned Video', fit: 'Best Fit', time: '1 min watch', note: 'Quick visual map of the 3 internal tools people forget by Week 2.' },
        { name: 'Articulate Rise Micro Course', fit: 'Strong Pair', time: '6 min build', note: 'Clean interactive Day 15 checklist learners can tick off.' },
        { name: 'Live Manager Workshop', fit: 'Overkill', time: 'Not needed', note: 'Save live time for team introductions and real project questions.' }
      ],
      takeaways: [
        'Bookmark three core links: HRIS for time off, IT Portal for software access, and 360Learning for team guides.',
        'Ask questions in public team channels so the next new hire finds the answer too.',
        'Schedule a 15 minute Day 20 check in with your manager to clarify your first 90 day goals.'
      ],
      scenes: [
        {
          start: 0,
          end: 15,
          label: '00:00 Hook',
          visualTag: 'SCENE 01 / THE WEEK 2 FOG',
          headline: 'Day 1 was laptops and logins. Day 15 is when real questions start.',
          body: 'Nobody remembers 18 welcome links from orientation morning. Here are the three places you actually need this week.',
          caption: 'Day 1 was laptops and logins. Day 15 is when everyday workflow questions really start.',
          diagramTitle: 'Week 2 Reset',
          diagramItems: ['Skip hunting through old emails', '3 bookmarks cover 90 percent of asks']
        },
        {
          start: 15,
          end: 35,
          label: '00:15 Core Habit',
          visualTag: 'SCENE 02 / THE 3 BOOKMARKS',
          headline: 'HRIS for people stuff, IT Desk for tools, 360Learning for team guides.',
          body: 'PTO and manager info live in the HRIS. Software licenses go to IT Desk. Role guides stay current inside 360Learning.',
          caption: 'Keep three bookmarks handy: HRIS for time off, IT Desk for tools, and 360Learning for guides.',
          diagramTitle: 'Quick Routing Map',
          diagramItems: ['Time Off & Profile -> HRIS', 'App Access -> IT Portal', 'How We Work -> 360Learning']
        },
        {
          start: 35,
          end: 50,
          label: '00:35 Real Example',
          visualTag: 'SCENE 03 / BE CURIOUS OUT LOUD',
          headline: 'Stuck for more than 15 minutes? Post in the team channel.',
          body: 'Asking in a public channel reflects Be Curious and One Redwood, and helps the next teammate who hits the same snag.',
          caption: 'Stuck for more than 15 minutes? Ask in your team channel so everyone benefits from the answer.',
          diagramTitle: 'Redwood Working Habit',
          diagramItems: ['15 minute rule saves hours', 'Public answers build shared memory']
        },
        {
          start: 50,
          end: 60,
          label: '00:50 Next Step',
          visualTag: 'SCENE 04 / DAY 20 CHECK IN',
          headline: 'Complete your 3 item Day 15 checklist right below.',
          body: 'Confirm your three bookmarks and add one question to your next manager 1 on 1 agenda.',
          caption: 'Tick off the three Day 15 bookmarks right below and bring one question to your next 1 on 1.',
          diagramTitle: 'Next 2 Minutes',
          diagramItems: ['Save 3 links', 'Add 1 question to 1 on 1 doc']
        }
      ]
    },
    {
      id: 'sb-perf',
      title: 'Performance Review Prep: Writing Specific Evidence Fast',
      audience: 'People Leader Lab',
      recommendedFormat: '60 Second Captioned Video + Live Calibration Huddle',
      whyNotLongCourse: 'Managers know how to fill out forms; they struggle to turn a busy half year into clear, fair examples. One short video plus a prompt checklist saves hours.',
      formats: [
        { name: '60 Second Captioned Video', fit: 'Best Fit', time: '1 min watch', note: 'Sets the evidence bar in 60 seconds before review season opens.' },
        { name: 'Live Manager Workshop', fit: 'Strong Pair', time: '25 min live', note: 'Great for practicing calibration language across departments.' },
        { name: 'Articulate Rise Micro Course', fit: 'Optional', time: '10 min build', note: 'Only needed if HR adds new rating scale mechanics.' }
      ],
      takeaways: [
        'Replace broad adjectives ("strong communicator") with one dated project outcome.',
        'Balance what the teammate delivered with how they supported others around them.',
        'Draft two concrete Q3 growth goals so the review conversation looks forward.'
      ],
      scenes: [
        {
          start: 0,
          end: 15,
          label: '00:00 Hook',
          visualTag: 'SCENE 01 / THE BLANK REVIEW BOX',
          headline: '"Great team player" feels nice and tells nobody how to grow.',
          body: 'During calibration, vague praise stalls promotions and leaves employees guessing what actually mattered.',
          caption: 'Writing "great team player" feels friendly, yet tells nobody what actually drove results.',
          diagramTitle: 'Vague vs. Specific',
          diagramItems: ['Vague: Great collaborator', 'Specific: Unblocked Q2 launch 4 days early']
        },
        {
          start: 15,
          end: 35,
          label: '00:15 Core Habit',
          visualTag: 'SCENE 02 / RESULT + BEHAVIOR',
          headline: 'Pair one concrete result with one observable behavior.',
          body: 'Scan your 1 on 1 notes from the last two quarters and pick two moments where their judgment moved work forward.',
          caption: 'Pair every rating with one concrete result and one observable behavior from your 1 on 1 notes.',
          diagramTitle: 'Evidence Formula',
          diagramItems: ['What changed (metric or deliverable)', 'How they worked (habit worth repeating)']
        },
        {
          start: 35,
          end: 50,
          label: '00:35 Real Example',
          visualTag: 'SCENE 03 / BEFORE & AFTER',
          headline: 'Turn three lines of fluff into two clear sentences.',
          body: '"Pat rebuilt our partner intake checklist in April, cutting review back and forth in half and coaching two new teammates on it."',
          caption: 'Example: Pat rebuilt our intake checklist in April, cutting review rounds in half for the team.',
          diagramTitle: 'Calibration Ready',
          diagramItems: ['Easy for peers to verify', 'Clear praise the employee remembers']
        },
        {
          start: 50,
          end: 60,
          label: '00:50 Next Step',
          visualTag: 'SCENE 04 / TWO FORWARD GOALS',
          headline: 'Close every draft with two Q3 stretch goals.',
          body: 'Use the Review Prep Prompt Card in People Leader Lab to organize your notes cleanly.',
          caption: 'Close every draft with two realistic Q3 goals using the prep card in People Leader Lab.',
          diagramTitle: 'Ready for Calibration',
          diagramItems: ['2 evidence examples', '2 forward growth steps']
        }
      ]
    }
  ],

  initialKanban: [
    {
      id: 'KB 101',
      title: 'First Time Manager 1 on 1 Feedback Micro Lesson',
      requester: 'Greg Miller (HRBP)',
      space: 'People Leader Lab',
      requestedFormat: '45 min course',
      recommendedFormat: '60s Captioned Video + Script Card',
      column: 'in-progress',
      priority: 'High',
      effort: 'Medium',
      note: 'Skill draft tested in Tool 01; heading into Tool 04 QA gate.'
    },
    {
      id: 'KB 102',
      title: 'Day 15 Remote Onboarding Bookmark Refresh',
      requester: 'Keisha Grant (People Ops)',
      space: 'New Hire Onboarding',
      requestedFormat: 'Articulate Rise refresh',
      recommendedFormat: '60s Video + Rise Checklist',
      column: 'in-progress',
      priority: 'High',
      effort: 'Small',
      note: 'Updating HRIS PTO screenshot and verifying WebVTT captions.'
    },
    {
      id: 'KB 103',
      title: 'Q3 Performance Calibration Manager Prep',
      requester: 'Samira Haddad (Talent)',
      space: 'People Leader Lab',
      requestedFormat: 'Live deck + guide',
      recommendedFormat: '60s Video + Live Huddle Guide',
      column: 'in-progress',
      priority: 'Medium',
      effort: 'Medium',
      note: 'Waiting on Senior Manager date confirmation.'
    },
    {
      id: 'KB 104',
      title: 'Reply All Newsletter Incident Mandatory Training',
      requester: 'Internal Comms Ping',
      space: 'HR & Compliance',
      requestedFormat: 'Mandatory SCORM course',
      recommendedFormat: '3 Line Slack Tip (No Course)',
      column: 'triage',
      priority: 'Low',
      effort: 'Tiny',
      note: 'Classic format redirect: solve with a quick tip instead of a full module.'
    },
    {
      id: 'KB 105',
      title: 'Shared Claude Skill Guide for HR SME Authors',
      requester: 'Senior Manager, T&L',
      space: 'Internal Team Space',
      requestedFormat: 'Shared skill + quick video',
      recommendedFormat: 'Markdown Skill + 15 Min Coaching',
      column: 'ready',
      priority: 'High',
      effort: 'Small',
      note: 'Ready to pull as soon as an In Progress slot opens.'
    },
    {
      id: 'KB 106',
      title: 'Annual Security & Respectful Workplace Refresh',
      requester: 'Tanya Cho (People Ops)',
      space: 'HR & Compliance',
      requestedFormat: 'Articulate Rise SCORM',
      recommendedFormat: 'Articulate Rise SCORM',
      column: 'done',
      priority: 'High',
      effort: 'Medium',
      note: 'Published to 360Learning with verified SCORM completion and captions.'
    }
  ],

  initialQaCourses: [
    {
      id: 'qa-feedback',
      title: 'First Time Manager: Calm 1 on 1 Feedback (60s Video + Guide)',
      space: 'People Leader Lab',
      format: 'Claude Assisted Video + 360Learning Path',
      sme: 'Greg Miller',
      published: false,
      checks: [
        { id: 'sme', label: 'SME Accuracy Verified', detail: 'HR policy note reviewed and probation timeline wording confirmed by Greg Miller.', passed: true },
        { id: 'brand', label: 'Redwood Brand & Clear Voice', detail: 'No corporate filler words; tone matches Work the Problem and Respect Each Other.', passed: true },
        { id: 'wcag', label: 'WCAG AA Contrast & Image Alt Text', detail: 'All visual cards pass 4.5:1 contrast and carry descriptive alt text.', passed: true },
        { id: 'captions', label: 'Synchronized WebVTT Captions (.vtt)', detail: 'Blocker: Scene 3 caption timing block still needs verification and upload.', passed: false },
        { id: 'scorm', label: 'SCORM / 360Learning Completion Trigger', detail: 'Blocker: Completion rule still set to 100 percent scroll instead of video + check block.', passed: false },
        { id: 'groups', label: '360Learning Group Visibility & Enrollment', detail: 'Mapped cleanly to People Managers HRIS dynamic group.', passed: true }
      ]
    },
    {
      id: 'qa-onboarding',
      title: 'Day 15 Remote Onboarding: Tools & Bookmarks',
      space: 'New Hire Onboarding',
      format: 'Articulate Rise SCORM + 60s Video',
      sme: 'Keisha Grant',
      published: true,
      checks: [
        { id: 'sme', label: 'SME Accuracy Verified', detail: 'Verified by Keisha Grant with updated HRIS PTO link.', passed: true },
        { id: 'brand', label: 'Redwood Brand & Clear Voice', detail: 'Short sections under 180 words with acronyms explained on first use.', passed: true },
        { id: 'wcag', label: 'WCAG AA Contrast & Image Alt Text', detail: 'Keyboard tab order and contrast verified across desktop and phone.', passed: true },
        { id: 'captions', label: 'Synchronized WebVTT Captions (.vtt)', detail: 'Captions timed and line wrapped cleanly under 42 characters.', passed: true },
        { id: 'scorm', label: 'SCORM / 360Learning Completion Trigger', detail: 'Articulate Rise exported as SCORM 1.2 Passed/Incomplete with quiz gate.', passed: true },
        { id: 'groups', label: '360Learning Group Visibility & Enrollment', detail: 'Assigned to New Hires Day 15 dynamic cohort.', passed: true }
      ]
    },
    {
      id: 'qa-perf',
      title: 'Performance Review Prep: Writing Specific Evidence',
      space: 'People Leader Lab',
      format: '60s Captioned Video + Live Discussion Guide',
      sme: 'Samira Haddad',
      published: true,
      checks: [
        { id: 'sme', label: 'SME Accuracy Verified', detail: 'Approved by Samira Haddad and Talent Partner desk.', passed: true },
        { id: 'brand', label: 'Redwood Brand & Clear Voice', detail: 'Direct examples with real manager phrasing.', passed: true },
        { id: 'wcag', label: 'WCAG AA Contrast & Image Alt Text', detail: 'Downloadable PDF checklist tagged for screen readers.', passed: true },
        { id: 'captions', label: 'Synchronized WebVTT Captions (.vtt)', detail: 'Verified .vtt captions attached in 360Learning.', passed: true },
        { id: 'scorm', label: 'SCORM / 360Learning Completion Trigger', detail: 'Native 360Learning reaction and check completion verified.', passed: true },
        { id: 'groups', label: '360Learning Group Visibility & Enrollment', detail: 'Visible to all People Managers across US and global teams.', passed: true }
      ]
    },
    {
      id: 'qa-compliance',
      title: 'Annual Security & Respectful Workplace Refresh',
      space: 'HR & Compliance Hub',
      format: 'Articulate Rise SCORM 1.2',
      sme: 'Tanya Cho',
      published: true,
      checks: [
        { id: 'sme', label: 'SME Accuracy Verified', detail: 'Approved by Tanya Cho and Legal compliance desk.', passed: true },
        { id: 'brand', label: 'Redwood Brand & Clear Voice', detail: 'Short scenario cards aligned with Redwood values.', passed: true },
        { id: 'wcag', label: 'WCAG AA Contrast & Image Alt Text', detail: 'All interactive blocks keyboard verified.', passed: true },
        { id: 'captions', label: 'Synchronized WebVTT Captions (.vtt)', detail: 'Verified .vtt file attached to intro welcome clip.', passed: true },
        { id: 'scorm', label: 'SCORM / 360Learning Completion Trigger', detail: 'Exported with completion block and verified at 100 percent.', passed: true },
        { id: 'groups', label: '360Learning Group Visibility & Enrollment', detail: 'Auto assigned to All Active Employees HRIS group.', passed: true }
      ]
    }
  ],

  supportTickets: [
    {
      id: 'TK 401',
      title: '14 New Hires Missing Onboarding Auto Enrollment',
      reporter: 'Keisha Grant (People Operations)',
      affected: '14 new hires (Monday cohort)',
      symptom: 'All 14 Monday new hires can log into 360Learning via SSO, yet their dashboard shows an empty catalog with no New Hire Onboarding path.',
      correctOwner: 'HRIS',
      ownerOptions: ['360Learning Config', 'HRIS Sync Mapping', 'Vendor Bug'],
      expectedLabel: 'HRIS Sync Mapping',
      diagnosis: 'Nightly HRIS export renamed department_group from "People_Ops_Cohort" to "People_and_Talent" without updating the 360Learning enrollment rule mapping. Immediately enroll the 14 new hires manually so Day 1 is unblocked, then coordinate mapping alignment with HRIS.',
      beforePayload: '{\n  "employee_id": "RW88412",\n  "hire_date": "2027-01-04",\n  "department_group": "People_Ops_Cohort",\n  "onboarding_track": "US_Remote_Core"\n}',
      afterPayload: '{\n  "employee_id": "RW88412",\n  "hire_date": "2027-01-04",\n  "department_group": "People_and_Talent",\n  "onboarding_track": null\n}',
      escalationTarget: 'HRIS Operations Partner + 360Learning Account Support',
      reproSteps: [
        'Checked 3 affected learner profiles inside 360Learning Admin; SSO login succeeded at 9:05 AM EST.',
        'Compared Monday 02:00 UTC HRIS sync log against prior week; onboarding_track arrived null after department_group rename.',
        'Manually enrolled all 14 affected hires into New Hire Onboarding to prevent Day 1 delay.',
        'Requesting HRIS mapping rule update so People_and_Talent populates US_Remote_Core before Tuesday 02:00 UTC sync.'
      ]
    },
    {
      id: 'TK 402',
      title: 'Articulate Rise SCORM Course Stuck at 99 Percent',
      reporter: 'Bob Kowalski (Solutions Architect)',
      affected: '19 learners across Engineering',
      symptom: 'Learners finish every quiz question and reach the closing card, yet 360Learning still marks the module In Progress (99 percent).',
      correctOwner: 'LMS',
      ownerOptions: ['360Learning Config', 'HRIS Sync Mapping', 'Vendor Bug'],
      expectedLabel: '360Learning Config',
      diagnosis: 'Articulate Rise SCORM 1.2 export was set to "Track using course completion: 100 percent of blocks viewed." Learners who skip one optional expandable footnote never fire cmi.core.lesson_status = completed. Re export using a dedicated Continue/Completion block and replace the package.',
      beforePayload: 'SCORM Export Manifest:\n  tracking_mode: "percentage_viewed"\n  threshold: 100\n  optional_accordion_blocks: 2\n  result: "incomplete (99%)"',
      afterPayload: 'Fixed Rise Export:\n  tracking_mode: "completion_block"\n  report_status: "Passed/Incomplete"\n  360Learning_test_run: "completed (100%)"',
      escalationTarget: 'Internal Talent & Learning Fix (No Vendor Ticket Needed)',
      reproSteps: [
        'Reproduced in a 360Learning test learner account using Chrome desktop.',
        'Confirmed leaving one optional accordion closed halts completion at 99 percent.',
        'Switched Rise export tracking to final Completion Block and re tested to 100 percent.',
        'Updated Tool 04 QA Gate checklist so SCORM completion threshold is always verified before publish.'
      ]
    },
    {
      id: 'TK 403',
      title: 'Newly Promoted Manager Cannot See People Leader Lab',
      reporter: 'Pat O\'Donnell (Engineering Manager)',
      affected: '3 newly promoted managers',
      symptom: 'Promoted on the 1st of the month, Pat has direct reports in HRIS yet still sees only Individual Contributor spaces in 360Learning.',
      correctOwner: 'HRIS',
      ownerOptions: ['360Learning Config', 'HRIS Sync Mapping', 'Vendor Bug'],
      expectedLabel: 'HRIS Sync Mapping',
      diagnosis: 'The HRIS field is_people_manager updates on a weekly Friday batch rather than the nightly user feed. Add the 3 managers to People Leader Lab today and ask HRIS to include is_people_manager in the nightly delta file.',
      beforePayload: 'HRIS Nightly Delta:\n  "job_title": "Engineering Manager"\n  "is_people_manager": false  // stale until Friday\n  "360_group": "IC_All"',
      afterPayload: 'Expected Sync Field:\n  "job_title": "Engineering Manager"\n  "is_people_manager": true\n  "360_group": "People_Leader_Lab"',
      escalationTarget: 'HRIS Integration Team',
      reproSteps: [
        'Confirmed Pat O\'Donnell has 4 active direct reports in HRIS org chart.',
        'Verified 360Learning custom attribute is_people_manager still reads false from nightly sync.',
        'Granted immediate access to People Leader Lab for all 3 promoted managers.',
        'Submitted HRIS field sync adjustment request so promotions trigger manager onboarding within 24 hours.'
      ]
    },
    {
      id: 'TK 404',
      title: 'Video Captions Freeze After 00:34 on Safari & iOS',
      reporter: 'Denise Alvarez (Account Executive)',
      affected: 'Mobile & Safari viewers',
      symptom: 'Captions display smoothly for the first half of the Remote Benefits overview video, then freeze on one line through the end.',
      correctOwner: 'Vendor',
      ownerOptions: ['360Learning Config', 'HRIS Sync Mapping', 'Vendor Bug'],
      expectedLabel: 'Vendor Bug',
      diagnosis: 'Two issues overlapped: cue line 14 missed two millisecond digits in the WebVTT timestamp (00:34.500 -> 00:41.5 instead of 00:41.500), which Chrome forgave while Safari strict parser halted, and the 360Learning player did not surface a validation warning on upload. Fix the .vtt file immediately and log a parser warning request with the vendor.',
      beforePayload: 'Cue 14 (Malformed):\n00:34.500 --> 00:41.5\nSubmit benefits choices inside HRIS.',
      afterPayload: 'Cue 14 (Valid WebVTT):\n00:34.500 --> 00:41.500\nSubmit benefits choices inside HRIS.',
      escalationTarget: 'Immediate Caption Hotfix + 360Learning Vendor Support Ticket',
      reproSteps: [
        'Reproduced caption freeze at 00:34 on Safari macOS and iOS.',
        'Validated uploaded .vtt file and caught missing millisecond digits on Cue 14.',
        'Uploaded valid .vtt file and confirmed Safari captions play through 01:00.',
        'Opened vendor enhancement ticket asking 360Learning to validate WebVTT syntax on upload.'
      ]
    }
  ],

  learningSpaces: [
    {
      id: 'sp-onboarding',
      name: 'New Hire Onboarding',
      owner: 'Talent & Learning + People Ops',
      activeLearners: 64,
      freshnessPct: 94,
      firstPassQaPct: 91,
      skillAdoptionPct: 86,
      staleItems: 1,
      highlight: 'Day 15 bookmark refresh cuts Week 2 IT and HR Slack questions.'
    },
    {
      id: 'sp-leaders',
      name: 'People Leader Lab',
      owner: 'Talent & Learning',
      activeLearners: 118,
      freshnessPct: 88,
      firstPassQaPct: 84,
      skillAdoptionPct: 74,
      staleItems: 2,
      highlight: '60 second captioned 1 on 1 coaching videos show 89 percent completion.'
    },
    {
      id: 'sp-hr',
      name: 'HR & Compliance Hub',
      owner: 'Talent & Learning + Legal/HR',
      activeLearners: 410,
      freshnessPct: 96,
      firstPassQaPct: 95,
      skillAdoptionPct: 92,
      staleItems: 0,
      highlight: 'Annual compliance Rise SCORM refresh passed QA with clean completion.'
    }
  ],

  smeAuthors: [
    {
      id: 'sme-1',
      name: 'Keisha Grant',
      team: 'People Operations',
      space: 'New Hire Onboarding',
      usesSharedSkill: true,
      firstPassRate: 94,
      status: 'Skill Champion',
      lastActive: '2 days ago',
      coachingNote: 'Hi Keisha, thanks for running the Day 15 onboarding draft through our shared skill card. It cut our QA time in half! Would you be open to sharing one quick tip during Friday SME office hours?'
    },
    {
      id: 'sme-2',
      name: 'Greg Miller',
      team: 'HR Business Partner',
      space: 'People Leader Lab',
      usesSharedSkill: false,
      firstPassRate: 58,
      status: 'Offer 15 Min Coaching',
      lastActive: 'Yesterday',
      coachingNote: 'Hi Greg, loved the real manager scenarios in your 1 on 1 feedback notes! If you have 15 minutes this week, I can show you our quick Claude Skill copy card so your rough bullets turn into a clean outline automatically without extra editing rounds.'
    },
    {
      id: 'sme-3',
      name: 'Samira Haddad',
      team: 'Talent Partner',
      space: 'People Leader Lab',
      usesSharedSkill: true,
      firstPassRate: 88,
      status: 'On Track',
      lastActive: '4 days ago',
      coachingNote: 'Hi Samira, your calibration prep draft came through super clean. Once HR locks the Q3 dates, I will swap the timeline graphic and push it live in 360Learning.'
    },
    {
      id: 'sme-4',
      name: 'Terrence Cole',
      team: 'IT Workplace Support',
      space: 'New Hire Onboarding',
      usesSharedSkill: false,
      firstPassRate: 62,
      status: 'Offer 15 Min Coaching',
      lastActive: '9 days ago',
      coachingNote: 'Hi Terrence, thanks for keeping the remote laptop setup steps accurate. Want to grab 15 minutes to test our onboarding prompt card together? It strips out IT acronyms automatically so new hires send fewer Day 1 help tickets.'
    },
    {
      id: 'sme-5',
      name: 'Tanya Cho',
      team: 'People Compliance',
      space: 'HR & Compliance Hub',
      usesSharedSkill: true,
      firstPassRate: 96,
      status: 'Skill Champion',
      lastActive: '3 days ago',
      coachingNote: 'Hi Tanya, smooth launch on the annual compliance refresh. No SCORM completion snags so far this week.'
    }
  ],

  relatedLabTools: [
    {
      title: 'Day One Without a Map',
      description: 'An interactive new hire onboarding diagnostic showing how missing context in Week 1 quietly stalls productivity and morale.',
      url: '/projects/day-one-without-map/'
    },
    {
      title: 'Leadership Handover',
      description: 'Models how unclear manager transitions create hidden bottlenecks and how structured handover checklists protect teams.',
      url: '/projects/leadership-handover/'
    },
    {
      title: 'SME Interview Kit',
      description: 'Turns rushed 15 minute conversations with busy subject matter experts into sharp, usable source material without blank page dread.',
      url: '/projects/sme-interview-kit/'
    },
    {
      title: 'Vendor Escalation Packager',
      description: 'Packages messy platform bugs, screenshots, and repro steps into clear vendor tickets that actually get fixed on the first reply.',
      url: '/projects/vendor-escalation-packager/'
    }
  ]
};
