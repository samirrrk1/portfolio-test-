export type ProjectCategory =
  | 'All'
  | 'Full-Stack'
  | 'Backend & APIs'
  | 'Distributed Systems'
  | 'Open Source';

export type AccentId = 'oxblood' | 'burgundy' | 'garnet' | 'espresso';

export type SculptMode = 'sculpt' | 'wireframe' | 'explode';

export type FieldMode = 'attract' | 'vortex' | 'wave';

export interface ProjectMetric {
  label: string;
  value: string;
  context: string;
}

export interface PortfolioProject {
  id: string;
  index: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  location: string;
  client: string;
  role: string;
  timeline: string;
  image: string;
  imageAlt: string;
  tagline: string;
  overview: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  stack: string[];
  repoLabel: string;
  metrics: ProjectMetric[];
  featured?: boolean;
  fallbackTone: string;
}

export interface AccentPalette {
  id: AccentId;
  label: string;
  accent: string;
  hover: string;
  ink: string;
  soft: string;
  hexNumber: number;
}

export const ACCENT_PALETTES: Record<AccentId, AccentPalette> = {
  oxblood: {
    id: 'oxblood',
    label: 'Oxblood',
    accent: '#6D1A29',
    hover: '#52111D',
    ink: '#FAF5EC',
    soft: 'rgba(109, 26, 41, 0.1)',
    hexNumber: 0x6d1a29,
  },
  burgundy: {
    id: 'burgundy',
    label: 'Burgundy',
    accent: '#7D2235',
    hover: '#5F1727',
    ink: '#FAF5EC',
    soft: 'rgba(125, 34, 53, 0.11)',
    hexNumber: 0x7d2235,
  },
  garnet: {
    id: 'garnet',
    label: 'Garnet',
    accent: '#8C2A36',
    hover: '#6B1D27',
    ink: '#FAF5EC',
    soft: 'rgba(140, 42, 54, 0.11)',
    hexNumber: 0x8c2a36,
  },
  espresso: {
    id: 'espresso',
    label: 'Espresso',
    accent: '#4F1820',
    hover: '#380E15',
    ink: '#FAF5EC',
    soft: 'rgba(79, 24, 32, 0.12)',
    hexNumber: 0x4f1820,
  },
};

export function getAccentPalette(accentId: AccentId): AccentPalette {
  return ACCENT_PALETTES[accentId] ?? ACCENT_PALETTES.oxblood;
}

