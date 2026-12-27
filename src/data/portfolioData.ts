import type { ApiEndpointSpec, PortfolioProject } from '../utils/portfolioLogic';

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'pulsedb',
    index: '01',
    title: 'PulseDB Profiler',
    category: 'Distributed Systems',
    year: '2026',
    location: 'Singapore / Remote',
    client: 'Pulse Data Systems',
    role: 'Lead Full-Stack Engineer',
    timeline: '16 Weeks',
    image: '/src/assets/images/mc_pulsedb_servers_1798356412949.jpg',
    imageAlt: 'Travertine beige architectural server hall with dark maroon anodized cabinets and cream skylights',
    tagline: 'Continuous PostgreSQL query profiler and automated index advisor for high-throughput teams.',
    overview:
      'Pulse Data needed an engineering console capable of inspecting live query plans across hundreds of read replicas without slowing production databases. I designed the Go ingestion collector, time-series rollup tables, and a fast React flamegraph UI.',
    challenge:
      'Existing APM tools drowned developers in noisy graphs while hiding the exact sequential scan or lock contention causing p99 spikes during peak traffic.',
    solution:
      'Built a low-overhead pg_stat_statements streaming agent paired with explain-plan diffing, instant SQL regression alerts, and copy-ready migration snippets.',
    deliverables: [
      'Go Collector Agent',
      'PostgreSQL Rollup Schema',
      'React Query Plan Explorer',
      'Regression Alert Rules',
    ],
    stack: ['Go', 'PostgreSQL', 'React', 'TypeScript', 'ClickHouse'],
    repoLabel: 'github.com/sameer/pulsedb-profiler',
    metrics: [
      { label: 'Query Throughput', value: '120k/s', context: 'Sustained ingestion across clusters' },
      { label: 'p99 Reduction', value: '-61%', context: 'Average across pilot customer DBs' },
      { label: 'Collector Overhead', value: '< 0.8%', context: 'CPU footprint on primary nodes' },
    ],
    featured: true,
    fallbackTone: '#4A121C',
  },
  {
    id: 'meridian-ledger',
    index: '02',
    title: 'Meridian Ledger',
    category: 'Backend & APIs',
    year: '2026',
    location: 'London / Remote',
    client: 'Meridian Payments',
    role: 'Senior Backend Engineer',
    timeline: '12 Weeks',
    image: '/src/assets/images/mc_meridian_desk_1798356413171.jpg',
    imageAlt: 'Champagne-beige laptop beside a deep maroon leather ledger notebook and cream espresso cup on travertine',
    tagline: 'Idempotent double-entry settlement API processing multi-currency payouts with zero drift.',
    overview:
      'Architected a strictly serializable ledger service backing merchant payouts in 14 currencies. Every mutation enforces UUID idempotency keys, atomic journal postings, and signed webhook delivery with exponential backoff.',
    challenge:
      'Legacy batch scripts caused reconciliation mismatches during partial retries and daylight-saving cutovers across partner banks.',
    solution:
      'Replaced fragile cron reconciliation with an append-only double-entry schema, optimistic locking guards, and real-time balance assertions verified inside CI.',
    deliverables: [
      'Double-Entry Ledger Core',
      'Idempotent REST API',
      'Signed Webhook Dispatcher',
      'Audit Export CLI',
    ],
    stack: ['Go', 'PostgreSQL', 'Redis', 'Docker', 'OpenAPI'],
    repoLabel: 'private / production service',
    metrics: [
      { label: 'Monthly Volume', value: '$18M', context: 'Settled with zero balance drift' },
      { label: 'API Latency p95', value: '38ms', context: 'End-to-end journal write' },
      { label: 'Service Uptime', value: '99.98%', context: 'Trailing 12-month SLA' },
    ],
    fallbackTone: '#521723',
  },
  {
    id: 'relay-canvas',
    index: '03',
    title: 'Relay Workspace',
    category: 'Full-Stack',
    year: '2025',
    location: 'San Francisco / Remote',
    client: 'Relay Collaboration Inc.',
    role: 'Staff Full-Stack Engineer',
    timeline: '14 Weeks',
    image: '/src/assets/images/mc_relay_studio_1798356413388.jpg',
    imageAlt: 'Two engineers sketching architecture diagrams on a cream frosted glass wall in a beige and maroon studio',
    tagline: 'Local-first multiplayer architecture board with offline CRDT sync and GitHub PR embeds.',
    overview:
      'Built an end-to-end collaborative workspace where engineering teams sketch system diagrams together in real time, leave threaded review comments, and embed live read-only snapshots directly inside pull requests.',
    challenge:
      'Naive WebSocket broadcasting dropped updates on flaky conference Wi-Fi and produced jittery cursor rendering past 20 simultaneous collaborators.',
    solution:
      'Adopted Yjs CRDT state synchronization with IndexedDB offline persistence, delta-compressed WebSocket frames, and off-main-thread canvas hit testing.',
    deliverables: [
      'CRDT Sync Engine',
      'Real-Time Presence Server',
      'Interactive Canvas UI',
      'GitHub App Integration',
    ],
    stack: ['TypeScript', 'React', 'Node.js', 'WebSockets', 'IndexedDB'],
    repoLabel: 'github.com/sameer/relay-workspace',
    metrics: [
      { label: 'Sync Latency', value: '24ms', context: 'Peer-to-peer delta broadcast' },
      { label: 'Weekly Teams', value: '4,200', context: 'Active engineering orgs' },
      { label: 'Conflict Loss', value: '0%', context: 'Verified offline reconnect suite' },
    ],
    fallbackTone: '#3F141B',
  },
  {
    id: 'kestrel-ci',
    index: '04',
    title: 'Kestrel Runner',
    category: 'Distributed Systems',
    year: '2025',
    location: 'Berlin / Remote',
    client: 'Kestrel Cloud',
    role: 'Systems & Frontend Engineer',
    timeline: '11 Weeks',
    image: '/src/assets/images/mc_kestrel_hardware_1798356415782.jpg',
    imageAlt: 'Macro photograph of cream-anodized heatsink fins, brass heatpipes, and a braided oxblood maroon cable on beige stone',
    tagline: 'Ephemeral preview environment orchestrator spinning up full-stack PR builds in under 15 seconds.',
    overview:
      'Kestrel lets product teams test pull requests against seeded PostgreSQL branches and isolated container snapshots automatically on every push. I built both the job scheduler daemon and the real-time build log interface.',
    challenge:
      'Shared staging servers constantly blocked QA merges and leaked stale database state between concurrent feature branches.',
    solution:
      'Leveraged copy-on-write database snapshots, warm microVM pools, and streaming server-sent logs so every branch gets a clean URL immediately.',
    deliverables: [
      'Container Pool Scheduler',
      'DB Branching Service',
      'Live Log Stream UI',
      'GitHub Status Checks',
    ],
    stack: ['Go', 'Node.js', 'Docker', 'PostgreSQL', 'React'],
    repoLabel: 'private / platform infra',
    metrics: [
      { label: 'Cold Boot Time', value: '11.4s', context: 'Full app + seeded DB branch' },
      { label: 'Compute Savings', value: '-43%', context: 'Auto-sleep idle previews' },
      { label: 'Daily Builds', value: '6,800+', context: 'Across 140 repositories' },
    ],
    fallbackTone: '#4E1A22',
  },
  {
    id: 'tracekit-sdk',
    index: '05',
    title: 'TraceKit SDK',
    category: 'Open Source',
    year: '2025',
    location: 'Global',
    client: 'Open Source Release',
    role: 'Creator & Maintainer',
    timeline: 'Ongoing',
    image: '/src/assets/images/mc_tracekit_keyboard_1798356420291.jpg',
    imageAlt: 'Cream and sand-beige mechanical keyboard with one burgundy Escape keycap against maroon plaster',
    tagline: 'Zero-dependency TypeScript tracing and performance span inspector under 5.8 KB gzipped.',
    overview:
      'An open-source developer toolkit for measuring route transitions, API waterfalls, and React render bottlenecks directly in local dev builds without signing up for an external SaaS collector.',
    challenge:
      'Teams often avoid instrumenting frontend apps early because commercial SDKs ship 40KB+ bundles and slow local HMR cycles.',
    solution:
      'Wrote a tiny W3C Trace Context compatible core with ring-buffer storage, typed span decorators, and one-line Vite middleware export.',
    deliverables: [
      'Core TypeScript SDK',
      'Vite & Express Plugins',
      'Automated Test Suite',
      'Interactive Docs Site',
    ],
    stack: ['TypeScript', 'Vite', 'Node.js', 'Vitest'],
    repoLabel: 'github.com/sameer/tracekit-sdk',
    metrics: [
      { label: 'Bundle Size', value: '5.4 KB', context: 'Minified + gzipped' },
      { label: 'GitHub Stars', value: '3,900', context: 'Organic developer adoption' },
      { label: 'Monthly Installs', value: '82k', context: 'npm registry downloads' },
    ],
    fallbackTone: '#4A121C',
  },
  {
    id: 'keystone-auth',
    index: '06',
    title: 'Keystone Auth',
    category: 'Backend & APIs',
    year: '2024',
    location: 'Kathmandu / Remote',
    client: 'Keystone Security OSS',
    role: 'Full-Stack Developer',
    timeline: '9 Weeks',
    image: '/src/assets/images/mc_keystone_token_1798356416650.jpg',
    imageAlt: 'Brushed brass and maroon-enameled security key resting on handmade cream paper and beige limestone',
    tagline: 'Self-hosted WebAuthn passkey and RBAC gateway with tamper-evident audit logging.',
    overview:
      'A deploy-anywhere authentication proxy supporting hardware passkeys, short-lived rotating JWTs, organization-scoped role permissions, and a crisp admin console for reviewing active sessions.',
    challenge:
      'Early-stage teams kept re-implementing fragile session cookies, password resets, and tenant permission checks across every new microservice.',
    solution:
      'Centralized token issuance behind strict origin validation, Argon2id fallbacks, rate limiting, and explicit audit trails backed by PostgreSQL.',
    deliverables: [
      'WebAuthn Passkey Engine',
      'RBAC Policy Middleware',
      'Session Admin Console',
      'Security Audit Logs',
    ],
    stack: ['TypeScript', 'Express', 'PostgreSQL', 'React', 'Redis'],
    repoLabel: 'github.com/sameer/keystone-auth',
    metrics: [
      { label: 'Auth Verify p95', value: '12ms', context: 'Edge JWT + Redis revocation' },
      { label: 'Test Coverage', value: '94%', context: 'Unit & integration suites' },
      { label: 'Self-Hosted Deploys', value: '640+', context: 'Docker pulls worldwide' },
    ],
    fallbackTone: '#3B1018',
  },
];

