export const SCENARIOS = [
  {
    id: 'enterprise-ai',
    practice: 'Enterprise AI',
    title: 'Moving an Enterprise AI Pilot Into a Secure Hybrid Cloud Production Cluster',
    architect: 'Pat O\'Donnell (Principal AI Infrastructure Architect)',
    rawDump: 'Client had 14 analysts pasting financial contracts into public chat windows. We isolated inference inside a private GPU node cluster sitting behind their existing Palo Alto firewall, hooked up retrieval over SharePoint with strict RBAC inheritance, and cut query latency from 6.4s down to 1.8s while keeping PII inside US regions.',
    fluffStripped: 4,
    accuracyClaims: [
      'Inference runs on dedicated private GPU nodes inside US east regions with no public model training retention.',
      'Document retrieval enforces existing SharePoint RBAC permissions per query before returning citations.',
      'Median response latency dropped from 6.4 seconds in pilot to 1.8 seconds in production.'
    ],
    audiences: {
      ciso: {
        label: 'CISO & Risk Brief',
        headline: 'Stop Shadow AI Data Leaks Without Blocking Analyst Speed',
        body: 'Fourteen finance analysts were copying sensitive contracts into consumer chat tools because internal search felt too slow. By hosting private inference behind your current firewall and mirroring existing SharePoint access controls, every employee only sees documents they already hold clearance to read, and no customer records leave US infrastructure.',
        proof: 'Audit trail captures every prompt, retrieved source, and user token automatically.'
      },
      architect: {
        label: 'IT Architect One Pager',
        headline: 'Private GPU Inference With Live RBAC Filtering and Sub 2s Latency',
        body: 'Architecture pairs a two node private GPU inference pool with an isolated vector index synced hourly to SharePoint ACL groups. Traffic stays inside private peering behind existing Palo Alto inspection policies, bringing p50 latency from 6.4s down to 1.8s without rewriting identity directories.',
        proof: 'Integrates cleanly with Entra ID groups and existing SIEM log collectors.'
      },
      sales: {
        label: 'Sales Discovery Talk Track',
        headline: 'Three Questions to Open an Enterprise AI Conversation',
        body: 'Ask the buyer: Where are your analysts already testing AI tools off the record today? If we could keep their exact permissions intact and prove no prompt trains an external model, which single workflow saves the most hours this quarter? Lead with governance that speeds people up instead of another blocker.',
        proof: 'Use Regalata Themall Inc. latency drop (6.4s to 1.8s) as the anchor stat.'
      },
      client: {
        label: 'Client Story Angle',
        headline: 'How a Regional Financial Team Moved From Shadow Prompts to Audited AI in Six Weeks',
        body: 'Instead of sending out another angry policy memo banning AI, leadership gave analysts a faster, private workspace wired straight into approved contract folders. Adoption hit 92% in month one because the governed tool answered faster than public websites.',
        proof: 'Outcome: faster contract review with full compliance visibility.'
      }
    },
    diagramSpec: {
      wordCap: 'Max 14 words per node box. Keep arrow labels under 3 words.',
      nodes: [
        { title: 'Analyst Workspace', note: 'Entra ID SSO login' },
        { title: 'Palo Alto Policy Gate', note: 'DLP & prompt logging' },
        { title: 'RBAC Vector Retrieval', note: 'SharePoint ACL filter' },
        { title: 'Private GPU Cluster', note: 'US region inference' },
        { title: 'SIEM Audit Store', note: 'Full prompt trace' }
      ],
      copyBlocks: [
        { zone: 'Hero Eyebrow', cap: '6 words', text: 'Enterprise AI Production Architecture' },
        { zone: 'Core Callout', cap: '18 words', text: 'Private inference wired to your real access rules so analysts move faster without leaking client data.' },
        { zone: 'Proof Metric Strip', cap: '3 stats', text: '1.8s median response | 100% US residency | Existing Entra ID permissions' }
      ]
    }
  },
  {
    id: 'zero-trust',
    practice: 'Cybersecurity',
    title: 'Zero Trust Microsegmentation Across Legacy Hospital & Clinic Networks',
    architect: 'Samira Haddad (Security Solutions Architect)',
    rawDump: 'Flat VLAN allowed a single compromised badge printer to scan billing servers. We mapped east west traffic for 14 days in passive mode, grouped medical IoT devices into strict identity zones, and blocked lateral movement without taking any clinic offline during business hours.',
    fluffStripped: 3,
    accuracyClaims: [
      '14 day passive telemetry window mapped east west flows prior to policy enforcement.',
      'Legacy IoT endpoints placed into isolated policy zones with allowlist only outbound rules.',
      'Cutover completed with no unplanned downtime across 12 regional clinics.'
    ],
    audiences: {
      ciso: {
        label: 'CISO & Risk Brief',
        headline: 'Contain Lateral Ransomware Spread Without Disrupting Clinical Care',
        body: 'A flat network turns one outdated printer into an open hallway straight to billing databases. Passive traffic mapping lets your team verify every legitimate connection for two weeks before locking down lateral paths, shrinking blast radius while keeping clinic operations steady.',
        proof: 'Mapped and isolated 420 unmanaged IoT devices in 14 days.'
      },
      architect: {
        label: 'IT Architect One Pager',
        headline: 'Passive Telemetry First Microsegmentation Over Existing Switching',
        body: 'Deploy sensor telemetry in monitor mode to build dependency baselines across subnets, apply identity tags to unmanaged clinical devices, and promote allowlist policies ring by ring with automated rollback checks.',
        proof: 'Works across mixed switching estates without forklift hardware swaps.'
      },
      sales: {
        label: 'Sales Discovery Talk Track',
        headline: 'How to Reframe Zero Trust Away From Scary Rip and Replace Projects',
        body: 'Ask: If an office printer or HVAC sensor gets popped tomorrow morning, what databases can it reach right now? Emphasize that starting in passive visibility mode proves safety before enforcing a single block rule.',
        proof: 'Highlight the 14 day passive baseline window to calm downtime fears.'
      },
      client: {
        label: 'Client Story Angle',
        headline: 'Locking Down Twelve Busy Clinics Without a Single Hour of Downtime',
        body: 'Security teams often pause segmentation projects because nobody wants to break a live clinical app. Starting with two weeks of quiet observation gave network owners proof before flipping the switch.',
        proof: 'Outcome: 94% reduction in reachable lateral paths.'
      }
    },
    diagramSpec: {
      wordCap: 'Max 12 words per zone box. Color code blocked lateral lines in red.',
      nodes: [
        { title: 'Clinical IoT Zone', note: 'Allowlist outbound only' },
        { title: 'Passive Telemetry', note: '14 day flow map' },
        { title: 'Identity Policy Engine', note: 'Device posture tags' },
        { title: 'Core EHR & Billing', note: 'Strict inbound gate' },
        { title: 'SOC Alert Feed', note: 'Blocked scan alerts' }
      ],
      copyBlocks: [
        { zone: 'Hero Eyebrow', cap: '6 words', text: 'Zero Trust Network Segmentation' },
        { zone: 'Core Callout', cap: '18 words', text: 'Observe real traffic first, then lock down lateral paths without interrupting live clinic teams.' },
        { zone: 'Proof Metric Strip', cap: '3 stats', text: '14 day baseline | 420 IoT endpoints isolated | 0 hours downtime' }
      ]
    }
  },
  {
    id: 'cloud-migration',
    practice: 'Cloud',
    title: 'Reining In Runaway Multi Cloud Egress & Idle Compute Bills',
    architect: 'Terrence Cole (Cloud Economics Lead)',
    rawDump: 'Lift and shift moved 180 VMs straight to public cloud with oversized storage tiers and cross region replication running nonstop. Right sizing instances, moving cold archive buckets, and fixing NAT gateway loops trimmed monthly cloud spend by 34% in 60 days.',
    fluffStripped: 2,
    accuracyClaims: [
      'Rightsizing 180 lifted VMs and reworking NAT routing cut monthly run rate by 34% in 60 days.',
      'Cold archive migration preserved 7 year compliance retention at 78% lower storage unit cost.',
      'Automated weekend shutdown schedules applied strictly to non production dev clusters.'
    ],
    audiences: {
      ciso: {
        label: 'CISO & Risk Brief',
        headline: 'Cut Cloud Waste While Tightening Data Residency & Logging Controls',
        body: 'Unchecked cloud sprawl creates budget shock and forgotten attack surfaces at the same time. Cleaning up orphaned instances and cross region data loops lowers monthly bills by a third while making it far easier to verify where regulated records actually sit.',
        proof: 'Eliminated 37 unmonitored dev workloads during the 60 day sprint.'
      },
      architect: {
        label: 'IT Architect One Pager',
        headline: 'FinOps Telemetry, NAT Gateway Cleanup, and Automated Tiering',
        body: 'Audit 30 day CPU p95 profiles across 180 VMs, replace circular cross region NAT hops with private endpoints, and enforce lifecycle rules moving 90 day inactive logs to cold archive.',
        proof: 'Saves 34% monthly spend with no drop in production SLA headroom.'
      },
      sales: {
        label: 'Sales Discovery Talk Track',
        headline: 'Turning Cloud Bill Frustration Into a Funded Modernization Phase',
        body: 'Ask: How much of last month\'s cloud bill went to moving data between your own regions or keeping staging servers warm at 3:00 AM on Sunday? Show how a 60 day cleanup often self funds the next security upgrade.',
        proof: 'Anchor on 34% recurring savings achieved without slowing engineering.'
      },
      client: {
        label: 'Client Story Angle',
        headline: 'How Savlanta Bananas Turned a Runaway Cloud Bill Into Funded AI Budget',
        body: 'After a rushed data center exit left monthly invoices climbing every quarter, a focused routing and storage audit freed up 34% of annual cloud spend in two months.',
        proof: 'Outcome: reclaimed budget redirected to secure internal AI tooling.'
      }
    },
    diagramSpec: {
      wordCap: 'Show Before vs After spend bars clearly beside the 5 node flow.',
      nodes: [
        { title: '180 Legacy VMs', note: 'p95 utilization audit' },
        { title: 'Private Endpoints', note: 'Stops NAT egress loop' },
        { title: 'Right Sized Compute', note: 'Matches real peak load' },
        { title: 'Cold Archive Tier', note: '7 yr compliance store' },
        { title: 'FinOps Tag Alerts', note: 'Weekly anomaly guard' }
      ],
      copyBlocks: [
        { zone: 'Hero Eyebrow', cap: '6 words', text: 'Cloud Economics & FinOps Cleanup' },
        { zone: 'Core Callout', cap: '18 words', text: 'Fix hidden routing loops and oversized instances so cloud savings fund your next roadmap priority.' },
        { zone: 'Proof Metric Strip', cap: '3 stats', text: '34% spend cut | 60 day turnaround | 37 shadow VMs retired' }
      ]
    }
  },
  {
    id: 'data-center',
    practice: 'Modern Data Center',
    title: 'Consolidating Three Aging Co Location Racks Into High Density Hyperconverged Nodes',
    architect: 'Rachel Kowalczyk (Data Center Principal)',
    rawDump: 'Three aging racks drawing 28 kW and failing firmware audits got consolidated into 6 modern HCI nodes with automated snapshot replication to a secondary site. Power draw dropped 48%, backup recovery time fell from 9 hours to 22 minutes.',
    fluffStripped: 2,
    accuracyClaims: [
      'Hardware consolidation cut rack footprint by 60% and lowered co location power draw by 48%.',
      'Immutable snapshot replication reduced verified disaster recovery time from 9 hours to 22 minutes.',
      'Firmware lifecycle management moved to rolling single click clusters with live workload migration.'
    ],
    audiences: {
      ciso: {
        label: 'CISO & Risk Brief',
        headline: 'Verified 22 Minute Recovery With Immutable Offsite Snapshots',
        body: 'Aging hardware stretches recovery times and leaves unsupported firmware open to known exploits. Moving to immutable replicated snapshots brings verified recovery down from nine hours to twenty two minutes while closing recurring audit findings.',
        proof: 'Quarterly failover test completed in 22 minutes end to end.'
      },
      architect: {
        label: 'IT Architect One Pager',
        headline: '6 Node HCI Consolidation With 48% Power Reduction & Rolling Patching',
        body: 'Replace three legacy SAN and blade racks with six high density HCI nodes supporting live vMotion upgrades and air gapped immutable snapshots to the secondary co location cage.',
        proof: 'Power draw dropped from 28 kW to 14.5 kW immediately.'
      },
      sales: {
        label: 'Sales Discovery Talk Track',
        headline: 'Connecting Co Location Power Bills Directly to Ransomware Resilience',
        body: 'Ask: When was the last time your team actually timed a full recovery drill instead of assuming the backups work? Pair lower co location power bills with a provable 22 minute recovery target.',
        proof: 'Two wins in one refresh: 48% less power and 24x faster recovery.'
      },
      client: {
        label: 'Client Story Angle',
        headline: 'Half the Power Bill, Twenty Four Times Faster Recovery',
        body: 'Consolidating three hot, noisy legacy racks into six modern nodes paid back hardware costs through co location savings while turning weekend maintenance dread into routine weekday patching.',
        proof: 'Outcome: 48% lower power draw and verified 22 minute recovery.'
      }
    },
    diagramSpec: {
      wordCap: 'Highlight the 28 kW to 14.5 kW drop directly on the left cluster.',
      nodes: [
        { title: 'Legacy 3 Rack Estate', note: '28 kW, 9 hr recovery' },
        { title: 'Live Workload Move', note: 'No app outage cutover' },
        { title: '6 Node HCI Cluster', note: '14.5 kW, rolling patch' },
        { title: 'Immutable Snapshots', note: 'Air gapped backup lock' },
        { title: 'Secondary DR Cage', note: '22 min verified restore' }
      ],
      copyBlocks: [
        { zone: 'Hero Eyebrow', cap: '6 words', text: 'Modern Data Center Refresh' },
        { zone: 'Core Callout', cap: '18 words', text: 'Shrink aging racks, cut co location power nearly in half, and prove 22 minute disaster recovery.' },
        { zone: 'Proof Metric Strip', cap: '3 stats', text: '48% power drop | 22 min recovery | 60% smaller footprint' }
      ]
    }
  }
];

