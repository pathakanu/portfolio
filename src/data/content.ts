/**
 * ALL site text lives here: levels, captions, inspect cards, case studies,
 * skills and links. Edit this file to change words; scenes and pages read from it.
 *
 * Anything written as `[TODO: …]` is shown on the site as-is until replaced.
 */

export const TODO = {
  cvPdf: '[TODO: add PDF]',
  repoUrl: '[TODO: repo URL]',
  makerDetails: '[TODO: optional — add the stack used and any time saved, only if I confirm the numbers]',
} as const;

export const person = {
  name: 'Anurag Pathak',
  role: 'Lead QA Engineer',
  subtitle: 'LEAD QA ENGINEER · QA AUTOMATION · AI IN QA',
  summary:
    'QA lead with 6+ years of owning quality for live products in healthcare, IoT and media.',
  email: 'anuragpathak54@gmail.com',
  /** Shown on the site as written; the tel: link drops the spaces and dashes. */
  phone: '+91-9525500039',
  github: 'https://github.com/pathakanu',
  linkedin: 'https://www.linkedin.com/in/anurag-pathak-02836317b/',
  /** Served from /public. Leave the file out and the site shows TODO.cvPdf instead of a link. */
  cvPdf: '/Anurag_Pathak_CV.pdf',
  /** Repository of this portfolio. Empty = show TODO.repoUrl instead of a link. */
  repoUrl: 'https://github.com/pathakanu/portfolio',
  /** Path of the tests folder inside the repo, appended to repoUrl. */
  testsPath: '/tree/main/tests',
} as const;

export const seo = {
  title: 'Anurag Pathak — Lead QA Engineer | The Tester',
  description:
    'QA lead with 6+ years of owning quality for live products in healthcare, IoT and media. Play through my career, or skip straight to the CV.',
  /** TODO: set SITE_URL in Vercel (or change this fallback) to the real production domain. */
  siteUrl: 'https://anurag-pathak.vercel.app',
} as const;

export interface InspectCard {
  id: string;
  /** Short name of the object, used in the button label: "Inspect: <object>" */
  object: string;
  title: string;
  points: string[];
  links?: { label: string; href: string }[];
  note?: string;
}

export interface Level {
  id: string;
  /** "00", "01", "05B"… or '' for title/final */
  num: string;
  name: string;
  hud: string;
  period?: string;
  org?: string;
  role?: string;
  caption: string;
  inspects: InspectCard[];
}

export interface Boss {
  id: string;
  slug: string;
  num: number;
  name: string;
  hud: string;
  severity?: string;
  tags: string[];
  /** The short line on screen. */
  caption: string;
  /** Text painted on the "everything is fine" signal lamp(s). */
  lamps: string[];
  /** Text on the red tag when the hidden layer is revealed. */
  tag: string;
  story: string;
  report: {
    context: string;
    noticed: string;
    how: string;
    outcome: string;
    skills: string[];
  };
}

export const title = {
  /** HUD label on the title screen; empty = no label. */
  hud: '',
  loading: 'RUNNING TEST SUITE…',
  prompt: 'SCROLL TO START  ·  OR HOLD D',
};