export const HERO_METRICS = [
  { value: '06+ yrs', label: 'Production TypeScript & Go' },
  { value: '38', label: 'Shipped web & API systems' },
  { value: '99.96%', label: 'Uptime across live services' },
  { value: '< 45ms', label: 'Median API response p95' },
];

export const MARQUEE_PHRASES = [
  'TypeScript & React',
  'Go & Node.js APIs',
  'PostgreSQL Architecture',
  'Real-Time WebSockets',
  'CI/CD & Docker',
  'Accessible UI Engineering',
];

export interface CapabilityItem {
  index: string;
  title: string;
  cadence: string;
  summary: string;
  deliverables: string[];
}

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    title: 'Frontend Architecture & UI Systems',
    cadence: 'React · TypeScript',
    summary:
      'Designing fast, accessible component libraries, keyboard-friendly workflows, responsive layouts, and smooth client-side state machines built to scale cleanly.',
    deliverables: [
      'React 19 & TypeScript apps',
      'Accessible design systems',
      'Core Web Vitals tuning',
      'Interactive data views',
    ],
  },
  {
    index: '02',
    title: 'Backend Services & API Design',
    cadence: 'Go · Node.js',
    summary:
      'Shipping typed REST and GraphQL APIs, idempotent payment/webhook workers, real-time WebSocket servers, and authentication flows with strict validation.',
    deliverables: [
      'REST & OpenAPI contracts',
      'Auth, RBAC & passkeys',
      'Idempotent background jobs',
      'Rate limiting & security',
    ],
  },
  {
    index: '03',
    title: 'Databases & Distributed Data',
    cadence: 'PostgreSQL · Redis',
    summary:
      'Modeling clean relational schemas, tuning indexes and query plans, eliminating N+1 bottlenecks, and adding caching layers that stay consistent under load.',
    deliverables: [
      'Schema & migration design',
      'Query plan optimization',
      'Redis caching strategies',
      'Event & queue pipelines',
    ],
  },
  {
    index: '04',
    title: 'Infrastructure, Testing & Reliability',
    cadence: 'Docker · CI/CD',
    summary:
      'Automating unit, integration, and end-to-end verification alongside containerized deploys, structured logging, metrics, and graceful error recovery.',
    deliverables: [
      'Automated test suites',
      'Docker & Linux deploys',
      'CI/CD build pipelines',
      'Tracing & observability',
    ],
  },
];