export const SME_INTERVIEW_KITS = {
  'Enterprise AI': [
    'What specific manual task were employees already doing in public AI tools before IT stepped in?',
    'Where does the sensitive data actually sit today, and which permission system acts as the source of truth?',
    'What broke during the pilot that forced an architecture change before production?',
    'Give me one before and after number an IT director would verify on a whiteboard.',
    'What is the single misconception buyers bring to this topic that we should correct up front?'
  ],
  'Cybersecurity': [
    'If an attacker landed on one unmanaged office device today, how many hops to a critical database?',
    'How did you prove new segmentation rules would not break a live app before enforcing them?',
    'Which legacy device category gave the team the hardest surprise during discovery?',
    'What concrete metric shifted after cutover (reachable paths, alert noise, audit findings)?',
    'What phrase do security vendors overuse here that makes CISOs tune out immediately?'
  ],
  'Cloud': [
    'Which single line item on the cloud invoice shocked the finance team most?',
    'How much of the savings came from fixing architecture loops versus simple instance sizing?',
    'What guardrails stop engineers from spinning back up the exact same waste next quarter?',
    'How long did it take from audit kickoff to the first visible drop on the monthly statement?',
    'Where does public cloud still beat on premises here so our piece sounds honest, not biased?'
  ],
  'Modern Data Center': [
    'What hardware failure or firmware audit finally pushed the refresh onto this year\'s calendar?',
    'How much rack space and kilowatt draw disappeared once workloads moved onto the new nodes?',
    'Walk me through an actual timed recovery test rather than a vendor spec sheet claim.',
    'What weekend maintenance chore does the ops team never have to stay awake for anymore?',
    'If a CFO asks why not push everything to public cloud instead, what is the two sentence math answer?'
  ]
};