export const levels: Level[] = [
  {
    id: 'boot',
    num: '00',
    name: 'BOOT',
    hud: 'LEVEL 00 · BOOT',
    period: '2018–2021',
    org: 'Garden City University, Bengaluru',
    role: 'Bachelor of Computer Applications',
    caption: 'Bachelor of Computer Applications. Garden City University, Bengaluru.',
    inspects: [],
  },
  {
    id: 'screens',
    num: '01',
    name: 'THE SCREENS',
    hud: 'LEVEL 01 · LG SOFT INDIA',
    period: 'Jun 2020 – Feb 2022',
    org: 'LG Soft India',
    role: 'Test Engineer',
    caption:
      "First job: Test Engineer. I tested LG's webOS smart-TV platform, hardware and software.",
    inspects: [
      {
        id: 'lg-terminal',
        object: 'the terminal on the rock',
        title: 'The terminal · TeraTerm',
        points: [
          'Ran system-level checks on the webOS platform via TeraTerm.',
          'Wrote test cases for core system functions.',
        ],
      },
      {
        id: 'lg-screens',
        object: 'the field of screens',
        title: 'The screens · OTT apps',
        points: [
          'Tested OTT apps (Netflix, Prime Video, Hulu) end to end on the webOS App Store.',
          'Installation, UI consistency and streaming quality, across TV models.',
        ],
      },
    ],
  },
  {
    id: 'conveyor',
    num: '02',
    name: 'THE CONVEYOR',
    hud: 'LEVEL 02 · SHUTTERSTOCK IRIS',
    period: 'Feb 2022 →',
    org: 'Think Future Technologies · Shutterstock IRIS',
    role: 'Senior Test Engineer (Automation Lead)',
    caption:
      "Joined Think Future Technologies as Senior Test Engineer (Automation Lead). First stop: automated suites for Shutterstock's IRIS platform.",
    inspects: [
      {
        id: 'iris-arch',
        object: 'the scanning arch',
        title: 'The scanning arch · IRIS',
        points: [
          "Ran automated test suites for Shutterstock's IRIS platform in Agile Scrum.",
          'Tracked progress in Jira.',
        ],
      },
    ],
  },
  {
    id: 'signal',
    num: '03',
    name: 'THE SIGNAL',
    hud: 'LEVEL 03 · BALISTON',
    org: 'Baliston · IoT healthcare, Dubai',
    role: 'Sole QA on the account',
    caption:
      'Sole QA on the account. IoT-enabled footwear: if the shoe and the app disagree, somebody has to find out why.',
    inspects: [
      {
        id: 'baliston-signal',
        object: 'the broken signal line',
        title: 'The broken signal · Baliston',
        points: [
          'Owned the full testing lifecycle, and the test strategy with the client.',
          'Wrote device–app sync scenarios and tested the devices.',
          'Diagnosed device-to-cloud API failures across the firmware, mobile and cloud teams.',
          'Led bug triage on an Azure DevOps Kanban board.',
        ],
      },
    ],
  },
  {
    id: 'bridge',
    num: '04',
    name: 'THE LONG BRIDGE',
    hud: 'LEVEL 04 · SCIENSUS',
    org: 'Sciensus · UK healthcare, InTouch patient app',
    role: 'QA lead',
    caption:
      'QA lead for a React Native patient app on Microsoft Dynamics 365, used by NHS patients. I owned the road from test to production.',
    inspects: [
      {
        id: 'sciensus-gates',
        object: 'the three gates',
        title: 'TEST → PRE-PROD → PROD',
        points: [
          'Owned release readiness from test to pre-prod to prod.',
          'Onboarding, profile management, authorised contacts, first-order identification, medication and blood reminders, symptom tracker, track-and-trace and push notifications.',
          'Sole QA owner for push notifications.',
        ],
      },
      {
        id: 'sciensus-machine',
        object: 'the machine beside the bridge',
        title: 'The machine · Automation framework',
        points: [
          'Built the automation framework in TypeScript with WebdriverIO, Appium and Mocha.',
          'Cross-device runs on BrowserStack.',
          'Quality gates in Azure DevOps CI/CD.',
        ],
      },
      {
        id: 'sciensus-pillar',
        object: 'the layers carved in the pillar',
        title: 'The pillar · Every layer verified',
        points: [
          'UI',
          'APIs',
          'Azure Service Bus messages',
          'Stored procedures',
          'Database records',
          'PostHog analytics events',
        ],
      },
      {
        id: 'sciensus-tablet',
        object: 'the stone tablet',
        title: 'The tablet · First Order Logic',
        points: [
          'Wrote the First Order Logic business rules for the Confirm Order tile.',
          'Specification, decision matrix, test cases and flow diagram.',
        ],
      },
    ],
  },
];

export const bossIntro = {
  heading: 'BOSS LEVELS · DEFECTS CAUGHT BEFORE USERS DID',
  note: 'Each one passed a check before I looked underneath.',
};

