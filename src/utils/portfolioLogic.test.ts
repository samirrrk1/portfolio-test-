import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHeroScrollProgress,
  computePetalGustTransform,
  computeVideoSeekTime,
  computeVectorFieldCell,
  filterCommands,
  filterProjects,
  formatProjectCount,
  getAccentPalette,
  getAdjacentProject,
  simulateApiRequest,
  validateInquiryForm,
  type ApiEndpointSpec,
  type PortfolioProject,
} from './portfolioLogic';

const sampleProjects: PortfolioProject[] = [
  {
    id: 'pulsedb',
    index: '01',
    title: 'PulseDB',
    category: 'Distributed Systems',
    year: '2026',
    location: 'Singapore / Remote',
    client: 'Pulse Labs',
    role: 'Lead Engineer',
    timeline: '14 Weeks',
    image: '/a.jpg',
    imageAlt: 'PulseDB',
    tagline: 'Postgres query profiler',
    overview: '',
    challenge: '',
    solution: '',
    deliverables: ['Query Engine'],
    stack: ['Go', 'PostgreSQL'],
    repoLabel: 'github.com/sameer/pulsedb',
    metrics: [],
    fallbackTone: '#111113',
  },
  {
    id: 'ledger',
    index: '02',
    title: 'Meridian Ledger',
    category: 'Backend & APIs',
    year: '2026',
    location: 'London / Remote',
    client: 'Meridian Pay',
    role: 'Backend Engineer',
    timeline: '10 Weeks',
    image: '/b.jpg',
    imageAlt: 'Ledger',
    tagline: 'Settlement engine',
    overview: '',
    challenge: '',
    solution: '',
    deliverables: ['REST API'],
    stack: ['Go', 'Redis'],
    repoLabel: 'private / production',
    metrics: [],
    fallbackTone: '#111113',
  },
  {
    id: 'tracekit',
    index: '03',
    title: 'TraceKit SDK',
    category: 'Open Source',
    year: '2025',
    location: 'Global',
    client: 'Open Source',
    role: 'Author',
    timeline: 'Ongoing',
    image: '/c.jpg',
    imageAlt: 'TraceKit',
    tagline: 'TypeScript tracing SDK',
    overview: '',
    challenge: '',
    solution: '',
    deliverables: ['npm package'],
    stack: ['TypeScript'],
    repoLabel: 'github.com/sameer/tracekit',
    metrics: [],
    fallbackTone: '#111113',
  },
];

const sampleEndpoint: ApiEndpointSpec = {
  id: 'projects',
  method: 'GET',
  path: '/v1/projects',
  description: 'List published systems',
  baseLatencyMs: 32,
  dbMs: 14,
  samplePayload: { count: 6, items: ['pulsedb'] },
};

const samplePostEndpoint: ApiEndpointSpec = {
  id: 'transfer',
  method: 'POST',
  path: '/v1/ledger/entries',
  description: 'Create ledger entry',
  baseLatencyMs: 42,
  dbMs: 19,
  samplePayload: { id: 'ent_123', status: 'settled' },
};

test('filterProjects filters by developer category and search query', () => {
  assert.equal(filterProjects(sampleProjects, 'All').length, 3);
  assert.deepEqual(
    filterProjects(sampleProjects, 'Distributed Systems').map((p) => p.id),
    ['pulsedb'],
  );
  assert.deepEqual(
    filterProjects(sampleProjects, 'All', 'redis').map((p) => p.id),
    ['ledger'],
  );
  assert.deepEqual(
    filterProjects(sampleProjects, 'Open Source', 'postgresql').map((p) => p.id),
    [],
  );
});

test('getAdjacentProject wraps around seamlessly in both directions', () => {
  assert.equal(getAdjacentProject(sampleProjects, 'pulsedb', 'next')?.id, 'ledger');
  assert.equal(getAdjacentProject(sampleProjects, 'tracekit', 'next')?.id, 'pulsedb');
  assert.equal(getAdjacentProject(sampleProjects, 'pulsedb', 'prev')?.id, 'tracekit');
  assert.equal(getAdjacentProject([], 'pulsedb', 'next'), null);
});

test('formatProjectCount pads digits and uses Project label', () => {
  assert.equal(formatProjectCount(1), '01 Project');
  assert.equal(formatProjectCount(6), '06 Projects');
  assert.equal(formatProjectCount(0), '00 Projects');
});

