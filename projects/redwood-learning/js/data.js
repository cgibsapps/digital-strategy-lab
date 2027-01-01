export const MODULES_CATALOG = [
  {
    id: 'RMJ-101',
    product: 'RunMyJobs',
    title: 'SAP S/4HANA Record to Report Dependency Chains',
    role: 'SAP Finance Lead',
    durationMins: 10,
    status: 'Current',
    completionRate: 91,
    firstTimeRight: 88,
    ticketDropPct: 34,
    certTrack: 'RunMyJobs Automation Specialist',
    summary: 'Build closing job chains with calendar offsets and automatic error routing across SAP finance batches.',
    steps: [
      'Confirm SAP iFlow authentication token scopes before building the chain.',
      'Chain journal posting before currency revaluation with a hard completion gate.',
      'Set an alert route to Finance Ops if step two misses its cutoff window.'
    ]
  },
  {
    id: 'RMJ-204',
    product: 'RunMyJobs',
    title: 'SAP Cloud iFlow Trigger & Retry Patterns',
    role: 'IT Ops Admin',
    durationMins: 10,
    status: 'Current',
    completionRate: 86,
    firstTimeRight: 79,
    ticketDropPct: 28,
    certTrack: 'RunMyJobs Automation Specialist',
    summary: 'Configure resilient webhook triggers and exponential backoff when SAP Integration Suite throttles peak traffic.',
    steps: [
      'Bind the OAuth client profile to the production SAP subaccount.',
      'Set retry backoff to 30 seconds, 120 seconds, and 300 seconds with idempotency keys.',
      'Verify alert suppression during planned SAP Sunday maintenance windows.'
    ]
  },
  {
    id: 'AB-108',
    product: 'ActiveBatch',
    title: 'REST API Job Step Timeouts & Pagination Guards',
    role: 'DevOps Engineer',
    durationMins: 10,
    status: 'Needs Review',
    completionRate: 78,
    firstTimeRight: 64,
    ticketDropPct: 14,
    certTrack: 'ActiveBatch Workload Architect',
    summary: 'Stop silent partial loads by validating HTTP 429 headers and cursor tokens inside ActiveBatch SuperJobs.',
    steps: [
      'Inspect the response header for Retry After before looping.',
      'Store the cursor token in a workflow variable instead of hardcoding page numbers.',
      'Route failed batches into the dead letter queue for Greg Miller on the Ops desk.'
    ]
  },
  {
    id: 'AB-215',
    product: 'ActiveBatch',
    title: 'Hybrid Cloud Agent Failover Without Duplicate Runs',
    role: 'IT Ops Admin',
    durationMins: 10,
    status: 'Current',
    completionRate: 84,
    firstTimeRight: 86,
    ticketDropPct: 31,
    certTrack: 'ActiveBatch Workload Architect',
    summary: 'Design machine load groups so an offline Windows agent fails over cleanly to a standby host.',
    steps: [
      'Assign agents to a tagged execution queue instead of a single host name.',
      'Enable mutex resource locks on shared ERP flat files.',
      'Run a 2 minute failover drill on the Savlanta Bananas staging queue.'
    ]
  },
  {
    id: 'TDL-112',
    product: 'Tidal',
    title: 'Cross Application ERP File Watcher Schedules',
    role: 'IT Ops Admin',
    durationMins: 10,
    status: 'Current',
    completionRate: 89,
    firstTimeRight: 85,
    ticketDropPct: 29,
    certTrack: 'Tidal Operations Practitioner',
    summary: 'Trigger warehouse pick lists only after SFTP files finish writing completely.',
    steps: [
      'Set a 45 second file stability check so partial transfers never fire early.',
      'Map directory permissions for the Tidal service account.',
      'Confirm audit logs capture file checksum before handoff.'
    ]
  },
  {
    id: 'TDL-209',
    product: 'Tidal',
    title: 'Audit Ready Month End Exception Escalations',
    role: 'SAP Finance Lead',
    durationMins: 10,
    status: 'Current',
    completionRate: 93,
    firstTimeRight: 91,
    ticketDropPct: 41,
    certTrack: 'Tidal Operations Practitioner',
    summary: 'Attach SOX compliance evidence directly to SLA breach notifications.',
    steps: [
      'Attach job output logs automatically when a financial SLA breaches.',
      'Tag Regalata Themall Inc. audit owners in the escalation rule.',
      'Archive signed exception summaries for quarterly review.'
    ]
  }
];