export const bosses: Boss[] = [
  {
    id: 'b1',
    slug: 'the-hollow-bridge',
    num: 1,
    name: 'THE HOLLOW BRIDGE',
    hud: 'BOSS 1 · THE HOLLOW BRIDGE',
    severity: 'P1',
    tags: ['Database', 'Integration'],
    caption: 'The lights said pass. The database said otherwise.',
    lamps: ['SIGNED OFF ✓', 'EVENTS OK ✓'],
    tag: 'P1',
    story:
      'Blood-test reminders flowed Dynamics 365 → Azure Service Bus → backend. It had passed sign-off and the PostHog events were correct. My own database checks showed patient actions weren’t being saved. I raised a P1 and held the release until it was fixed in test and pre-production.',
    report: {
      context:
        'Blood-test reminders in the patient app flowed from Dynamics 365, through Azure Service Bus, to the backend. The feature had passed sign-off, and the PostHog analytics events were correct.',
      noticed: 'Patient actions weren’t being saved.',
      how: 'I didn’t stop at the UI and the analytics events. My own database checks showed that patient actions weren’t being saved.',
      outcome:
        'I raised a P1 and held the release until it was fixed in test and pre-production.',
      skills: [
        'Database testing',
        'Integration testing',
        'Microsoft Dynamics 365',
        'Azure Service Bus',
        'PostHog',
        'Release readiness',
      ],
    },
  },
  {
    id: 'b2',
    slug: 'the-bell-that-never-stops',
    num: 2,
    name: 'THE BELL THAT NEVER STOPS',
    hud: 'BOSS 2 · THE BELL',
    severity: 'P1',
    tags: ['Stored procedure', 'Notifications', 'Compliance'],
    caption: 'Same message. Every day. Until I followed the rope.',
    lamps: ['SENT ✓'],
    tag: 'P1',
    story:
      'As sole QA owner for push notifications, I traced the patient-selection stored procedure and found new patients with a ready prescription would get the same SMS and email every day until their first order. The notification was paused until the fix shipped; stakeholders recognised the catch for protecting the client’s NHS standing.',
    report: {
      context:
        'I was the sole QA owner for push notifications on the patient app. Which patients get a notification is decided by a patient-selection stored procedure.',
      noticed:
        'New patients with a ready prescription would get the same SMS and email every day until their first order.',
      how: 'I traced the patient-selection stored procedure itself, rather than only checking that a notification arrived.',
      outcome:
        'The notification was paused until the fix shipped. Stakeholders recognised the catch for protecting the client’s NHS standing.',
      skills: [
        'Stored procedures',
        'SQL',
        'Notification testing',
        'Root-cause analysis',
        'Compliance',
      ],
    },
  },
  {
    id: 'b3',
    slug: 'the-curtain',
    num: 3,
    name: 'THE CURTAIN',
    hud: 'BOSS 3 · THE CURTAIN',
    tags: ['Exploratory', 'Reporting', 'Feature flag'],
    caption: 'Three steps on the same stone. The ledger wrote one.',
    lamps: ['TEAM A ✓', 'TEAM B ✓', 'PRE-PROD ✓'],
    tag: 'DEFECT',
    story:
      'After two teams signed off and pre-production regression passed, exploratory testing showed a symptom logged several times at the same body location was counted once in reports. Fixed before the flag went live, so no patient saw wrong data.',
    report: {
      context:
        'The change sat behind a feature flag. Two teams had signed it off, and pre-production regression had passed.',
      noticed:
        'A symptom logged several times at the same body location was counted once in reports.',
      how: 'Exploratory testing, after the scripted checks had already passed.',
      outcome: 'Fixed before the flag went live, so no patient saw wrong data.',
      skills: ['Exploratory testing', 'Reporting', 'Feature flags', 'Regression testing'],
    },
  },
  {
    id: 'b4',
    slug: 'two-machines-one-rope',
    num: 4,
    name: 'TWO MACHINES, ONE ROPE',
    hud: 'BOSS 4 · TWO MACHINES, ONE ROPE',
    tags: ['Business rules', 'Cross-team', 'Zero defects'],
    caption: 'One rule. Two teams. Zero defects.',
    lamps: ['TEAM A ✓', 'TEAM B ✓'],
    tag: 'RULE GAP',
    story:
      'Profile management and the onboarding tile, built by two teams, edited the same patient data under different rules. I mapped every gap, got both product owners to agree one set of rules, and shipped the unified flow with zero defects.',
    report: {
      context:
        'Profile management and the onboarding tile were built by two teams. Both edited the same patient data, under different rules.',
      noticed: 'The same patient data was being edited under two different sets of rules.',
      how: 'I mapped every gap between the two flows.',
      outcome:
        'Both product owners agreed one set of rules, and I shipped the unified flow with zero defects.',
      skills: ['Business rules', 'Cross-team coordination', 'End-to-end testing'],
    },
  },
];