export const EXPERIENCE_LEDGER = [
  { year: '2024–Now', role: 'Senior Full-Stack Engineer', company: 'Kestrel Cloud', focus: 'Platform & APIs' },
  { year: '2022–2024', role: 'Software Engineer', company: 'Meridian Payments', focus: 'Ledger & Infra' },
  { year: '2020–2022', role: 'Frontend & Node Developer', company: 'Relay Collaboration', focus: 'Realtime Apps' },
  { year: '2025', role: 'Maintainer', company: 'TraceKit SDK (OSS)', focus: '82k npm/mo' },
  { year: '2024', role: 'Creator', company: 'Keystone Auth (OSS)', focus: '640+ deploys' },
];

export const TESTIMONIALS = [
  {
    quote:
      'Our staging database choked every time three engineers opened PRs together. Sameer rewrote our preview runner and cut cold boot times to eleven seconds while halving our monthly cloud bill.',
    author: 'Nadia Benali',
    role: 'VP of Engineering',
    company: 'Kestrel Cloud, Berlin',
  },
  {
    quote:
      'He writes calm, readable code across the whole stack. Sameer shipped our double-entry settlement API ahead of schedule and eliminated the reconciliation bugs that had haunted us for a year.',
    author: 'David Park',
    role: 'CTO',
    company: 'Meridian Payments, London',
  },
];

