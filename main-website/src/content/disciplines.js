/**
 * The eight disciplines. Order must match BLOCKS in src/mark/blocks.js:
 * each discipline owns one block of the logo.
 *
 * Technology stacks are retained for the separate capability profile.
 * They are not displayed in the homepage capability details.
 */

export const DISCIPLINES = [
  {
    id: 'software',
    name: 'Custom software',
    interest: 'Custom software development',
    text: 'Portals, platforms and internal tools designed around how your organisation actually works, then built to be changed as it does.',
    gives: [
      'Web applications and customer portals',
      'Roles, permissions and data models',
      'Back-end services and private APIs',
    ],
    tools: 'React, Next.js, TypeScript, Node.js, Python, PostgreSQL',
  },
  {
    id: 'enterprise',
    name: 'Enterprise applications',
    interest: 'Enterprise applications',
    text: 'The systems that departments run on. We replace shared spreadsheets and ageing tools with one record everybody can trust.',
    gives: [
      'Operational and back-office platforms',
      'Approval chains with a full history',
      'Migration away from legacy tools',
    ],
    tools: 'TypeScript, FastAPI, PostgreSQL, MongoDB',
  },
  {
    id: 'ai',
    name: 'AI and machine learning',
    interest: 'Artificial intelligence and machine learning',
    text: 'Models put to work inside a real process: reading documents, finding answers, flagging risk. Every result can be traced and a person signs off what matters.',
    gives: [
      'Retrieval and document understanding',
      'Computer vision and predictive models',
      'Evaluation, tracing and human review',
    ],
    tools: 'PyTorch, LLMs, RAG, OpenCV',
  },
  {
    id: 'integration',
    name: 'Integration and APIs',
    interest: 'Systems integration and API development',
    text: 'We connect the software you already own, so data is entered once and arrives everywhere it is needed, with failures caught instead of lost.',
    gives: [
      'REST APIs and webhooks',
      'Structured imports and data mapping',
      'Retry, reconciliation and monitoring',
    ],
    tools: 'REST, webhooks, ETL, Python, Node.js',
  },
  {
    id: 'automation',
    name: 'Process automation',
    interest: 'Business process automation',
    text: 'Repetitive work handed to software and exceptions handed to people. We map the process first, because automating a bad one only makes it faster.',
    gives: [
      'Document and approval workflows',
      'Scheduled reports and notifications',
      'Clear hand-offs for unusual cases',
    ],
    tools: 'Python, Node.js, workflow engines, messaging APIs',
  },
  {
    id: 'public',
    name: 'Public-sector services',
    interest: 'Public-sector and institutional solutions',
    text: 'Services that citizens can finish on a phone and officers can defend in an audit. Accessible by default, separated from back-office systems by design.',
    gives: [
      'Application and permit portals',
      'Case review and document intake',
      'Audit trails and access control',
    ],
    tools: 'Accessible HTML, React, PostgreSQL, private APIs',
  },
  {
    id: 'logistics',
    name: 'Logistics software',
    interest: 'Logistics and operational software',
    text: 'From load to paycheck without a spreadsheet in between: settlements, commissions, deductions and the reports behind them.',
    gives: [
      'Driver settlement and dispatcher commission',
      'Fuel, toll and advance reconciliation',
      'Statements, corrections and history',
    ],
    tools: 'React, FastAPI, PostgreSQL, PDF and messaging services',
  },
  {
    id: 'cloud',
    name: 'Cloud and DevOps',
    interest: 'Cloud infrastructure and DevOps',
    text: 'Reliable infrastructure that keeps business-critical systems secure, available and ready to scale as your organisation grows.',
    gives: [
      'Containerised, reproducible environments',
      'Automated tests and deployment',
      'Logging, monitoring and runbooks',
    ],
    tools: 'Docker, CI/CD, Git, cloud platforms',
  },
];