export const workshop: Level = {
  id: 'workshop',
  num: '05',
  name: 'THE WORKSHOP',
  hud: 'LEVEL 05 · AI IN QA',
  org: 'AI in QA',
  caption:
    'I built the whole pipeline: from a new requirement to a reviewed test case in Azure DevOps. Every card still passes a human gate.',
  inspects: [
    {
      id: 'ai-pipeline',
      object: 'the automatons',
      title: 'End-to-end agentic pipeline for the manual QA team (2026)',
      points: [
        'Knowledge base maintenance: the manual QA team’s single source of truth. Business rules (BR-) and open questions (OQ-) tracked per feature and kept up to date as new PBIs come in.',
        'Test case creation: six GitHub Copilot skills (/ask-feature, /process-pbi, /generate-test-cases, /upload-test-cases and others) draft test cases from the knowledge base.',
        'Review, then direct upload: test cases go through a mandatory PR review. Once approved, they are uploaded directly to Azure DevOps. No manual copying.',
        'Traceability: PBI → business rule → test case → ADO test case.',
        'Regression impact: a feature dependency map shows what to retest; size limits keep token use low.',
      ],
    },
    {
      id: 'ai-orb',
      object: 'the glass orb',
      title: 'The glass orb · LLM evaluation',
      points: [
        'LLM evaluation pipelines with LangSmith and RAGAS.',
        'Traced failures to the retrieval, embedding or generation stage, turning “the bot is wrong” into reproducible, stage-specific defects.',
        'Golden datasets and score thresholds in CI as release gates.',
      ],
    },
  ],
};

export const workshopSigns = ['PBI', 'RULE', 'TEST CASE', 'ADO'];

export const maker: Level = {
  id: 'maker',
  num: '05B',
  name: 'THE MAKER',
  hud: 'LEVEL 05B · THE MAKER',
  org: 'Test patients on demand (Dynamics 365)',
  caption:
    'The team describes the patient they need. The agent builds them in Dynamics. No specs written.',
  inspects: [
    {
      id: 'maker-machine',
      object: 'the machine with the horn',
      title: 'Agentic test-data creation on Microsoft Dynamics 365',
      points: [
        'Testers explain in plain language what sort of patient they need for a test.',
        'The agent creates that type of patient in Dynamics.',
        'The team no longer writes specs to set up test data.',
      ],
      note: TODO.makerDetails,
    },
  ],
};

export const makerPrompts = [
  'A new patient with a ready prescription who hasn’t placed a first order.',
  'A patient with an authorised contact and a blood-test reminder due.',
];
export const makerTags = ['PRESCRIPTION READY', 'NO FIRST ORDER'];
export const makerHud = 'PATIENTS CREATED: ∞ · SPECS WRITTEN: 0';