export function filterProjects(
  projects: PortfolioProject[],
  category: ProjectCategory,
  searchQuery = '',
): PortfolioProject[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesCategory = category === 'All' || project.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const searchable = [
      project.title,
      project.client,
      project.location,
      project.category,
      project.tagline,
      project.year,
      ...project.deliverables,
      ...project.stack,
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}

export function getAdjacentProject(
  projects: PortfolioProject[],
  currentId: string,
  direction: 'prev' | 'next',
): PortfolioProject | null {
  if (projects.length === 0) return null;
  const idx = projects.findIndex((p) => p.id === currentId);
  if (idx === -1) return projects[0];
  const offset = direction === 'next' ? 1 : -1;
  const nextIndex = (idx + offset + projects.length) % projects.length;
  return projects[nextIndex];
}

export function formatProjectCount(count: number): string {
  const padded = String(count).padStart(2, '0');
  return `${padded} ${count === 1 ? 'Project' : 'Projects'}`;
}

export interface InquiryFormInput {
  name: string;
  email: string;
  scope: string;
  budget: string;
  message: string;
}

export interface InquiryFieldErrors {
  name?: string;
  email?: string;
  scope?: string;
  message?: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: InquiryFieldErrors;
}

export interface SavedInquiry extends InquiryFormInput {
  id: string;
  submittedAt: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateInquiryForm(input: InquiryFormInput): InquiryValidationResult {
  const errors: InquiryFieldErrors = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Enter your name (at least 2 characters).';
  }

  if (!input.email.trim() || !EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!input.scope.trim()) {
    errors.scope = 'Select an engagement area.';
  }

  if (!input.message.trim() || input.message.trim().length < 18) {
    errors.message = 'Share a short project or role note (at least 18 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface VectorCellOutput {
  angle: number;
  lengthRatio: number;
  energy: number;
}

export function computeVectorFieldCell(
  x: number,
  y: number,
  pointerX: number,
  pointerY: number,
  pointerActive: boolean,
  mode: FieldMode,
  time: number,
  impulse: number,
  radius = 240,
): VectorCellOutput {
  const dx = pointerX - x;
  const dy = pointerY - y;
  const dist = Math.hypot(dx, dy);
  const proximity = pointerActive ? Math.max(0, 1 - dist / radius) : 0;
  const easedProx = proximity * proximity * (3 - 2 * proximity);

  const waveAngle =
    Math.sin(x * 0.008 + time * 1.1) * 0.85 +
    Math.cos(y * 0.01 - time * 0.75) * 0.65;

  let angle = waveAngle;
  let energy = 0.08 + 0.12 * Math.abs(Math.sin(x * 0.007 + y * 0.006 + time * 0.9));

  if (mode === 'attract' && pointerActive) {
    const targetAngle = Math.atan2(dy, dx);
    angle = lerpAngle(waveAngle, targetAngle, easedProx * 0.95);
    energy = Math.min(1, energy + easedProx * 0.92);
  } else if (mode === 'vortex' && pointerActive) {
    const swirlAngle = Math.atan2(dy, dx) + Math.PI / 2 + easedProx * 0.45;
    angle = lerpAngle(waveAngle, swirlAngle, easedProx * 0.96);
    energy = Math.min(1, energy + easedProx * 0.95);
  } else if (mode === 'wave') {
    const ripple = Math.sin(dist * 0.032 - time * 4.2) * (pointerActive ? 1 : 0.45);
    angle = waveAngle + ripple * (pointerActive ? 0.55 + easedProx * 1.15 : 0.5);
    energy = Math.min(1, 0.16 + Math.abs(ripple) * (0.28 + easedProx * 0.62));
  }

  if (impulse > 0.01) {
    const radial = Math.atan2(y - pointerY, x - pointerX);
    const shockwave = Math.max(0, 1 - Math.abs(dist - (1 - impulse) * 520) / 140);
    angle = lerpAngle(angle, radial, shockwave * impulse * 0.85);
    energy = Math.min(1, energy + shockwave * impulse * 0.85);
  }

  const lengthRatio = Math.max(0.32, Math.min(1, 0.36 + energy * 0.64));
  return { angle, lengthRatio, energy };
}

function lerpAngle(from: number, to: number, t: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return from + diff * t;
}

/* Interactive API Request Simulator pure logic */
export type HttpMethod = 'GET' | 'POST';
export type ApiScenario = 'normal' | 'cached' | 'validation' | 'ratelimit';

export interface ApiEndpointSpec {
  id: string;
  method: HttpMethod;
  path: string;
  description: string;
  requestBody?: Record<string, unknown>;
  samplePayload: Record<string, unknown>;
  baseLatencyMs: number;
  dbMs: number;
}

export interface ApiTimingBreakdown {
  edgeMs: number;
  authMs: number;
  appMs: number;
  dbMs: number;
  totalMs: number;
}

export interface SimulatedApiResponse {
  status: number;
  statusText: string;
  cacheState: 'MISS' | 'HIT' | 'BYPASS';
  timing: ApiTimingBreakdown;
  body: Record<string, unknown>;
}

export function simulateApiRequest(
  endpoint: ApiEndpointSpec,
  scenario: ApiScenario,
  runNumber: number,
): SimulatedApiResponse {
  const jitter = (runNumber * 7) % 9;

  if (scenario === 'ratelimit') {
    const timing: ApiTimingBreakdown = {
      edgeMs: 4,
      authMs: 3,
      appMs: 2,
      dbMs: 0,
      totalMs: 9,
    };
    return {
      status: 429,
      statusText: 'Too Many Requests',
      cacheState: 'BYPASS',
      timing,
      body: {
        error: 'rate_limit_exceeded',
        message: 'Sliding window quota reached (120 req/min). Retry shortly.',
        retryAfterSeconds: 14,
        limit: 120,
        remaining: 0,
      },
    };
  }

  if (scenario === 'validation') {
    const timing: ApiTimingBreakdown = {
      edgeMs: 5,
      authMs: 4,
      appMs: 6,
      dbMs: 0,
      totalMs: 15,
    };
    return {
      status: 422,
      statusText: 'Unprocessable Entity',
      cacheState: 'BYPASS',
      timing,
      body: {
        error: 'validation_failed',
        endpoint: endpoint.path,
        issues: [
          {
            field: endpoint.method === 'POST' ? 'idempotencyKey' : 'limit',
            code: endpoint.method === 'POST' ? 'required' : 'out_of_range',
            message:
              endpoint.method === 'POST'
                ? 'Provide a UUID v4 idempotencyKey header for safe retries.'
                : 'Query parameter limit must be between 1 and 100.',
          },
        ],
      },
    };
  }

  if (scenario === 'cached' && endpoint.method === 'GET') {
    const timing: ApiTimingBreakdown = {
      edgeMs: 3,
      authMs: 2,
      appMs: 2,
      dbMs: 0,
      totalMs: 7,
    };
    return {
      status: 200,
      statusText: 'OK',
      cacheState: 'HIT',
      timing,
      body: {
        ...endpoint.samplePayload,
        meta: {
          servedFrom: 'redis-edge-sin1',
          cacheAgeSeconds: 18 + (runNumber % 40),
        },
      },
    };
  }

  const edgeMs = 5;
  const authMs = 4;
  const appMs = Math.max(6, endpoint.baseLatencyMs - endpoint.dbMs - 9 + jitter);
  const dbMs = Math.max(4, endpoint.dbMs + ((runNumber * 3) % 5));
  const totalMs = edgeMs + authMs + appMs + dbMs;

  return {
    status: endpoint.method === 'POST' ? 201 : 200,
    statusText: endpoint.method === 'POST' ? 'Created' : 'OK',
    cacheState: endpoint.method === 'GET' ? 'MISS' : 'BYPASS',
    timing: { edgeMs, authMs, appMs, dbMs, totalMs },
    body: {
      ...endpoint.samplePayload,
      meta: {
        servedFrom: 'origin-ap-south',
        requestId: `req_${(10400 + runNumber * 37).toString(36)}`,
      },
    },
  };
}

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  keywords?: string;
}

export function filterCommands(commands: CommandItem[], query: string): CommandItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return commands;
  return commands.filter((cmd) =>
    [cmd.label, cmd.group, cmd.keywords ?? '']
      .join(' ')
      .toLowerCase()
      .includes(normalized),
  );
}