test('validateInquiryForm rejects invalid fields and accepts valid engineering brief', () => {
  const empty = validateInquiryForm({
    name: '',
    email: 'nope',
    scope: '',
    budget: '$30k–$60k',
    message: 'Too short',
  });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.scope);
  assert.ok(empty.errors.message);

  const valid = validateInquiryForm({
    name: 'Alex Rivera',
    email: 'alex@acme.dev',
    scope: 'Full-Stack Build',
    budget: '$30k–$60k',
    message: 'We need a senior engineer to build our Postgres-backed SaaS workspace.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('simulateApiRequest handles normal, cached, validation, and rate limit scenarios', () => {
  const normalGet = simulateApiRequest(sampleEndpoint, 'normal', 1);
  assert.equal(normalGet.status, 200);
  assert.equal(normalGet.cacheState, 'MISS');
  assert.equal(
    normalGet.timing.totalMs,
    normalGet.timing.edgeMs +
      normalGet.timing.authMs +
      normalGet.timing.appMs +
      normalGet.timing.dbMs,
  );

  const cachedGet = simulateApiRequest(sampleEndpoint, 'cached', 2);
  assert.equal(cachedGet.status, 200);
  assert.equal(cachedGet.cacheState, 'HIT');
  assert.equal(cachedGet.timing.dbMs, 0);
  assert.ok(cachedGet.timing.totalMs < normalGet.timing.totalMs);

  const created = simulateApiRequest(samplePostEndpoint, 'normal', 3);
  assert.equal(created.status, 201);
  assert.equal(created.cacheState, 'BYPASS');

  const invalid = simulateApiRequest(samplePostEndpoint, 'validation', 4);
  assert.equal(invalid.status, 422);
  assert.equal(invalid.body.error, 'validation_failed');

  const limited = simulateApiRequest(sampleEndpoint, 'ratelimit', 5);
  assert.equal(limited.status, 429);
  assert.equal(limited.body.error, 'rate_limit_exceeded');
});

test('filterCommands narrows command menu actions cleanly', () => {
  const items = [
    { id: '1', label: 'PulseDB', group: 'Projects', keywords: 'postgres go' },
    { id: '2', label: 'Cobalt Theme', group: 'Theme', keywords: 'blue accent' },
  ];
  assert.equal(filterCommands(items, '').length, 2);
  assert.deepEqual(
    filterCommands(items, 'postgres').map((i) => i.id),
    ['1'],
  );
  assert.equal(filterCommands(items, 'nomatch').length, 0);
});

test('computeVectorFieldCell responds to pointer proximity and impulse', () => {
  const far = computeVectorFieldCell(0, 0, 900, 900, true, 'attract', 0, 0);
  const near = computeVectorFieldCell(100, 100, 110, 100, true, 'attract', 0, 0);
  assert.ok(near.energy > far.energy);
  assert.ok(near.lengthRatio >= 0.32 && near.lengthRatio <= 1);
});

test('getAccentPalette returns expected palette configuration', () => {
  assert.equal(getAccentPalette('oxblood').accent, '#6D1A29');
  assert.equal(getAccentPalette('burgundy').hexNumber, 0x7d2235);
});

test('computeHeroScrollProgress clamps hero sticky scroll cleanly', () => {
  assert.equal(computeHeroScrollProgress(64, 1500, 900, 64), 0);
  assert.equal(computeHeroScrollProgress(200, 1500, 900, 64), 0);
  const mid = computeHeroScrollProgress(64 - 332, 1500, 900, 64);
  assert.ok(mid > 0.49 && mid < 0.51);
  assert.equal(computeHeroScrollProgress(-900, 1500, 900, 64), 1);
});

test('computeVideoSeekTime maps progress inside video bounds safely', () => {
  assert.equal(computeVideoSeekTime(0, 4.032), 0.04);
  assert.ok(computeVideoSeekTime(1, 4.032) <= 4.0);
  assert.equal(computeVideoSeekTime(0.5, 0), 0);
  const mid = computeVideoSeekTime(0.5, 4.0);
  assert.ok(mid > 1.9 && mid < 2.1);
});

test('computePetalGustTransform sweeps petals left-to-right and fades cleanly', () => {
  const start = computePetalGustTransform(0, 0.2, 1440, 900);
  const mid = computePetalGustTransform(0.55, 0.2, 1440, 900);
  const end = computePetalGustTransform(1, 0.2, 1440, 900);
  assert.equal(start.opacity, 0);
  assert.ok(mid.opacity > 0.2);
  assert.ok(mid.x > start.x);
  assert.equal(end.opacity, 0);
});