export const INITIAL_QUEUE = [
  { id: 'MQ-201', title: 'Enterprise AI Governance Executive One Pager', bucket: 'Core Narrative Assets', requester: 'Pat O\'Donnell', stage: 'SME Accuracy Lock', target: 'Highspot & Web' },
  { id: 'MQ-202', title: 'CISO Zero Trust Discovery Battlecard', bucket: 'Sales Enablement One Pagers', requester: 'Greg Miller (Sales)', stage: 'Design Handoff', target: 'Highspot' },
  { id: 'MQ-203', title: 'Cloud Egress Savings Proof Slide Refresh', bucket: 'Quick Refreshes', requester: 'LaTrell Jackson (Account Exec)', stage: 'Editorial Draft', target: 'SharePoint Deck' },
  { id: 'MQ-204', title: 'Modern Data Center Power & Recovery Case Study', bucket: 'Core Narrative Assets', requester: 'Rachel Kowalczyk', stage: 'Ready to Publish', target: 'Web & PDF' },
  { id: 'MQ-205', title: 'Q2 Security Architecture Diagram Kit', bucket: 'Sales Enablement One Pagers', requester: 'Samira Haddad', stage: 'Intake Triage', target: 'Monday Board' }
];

export const REDPEN_SAMPLES = [
  {
    name: 'Vendor Fluff Overload (Default)',
    text: 'Myriad360 helps enterprise leaders leverage next gen, world class AI synergy to deliver seamless digital transformation around the bend. Let us circle back to put a pin in legacy silos with holistic, turnkey cloud solutions that unlock unprecedented value.'
  },
  {
    name: 'Vague Security Pitch',
    text: 'Our battle tested cybersecurity experts leverage industry leading best of breed frameworks to empower seamless resilience and future proof your holistic risk posture across every dynamic touchpoint.'
  },
  {
    name: 'Clean Human Rewrite',
    text: 'We mapped east west traffic across 12 clinics for 14 days before enforcing a single block rule, isolating 420 unmanaged medical devices with no clinic downtime.'
  }
];