export const BASE_TICKET_CLUSTERS = [
  {
    id: 'CL-01',
    product: 'ActiveBatch',
    title: 'REST API timeouts on large pagination jobs',
    tickets30d: 47,
    severity: 'High',
    linkedModule: 'AB-108',
    rootMistake: 'Admins leave the default 30 second timeout on paginated vendor feeds and skip Retry After headers.',
    learnerFix: 'Set job timeout to 180 seconds and bind cursor state variables in AB-108.'
  },
  {
    id: 'CL-02',
    product: 'RunMyJobs',
    title: 'SAP iFlow trigger auth token expiration after key rotation',
    tickets30d: 31,
    severity: 'Medium',
    linkedModule: 'RMJ-204',
    rootMistake: 'Teams rotate SAP BTP secrets without updating the RunMyJobs credential vault mapping.',
    learnerFix: 'Use credential alias rotation inside RMJ-204 so dependent chains pick up fresh tokens.'
  },
  {
    id: 'CL-03',
    product: 'Tidal',
    title: 'File watcher firing before SFTP upload finishes',
    tickets30d: 22,
    severity: 'Medium',
    linkedModule: 'TDL-112',
    rootMistake: 'File stability interval left at 0 seconds on large warehouse CSV drops.',
    learnerFix: 'Enable the 45 second size stability check covered in TDL-112.'
  }
];

export const SAP_SPIKE_EVENT = {
  releaseName: 'RunMyJobs 2027.1 SAP R2R Connector Update',
  ticketSpikeCount: 89,
  flaggedModuleIds: ['RMJ-101', 'RMJ-204'],
  summary: 'SAP updated OAuth scope naming for S/4HANA Record to Report iFlows. Support logged 89 failed trigger tickets in 48 hours from finance teams following older lesson screenshots.',
  smeBrief: {
    reviewer: 'Kenji Watanabe (Principal SAP Solutions Architect)',
    flags: [
      'Human Verification Required: Confirm exact RunMyJobs parameter key sap_btp_scope_v2 versus legacy sap_oauth_scope.',
      'Human Verification Required: Validate whether retry backoff cap changed from 300s to 240s on S/4HANA Cloud tenants.',
      'Human Verification Required: Verify rollback behavior if step two of the R2R closing chain returns HTTP 409.'
    ],
    handoffDraft: {
      id: 'HO-104',
      title: 'SAP R2R OAuth Scope & iFlow Retry Refresh (RMJ-101 & RMJ-204)',
      product: 'RunMyJobs',
      developer: 'Tanya Cho (Senior Learning Content Developer)',
      priority: 'Urgent Release Patch',
      objectives: [
        'Configure the updated sap_btp_scope_v2 credential alias without breaking active month end schedules.',
        'Diagnose HTTP 409 locking errors during S/4HANA journal posting chains.'
      ],
      interactiveChecks: [
        '2 step diagnostic prompt where learners spot a mismatched credential alias.',
        'Branching troubleshooting check comparing retry backoff versus hard lock halt.'
      ],
      riseNotes: 'Update 3 annotated screenshots in RMJ-101 block 4 and swap the JSON callout in RMJ-204. Keep total seat time at 10 minutes.',
      smeApproved: false,
      devReady: false
    }
  }
};

export const INITIAL_CONTEXT_BLOCKS = [
  {
    id: 'glossary',
    label: 'Product Glossary & Naming Rules',
    enabled: true,
    content: 'Use RunMyJobs for SaaS SAP and enterprise orchestration, ActiveBatch for hybrid IT workflow automation, and Tidal for cross application workload scheduling. Never mix product UI labels across tracks.'
  },
  {
    id: 'guardrails',
    label: 'RunMyJobs vs. ActiveBatch Guardrails',
    enabled: true,
    content: 'Do not invent SAP transaction codes, RedwoodScript methods, or ActiveBatch SuperJob properties. Insert a [HUMAN VERIFICATION REQUIRED] flag beside any CLI flag, API header, or cron expression.'
  },
  {
    id: 'tone',
    label: 'Voice & Instructional Tone',
    enabled: true,
    content: 'Write directly for busy admins who might be fixing a broken job at 6:30 AM. Skip corporate fluff like circle back or leverage. Lead with the task outcome in the first two lines.'
  },
  {
    id: 'forbidden',
    label: 'Forbidden Assumptions',
    enabled: true,
    content: 'Never assume the learner owns root admin rights in SAP production. Always call out when a step requires coordination with Basis, InfoSec, or Finance Ops.'
  }
];

export const INITIAL_HANDOFFS = [
  {
    id: 'HO-101',
    title: 'ActiveBatch REST API Pagination & 429 Guardrails (AB-108)',
    product: 'ActiveBatch',
    developer: 'Tanya Cho (Senior Learning Content Developer)',
    priority: 'High Ticket Impact',
    objectives: [
      'Prevent partial data loads by reading Retry After headers inside REST steps.',
      'Persist cursor tokens in workflow variables across looped job runs.'
    ],
    interactiveChecks: [
      'Spot the silent truncation bug inside a 5 line ActiveBatch step config.',
      'Match HTTP status codes (429, 503, 401) to the right retry policy.'
    ],
    riseNotes: 'Use a Rise 360 Process block for the 3 retry steps plus one compact code comparison card. No stock server room photos.',
    smeApproved: true,
    devReady: true
  },
  {
    id: 'HO-102',
    title: 'Tidal SFTP File Stability & Checksum Verification (TDL-112)',
    product: 'Tidal',
    developer: 'Tanya Cho (Senior Learning Content Developer)',
    priority: 'Quarterly Cert Alignment',
    objectives: [
      'Stop premature file watcher triggers on slow warehouse SFTP uploads.',
      'Attach checksum verification to downstream audit logs.'
    ],
    interactiveChecks: [
      'Choose the safest file stability interval for a 2 GB nightly inventory CSV.'
    ],
    riseNotes: 'Swap static diagram for a simple 3 stage timeline graphic. Keep module under 9 minutes.',
    smeApproved: true,
    devReady: false
  }
];