export const arsenal = {
  id: 'arsenal',
  num: '06',
  name: 'THE ARSENAL',
  hud: 'LEVEL 06 · SKILLS',
  caption: 'Skills, hung where I can reach them.',
  groups: [
    {
      name: 'Testing',
      items: [
        'Functional',
        'Integration',
        'Regression',
        'E2E',
        'Exploratory',
        'API',
        'Database',
        'Mobile',
        'IoT device testing',
        'Release Readiness',
        'Root-Cause Analysis',
      ],
    },
    {
      name: 'Automation',
      items: ['Playwright', 'WebdriverIO', 'Appium', 'Mocha', 'Selenium', 'Postman', 'BrowserStack'],
    },
    {
      name: 'Data & Backend',
      items: [
        'SQL',
        'Stored Procedures',
        'PostgreSQL',
        'Microsoft Dynamics 365',
        'Azure Service Bus',
        'PostHog',
      ],
    },
    {
      name: 'AI in QA',
      items: [
        'Agentic QA pipelines',
        'GitHub Copilot Skills',
        'AI test-data generation (Dynamics 365)',
        'LangSmith',
        'RAGAS',
        'Giskard',
        'LLM Evaluation Pipelines',
      ],
    },
    { name: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Go', 'Solidity'] },
    {
      name: 'Process & Tools',
      items: ['Azure DevOps', 'Jira', 'CI/CD', 'Feature Flags', 'Agile/Scrum', 'Kanban'],
    },
  ],
};

export const stones = {
  id: 'stones',
  num: '07',
  name: 'THE STONES',
  hud: 'LEVEL 07 · HOW I TEST',
  caption: 'How I test.',
  items: [
    'Sign-off is not the finish line. If the UI and analytics pass, check the database.',
    'Business rules first, test cases second.',
    'Trace it to the root: logs, APIs, messages, procedures, records.',
    'Own the release: test → pre-prod → prod, with a clear go/no-go.',
    'Scripts prove what we expected. Exploring finds what we didn’t.',
  ],
};

export interface Project {
  id: string;
  name: string;
  meta: string;
  summary: string;
  url: string;
  urlLabel: string;
}

export const quests = {
  id: 'quests',
  num: '08',
  name: 'SIDE QUESTS',
  hud: 'LEVEL 08 · SIDE QUESTS',
  caption: 'Side quests. Three lit huts off the path.',
  projects: [
    {
      id: 'rag-eval',
      name: 'RAG Evaluation Framework',
      meta: 'Python · Giskard · 2024',
      summary:
        'Retrieval accuracy, vector-similarity validation, response consistency and hallucination checks.',
      url: 'https://github.com/pathakanu/Rag-LLM_Evalution',
      urlLabel: 'github.com/pathakanu/Rag-LLM_Evalution',
    },
    {
      id: 'emp-contract',
      name: 'Employee Management Smart Contract',
      meta: 'Solidity · 2022',
      summary: 'Blockchain-based employee management system.',
      url: 'https://github.com/pathakanu/TFTEmp_Contract',
      urlLabel: 'github.com/pathakanu/TFTEmp_Contract',
    },
    {
      id: 'this-world',
      name: 'This world',
      meta: 'Astro · TypeScript · GSAP',
      summary: 'The portfolio itself: tested with Playwright and axe in CI.',
      url: 'https://github.com/pathakanu/portfolio',
      urlLabel: 'github.com/pathakanu/portfolio',
    },
  ] as Project[],
};

export const city = {
  id: 'city',
  num: '09',
  name: 'THE CITY LIGHTS',
  hud: 'LEVEL 09 · BEYOND QA',
  caption:
    'After hours: co-founder of Urjza (Adiray Global Trade Pvt. Ltd.), since Nov 2023. Go OCPP backend, FastAPI services, LangGraph agents gated on evals.',
  link: { label: 'urjza.com', href: 'https://urjza.com' },
};

export const final = {
  hud: 'PLAYER 2',
  hudTests: 'TESTS 40/40 PASSED · DEFECTS CAUGHT: 4',
  heading: 'PLAYER 2, READY?',
  copy: 'Need someone to own quality on your product? Let’s find the bugs before your users do.',
  bugReport: 'Found a bug in this world? Report it →',
  bugSubject: 'Bug report: your portfolio',
  continue: 'CONTINUE?',
  newGamePlus: 'NEW GAME+',
  testedWith: 'This world is tested with Playwright →',
};

export const ui = {
  skip: 'SKIP THE GAME',
  play: 'PLAY THE GAME',
  totalTests: 40,
  readReport: 'Read the full report',
};

export const education = {
  degree: 'Bachelor of Computer Applications',
  school: 'Garden City University, Bengaluru',
  period: '2018–2021',
};

/** Experience entries for Plain Mode (/cv). Same facts as the levels above. */
export const experience = [
  {
    org: 'Think Future Technologies',
    role: 'Senior Test Engineer (Automation Lead)',
    period: 'Feb 2022 → present',
    accounts: [
      {
        name: 'Sciensus · UK healthcare (InTouch patient app)',
        points: [
          'QA lead for a React Native patient app on Microsoft Dynamics 365, used by NHS patients.',
          ...levels[4].inspects.flatMap((c) =>
            c.id === 'sciensus-pillar'
              ? ['Verified every layer: UI, APIs, Azure Service Bus messages, stored procedures, database records, PostHog analytics events.']
              : c.points,
          ),
        ],
      },
      {
        name: 'Baliston · IoT healthcare, Dubai',
        points: [
          'Sole QA on the account: IoT-enabled footwear and its companion app.',
          ...levels[3].inspects[0].points,
        ],
      },
      {
        name: 'Shutterstock IRIS',
        points: levels[2].inspects[0].points,
      },
    ],
  },
  {
    org: 'LG Soft India',
    role: 'Test Engineer',
    period: 'Jun 2020 – Feb 2022',
    accounts: [
      {
        name: 'webOS smart-TV platform (hardware and software)',
        points: levels[1].inspects.flatMap((c) => c.points),
      },
    ],
  },
];