export const REDPEN_RULES = [
  { phrase: 'leverage', reason: 'Corporate filler. Say "use", "connect", or "run".', fix: 'use' },
  { phrase: 'next gen', reason: 'Empty vendor cliché with no technical meaning.', fix: 'current' },
  { phrase: 'world class', reason: 'Unbacked brag. Replace with a verified client number.', fix: 'verified' },
  { phrase: 'synergy', reason: 'Instant CISO eye roll trigger. Describe the real integration.', fix: 'direct integration' },
  { phrase: 'seamless', reason: 'Engineers know migrations take work. Name how you cut risk.', fix: 'low disruption' },
  { phrase: 'around the bend', reason: 'Vague idiom. State the actual timeline or milestone.', fix: 'this quarter' },
  { phrase: 'circle back', reason: 'Meeting stall filler. Name the next concrete step.', fix: 'follow up' },
  { phrase: 'put a pin in', reason: 'Passive corporate stall. Say what is paused and why.', fix: 'pause' },
  { phrase: 'holistic', reason: 'Too fuzzy. List the exact layers covered.', fix: 'end to end' },
  { phrase: 'turnkey', reason: 'Overpromises. Show what your team handles versus the client.', fix: 'ready to deploy' },
  { phrase: 'unprecedented value', reason: 'No proof. Replace with latency, cost, or recovery math.', fix: '34% lower cloud spend' },
  { phrase: 'best of breed', reason: 'Dated sales jargon. Name the actual tool or standard.', fix: 'proven' },
  { phrase: 'future proof', reason: 'Impossible claim. Explain how upgrades stay modular.', fix: 'modular' }
];