/* Scroll-driven hero blossom video & petal dispersion pure logic */
export function computeHeroScrollProgress(
  sectionTop: number,
  sectionHeight: number,
  viewportHeight: number,
  headerHeight = 64,
): number {
  const stickyHeight = Math.max(1, viewportHeight - headerHeight);
  const scrollableSpan = Math.max(1, sectionHeight - stickyHeight);
  const traveled = headerHeight - sectionTop;
  return Math.max(0, Math.min(1, traveled / scrollableSpan));
}

export function computeVideoSeekTime(
  progress: number,
  duration: number,
  leadOffset = 0.04,
): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const clamped = Math.max(0, Math.min(1, progress));
  const safeEnd = Math.max(leadOffset, duration - 0.04);
  return leadOffset + clamped * (safeEnd - leadOffset);
}

export function computePetalGustTransform(
  progress: number,
  seed: number,
  viewportWidth: number,
  viewportHeight: number,
): { x: number; y: number; rotation: number; opacity: number; scale: number } {
  const clamped = Math.max(0, Math.min(1, progress));
  const releaseDelay = (seed * 0.43) % 0.34;
  const localT = Math.max(0, Math.min(1, (clamped - releaseDelay) / (1 - releaseDelay)));
  const eased = 1 - Math.pow(1 - localT, 2.1);

  const originX = 0.08 + ((seed * 1.37) % 0.36);
  const originY = 0.14 + ((seed * 2.19) % 0.56);
  const sweepX = (0.68 + ((seed * 0.89) % 0.58)) * eased * viewportWidth;
  const liftY =
    (Math.sin(localT * Math.PI * 2 + seed * 6.28) * 58 -
      (0.18 + ((seed * 0.61) % 0.44)) * eased * viewportHeight) *
    localT;

  const x = originX * viewportWidth + sweepX;
  const y = originY * viewportHeight + liftY;
  const rotation = seed * 360 + localT * (220 + ((seed * 310) % 280));
  const scale = 0.55 + ((seed * 0.77) % 0.65) + localT * 0.25;

  let opacity = 0;
  if (localT > 0.01 && localT < 0.99) {
    const fadeIn = Math.min(1, localT / 0.14);
    const fadeOut = Math.min(1, (1 - localT) / 0.28);
    opacity = Math.min(fadeIn, fadeOut) * (0.58 + ((seed * 0.33) % 0.32));
  }

  return { x, y, rotation, opacity, scale };
}