export const INQUIRY_SCOPES = [
  'Full-Stack Build',
  'Backend & APIs',
  'Frontend System',
  'Infra & Perf',
  'Full-Time Role',
];

export const INQUIRY_BUDGETS = [
  '$10k–$25k',
  '$25k–$50k',
  '$50k–$100k',
  'Full-Time / Retainer',
];

export const API_ENDPOINTS: ApiEndpointSpec[] = [
  {
    id: 'projects',
    method: 'GET',
    path: '/v1/projects?featured=true',
    description: 'Fetch featured full-stack engineering case studies.',
    baseLatencyMs: 31,
    dbMs: 12,
    samplePayload: {
      count: 6,
      items: [
        { id: 'pulsedb', stack: ['Go', 'PostgreSQL', 'React'], p99Delta: '-61%' },
        { id: 'meridian-ledger', stack: ['Go', 'Redis', 'OpenAPI'], uptime: '99.98%' },
        { id: 'relay-canvas', stack: ['TypeScript', 'WebSockets', 'Yjs'], syncMs: 24 },
      ],
    },
  },
  {
    id: 'ledger',
    method: 'POST',
    path: '/v1/ledger/entries',
    description: 'Simulate an idempotent double-entry journal write.',
    requestBody: {
      idempotencyKey: '7f2e4a9b-3c11-4d8e-9b2a',
      currency: 'USD',
      amountCents: 125000,
      debit: 'merchant_clearing',
      credit: 'payout_pending',
    },
    baseLatencyMs: 44,
    dbMs: 19,
    samplePayload: {
      entryId: 'ent_98f21k',
      status: 'settled',
      currency: 'USD',
      amountCents: 125000,
      balanced: true,
    },
  },
  {
    id: 'nodes',
    method: 'GET',
    path: '/v1/clusters/health',
    description: 'Inspect sample regional database replica health & lag.',
    baseLatencyMs: 28,
    dbMs: 10,
    samplePayload: {
      primary: { region: 'ap-south-1', state: 'healthy', connections: 142 },
      replicas: [
        { region: 'ap-southeast-1', lagMs: 6, qps: 48200 },
        { region: 'eu-central-1', lagMs: 14, qps: 31900 },
      ],
    },
  },
  {
    id: 'trace',
    method: 'GET',
    path: '/v1/traces/slow-queries',
    description: 'Return top slow query insight with recommended index.',
    baseLatencyMs: 39,
    dbMs: 18,
    samplePayload: {
      table: 'events_rollup',
      meanExecMs: 184.2,
      seqScansLastHour: 412,
      suggestedIndex: 'CREATE INDEX CONCURRENTLY idx_events_org_ts ON events_rollup (org_id, created_at DESC);',
    },
  },
];