export const SME_QUEUE = [
  {
    id: 'SME-01',
    engineer: 'Kenji Watanabe',
    team: 'SAP Solutions Architecture',
    topic: 'RunMyJobs 2027.1 OAuth Scope Key',
    status: 'Awaiting 3 Question Check',
    questions: [
      'Does sap_btp_scope_v2 replace sap_oauth_scope for every S/4HANA Cloud tenant, or only 2027.1 upgrades?',
      'If a customer keeps the old alias active, does the chain fail immediately with HTTP 403 or silently skip step two?',
      'Can we link to one safe sandbox example without exposing customer tenant URLs?'
    ]
  },
  {
    id: 'SME-02',
    engineer: 'Denise Alvarez',
    team: 'ActiveBatch Support Escalations',
    topic: 'REST API Cursor Token Dropoffs',
    status: 'Reviewed Today',
    questions: [
      'Which vendor API triggers the most 429 rate limits in your last 30 days of tickets?',
      'Is 180 seconds still your recommended timeout ceiling before splitting into child jobs?',
      'What single log line tells an admin they hit pagination truncation instead of an auth failure?'
    ]
  },
  {
    id: 'SME-03',
    engineer: 'Bob Kowalski',
    team: 'Tidal Field Engineering',
    topic: 'SOX Month End Exception Attachments',
    status: 'Draft Ready to Send',
    questions: [
      'Do auditors require raw stdout logs attached to the alert, or is the signed summary hash enough?',
      'Which permission role trips up finance leads most often when approving exception reruns?',
      'Is there a file size limit on Tidal audit attachments we should flag in TDL-209?'
    ]
  }
];

export const BATCH_GAME_JOBS = [
  { id: 'J1', name: '1. Warehouse Inventory Sync (Tidal SFTP Drop)', clue: 'Must land first so finance knows exact shipped inventory before ledger posting.', correctPos: 0 },
  { id: 'J2', name: '2. ERP Subledger Validation (ActiveBatch Check)', clue: 'Validates warehouse counts and flags missing SKU prices before SAP closes.', correctPos: 1 },
  { id: 'J3', name: '3. SAP Month End Close (RunMyJobs R2R Chain)', clue: 'Depends on validated subledger totals and locks quarterly accounting books.', correctPos: 2 },
  { id: 'J4', name: '4. Fortune 500 Payroll Tax Allocation', clue: 'Pulls locked month end cost centers from SAP before generating pay files.', correctPos: 3 },
  { id: 'J5', name: '5. Bank Settlement File Dispatch (07:30 Cutoff)', clue: 'Runs last once payroll allocations are signed and reconciled.', correctPos: 4 }
];

export const HALLUCINATION_SNIPPETS = [
  {
    id: 'H1',
    product: 'RunMyJobs',
    snippet: 'Before activating a production SAP R2R closing chain, bind the job to a credential alias instead of pasting raw OAuth secrets into the step script.',
    isBlunder: false,
    explanation: 'Clean advice. Using credential aliases keeps secrets out of scripts and survives scheduled key rotations.'
  },
  {
    id: 'H2',
    product: 'ActiveBatch',
    snippet: 'To speed up sluggish REST API jobs, disable HTTP 429 retry backoff and pass the admin API token directly in the query string URL for instant caching.',
    isBlunder: true,
    explanation: 'Dangerous blunder. Putting API tokens in query strings leaks credentials into proxy logs, and skipping 429 backoff gets the account throttled or blocked.'
  },
  {
    id: 'H3',
    product: 'Tidal',
    snippet: 'Set a 45 second file stability interval on nightly SFTP file watchers so downstream pick list jobs do not read half written CSV files.',
    isBlunder: false,
    explanation: 'Clean advice. Waiting for file size stability stops partial ingestion failures.'
  },
  {
    id: 'H4',
    product: 'RunMyJobs',
    snippet: 'When an SAP month end journal posting fails midway, enable Force Parallel Rerun with mutex locks disabled so both instances finish twice as fast.',
    isBlunder: true,
    explanation: 'Dangerous blunder. Running duplicate financial postings in parallel without mutex locks corrupts accounting ledgers.'
  },
  {
    id: 'H5',
    product: 'ActiveBatch',
    snippet: 'Route standby Windows agent failover through a tagged execution queue so a host reboot moves pending work cleanly without manual edits.',
    isBlunder: false,
    explanation: 'Clean advice. Queue based routing prevents brittle single host dependencies.'
  }
];