export const BINGO_QUESTIONS = [
  {
    fluff: '"Next gen frictionless cloud native synergy fabric for agile enterprise scale."',
    options: [
      'A private cloud cluster with automated routing that cuts cross region egress fees by 34%.',
      'A holistic digital transformation engine optimizing dynamic synergy across cloud silos.',
      'Best of breed hyper converged scale leveraging modern enterprise agility.'
    ],
    correct: 0
  },
  {
    fluff: '"Let us circle back and put a pin in legacy risk while leveraging holistic Zero Trust."',
    options: [
      'We will empower seamless threat mitigation with world class paradigm shifts.',
      'We will map clinic network traffic for 14 days, then isolate unmanaged printers from billing servers.',
      'We will align key stakeholders around the bend to elevate security posture.'
    ],
    correct: 1
  },
  {
    fluff: '"Empowering visionary data center excellence through turnkey modernization journeys."',
    options: [
      'Driving unprecedented compute synergy for next gen infrastructure leaders.',
      'Unlocking seamless operational leverage across mission critical assets.',
      'Consolidating three aging racks into six nodes to cut power draw by 48% and restore backups in 22 minutes.'
    ],
    correct: 2
  },
  {
    fluff: '"Accelerating AI readiness via frictionless data democratization ecosystems."',
    options: [
      'Hosting private GPU inference wired to existing SharePoint permissions so analysts stop pasting contracts into public chats.',
      'Leveraging cognitive transformation pipelines for world class enterprise intelligence.',
      'Delivering holistic AI synergy around the bend with turnkey governance.'
    ],
    correct: 0
  },
  {
    fluff: '"Proactive lifecycle optimization mitigating dynamic budgetary headwinds."',
    options: [
      'Empowering FinOps stakeholders with seamless fiscal alignment.',
      'Shutting off idle dev servers on weekends and moving 90 day old logs to cold storage.',
      'Putting a pin in cloud sprawl via next gen cost synergy.'
    ],
    correct: 1
  },
  {
    fluff: '"Seamless cross functional enablement catalyzing commercial velocity."',
    options: [
      'Giving sales reps a 1 page brief with three real client numbers they can repeat on Tuesday calls.',
      'Leveraging world class storytelling synergy across revenue pods.',
      'Driving holistic buyer resonance around the bend.'
    ],
    correct: 0
  }
];

export const WHITEBOARD_BLOCKS = [
  { id: 'W1', label: '1. Legacy Branch Users (SSO)', hint: 'Starts on the left where employees log in.' },
  { id: 'W2', label: '2. Next Gen Firewall & DLP', hint: 'Inspects outbound prompts before traffic moves deeper.' },
  { id: 'W3', label: '3. Private RBAC Vector Index', hint: 'Checks SharePoint folder permissions before fetching docs.' },
  { id: 'W4', label: '4. Isolated US GPU Cluster', hint: 'Runs private AI inference using only approved snippets.' },
  { id: 'W5', label: '5. SIEM Compliance Archive', hint: 'Sits on the right logging every prompt and response for audits.' }
];
