import { Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { API_ENDPOINTS } from '../data/portfolioData';
import {
  ACCENT_PALETTES,
  computeVectorFieldCell,
  simulateApiRequest,
  type AccentId,
  type ApiScenario,
  type FieldMode,
  type SimulatedApiResponse,
} from '../utils/portfolioLogic';

interface MotionLabProps {
  accentId: AccentId;
  onAccentChange: (id: AccentId) => void;
  accentColor: string;
}

type PlaygroundTab = 'api' | 'physics';

const FIELD_MODES: { id: FieldMode; label: string }[] = [
  { id: 'attract', label: 'Attract' },
  { id: 'vortex', label: 'Vortex' },
  { id: 'wave', label: 'Wave' },
];

const SCENARIOS: { id: ApiScenario; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'cached', label: 'Cache Hit' },
  { id: 'validation', label: 'Validation Error' },
  { id: 'ratelimit', label: 'Rate Limit' },
];

const ACCENT_ORDER: AccentId[] = ['oxblood', 'burgundy', 'garnet', 'espresso'];

interface HistoryEntry {
  id: string;
  method: string;
  path: string;
  status: number;
  totalMs: number;
  cacheState: string;
}

export function MotionLab({
  accentId,
  onAccentChange,
  accentColor,
}: MotionLabProps) {
  const sectionRef = useScrollReveal<HTMLElement>();
  const [activeTab, setActiveTab] = useState<PlaygroundTab>('api');

  const [selectedEndpointId, setSelectedEndpointId] = useState(API_ENDPOINTS[0].id);
  const [scenario, setScenario] = useState<ApiScenario>('normal');
  const [runCount, setRunCount] = useState(1);
  const activeEndpoint =
    API_ENDPOINTS.find((ep) => ep.id === selectedEndpointId) ?? API_ENDPOINTS[0];

  const [response, setResponse] = useState<SimulatedApiResponse>(() =>
    simulateApiRequest(API_ENDPOINTS[0], 'normal', 1),
  );
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const initial = simulateApiRequest(API_ENDPOINTS[0], 'normal', 1);
    return [
      {
        id: 'init-1',
        method: API_ENDPOINTS[0].method,
        path: API_ENDPOINTS[0].path,
        status: initial.status,
        totalMs: initial.timing.totalMs,
        cacheState: initial.cacheState,
      },
    ];
  });

  const handleRunRequest = (
    overrideEndpointId?: string,
    overrideScenario?: ApiScenario,
  ) => {
    const epId = overrideEndpointId ?? selectedEndpointId;
    const sc = overrideScenario ?? scenario;
    const endpoint = API_ENDPOINTS.find((ep) => ep.id === epId) ?? API_ENDPOINTS[0];
    const nextRun = runCount + 1;
    setRunCount(nextRun);

    const res = simulateApiRequest(endpoint, sc, nextRun);
    setResponse(res);
    setHistory((prev) =>
      [
        {
          id: `req-${nextRun}`,
          method: endpoint.method,
          path: endpoint.path,
          status: res.status,
          totalMs: res.timing.totalMs,
          cacheState: res.cacheState,
        },
        ...prev,
      ].slice(0, 5),
    );
  };

  /* Interactive Vector Physics Canvas */
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<FieldMode>('attract');
  const [pulseCount, setPulseCount] = useState(0);

  const modeRef = useRef<FieldMode>(mode);
  const accentRef = useRef<string>(accentColor);
  const impulseRef = useRef<number>(0);
  const pointerRef = useRef({ x: 400, y: 180, active: false });

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  const triggerPulse = () => {
    const container = containerRef.current;
    if (container && !pointerRef.current.active) {
      pointerRef.current.x = container.clientWidth * 0.5;
      pointerRef.current.y = container.clientHeight * 0.5;
    }
    impulseRef.current = 1;
    setPulseCount((c) => c + 1);
  };

  useEffect(() => {
    if (activeTab !== 'physics') return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = container.clientWidth;
    let height = container.clientHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(container.clientWidth, 260);
      height = Math.max(container.clientHeight, 260);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active = true;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active = true;
      impulseRef.current = 1;
      setPulseCount((c) => c + 1);
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);

    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const draw = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!reducedMotion) {
        elapsed += dt;
      }
      if (impulseRef.current > 0) {
        impulseRef.current = Math.max(0, impulseRef.current - dt * 1.1);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#320B12';
      ctx.fillRect(0, 0, width, height);

      const spacing = width < 640 ? 34 : 38;
      const cols = Math.floor(width / spacing);
      const rows = Math.floor(height / spacing);
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;
      const baseLen = spacing * 0.72;

      const ptr = pointerRef.current;
      const currentMode = modeRef.current;
      const impulse = impulseRef.current;

      const ambientX = width * (0.5 + Math.sin(elapsed * 0.42) * 0.3);
      const ambientY = height * (0.5 + Math.cos(elapsed * 0.62) * 0.24);
      const focusX = ptr.active ? ptr.x : ambientX;
      const focusY = ptr.active ? ptr.y : ambientY;

      ctx.lineCap = 'round';

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * spacing;
          const y = offsetY + r * spacing;

          const cell = computeVectorFieldCell(
            x,
            y,
            focusX,
            focusY,
            true,
            currentMode,
            elapsed,
            impulse,
            ptr.active ? 260 : 210,
          );

          const len = baseLen * Math.max(0.46, cell.lengthRatio);
          const cos = Math.cos(cell.angle);
          const sin = Math.sin(cell.angle);
          ctx.beginPath();
          ctx.moveTo(x - cos * (len * 0.5), y - sin * (len * 0.5));
          ctx.lineTo(x + cos * (len * 0.5), y + sin * (len * 0.5));

          if (cell.energy > 0.34) {
            ctx.strokeStyle = '#FAF5EC';
            ctx.globalAlpha = Math.min(1, 0.55 + cell.energy * 0.45);
            ctx.lineWidth = 2.1 + cell.energy * 1.4;
          } else {
            ctx.strokeStyle = '#E5D4BE';
            ctx.globalAlpha = 0.26 + cell.energy * 0.38;
            ctx.lineWidth = 1.6;
          }
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;

      if (impulse > 0.02) {
        ctx.beginPath();
        ctx.arc(ptr.x, ptr.y, (1 - impulse) * 520, 0, Math.PI * 2);
        ctx.strokeStyle = '#FAF5EC';
        ctx.globalAlpha = impulse * 0.45;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [activeTab]);

  const totalBar = Math.max(1, response.timing.totalMs);

  return (
    <section
      ref={sectionRef}
      id="lab"
      aria-labelledby="lab-heading"
      className="bg-[#4A121C] text-[#FAF5EC] border-t border-b border-[#320B12]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-20 md:max-lg:py-14 lg:py-24">
        <div
          data-reveal
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="text-xs tracking-wide text-[#E5D4BE]">02. Interactive Playground</p>
            <h2
              id="lab-heading"
              className="mt-2 font-serif text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[#FAF5EC] text-balance leading-[1.04]"
            >
              Inspect the{' '}
              <span className="italic font-normal text-[#E5D4BE]">
                engineering
              </span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#E5D4BE]/90 max-w-[60ch]">
              Test simulated backend routes with caching, validation, and rate-limit
              scenarios—or switch to the canvas physics study and maroon shade switcher.
            </p>
          </div>

          {/* Maroon Shade Switcher (strictly maroon/cream/beige family) */}
          <div className="flex flex-col gap-2 shrink-0 md:max-lg:self-start md:max-lg:w-fit">
            <span className="text-xs text-[#E5D4BE]">Maroon tone</span>
            <div
              role="group"
              aria-label="Maroon accent tone"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-on-maroon)] bg-[#320B12] p-1 md:max-lg:w-fit"
            >
              {ACCENT_ORDER.map((id) => {
                const palette = ACCENT_PALETTES[id];
                const active = accentId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onAccentChange(id)}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#FAF5EC] text-[#320B12]'
                        : 'text-[#E5D4BE] hover:text-[#FAF5EC]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full border border-[#FAF5EC]/40 shrink-0"
                      style={{ backgroundColor: palette.accent }}
                    />
                    {palette.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div data-reveal data-reveal-delay="1">
        {/* Playground Mode Switch */}
        <div className="mt-8 flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Interactive playground mode"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-on-maroon)] bg-[#320B12] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'api'}
              onClick={() => setActiveTab('api')}
              className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'api'
                  ? 'bg-[#FAF5EC] text-[#320B12]'
                  : 'text-[#E5D4BE] hover:text-[#FAF5EC]'
              }`}
            >
              API Simulator
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'physics'}
              onClick={() => setActiveTab('physics')}
              className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'physics'
                  ? 'bg-[#FAF5EC] text-[#320B12]'
                  : 'text-[#E5D4BE] hover:text-[#FAF5EC]'
              }`}
            >
              Vector Physics Canvas
            </button>
          </div>
        </div>

        {/* Active Playground Stage */}
        {activeTab === 'api' ? (
          <div
            data-testid="api-simulator"
            className="mt-5 grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[var(--line-on-maroon)] overflow-hidden bg-[#320B12]"
          >
            {/* Left Endpoint Selector */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[var(--line-on-maroon)] p-5 sm:p-6 flex flex-col justify-between gap-6 bg-[#3A0D15]">
              <div className="space-y-5">
                <div>
                  <p className="text-xs text-[#E5D4BE]">Endpoints (local simulation)</p>
                  <div className="mt-3 space-y-2 md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:gap-2.5 md:max-lg:space-y-0">
                    {API_ENDPOINTS.map((ep) => {
                      const active = ep.id === selectedEndpointId;
                      return (
                        <button
                          key={ep.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setSelectedEndpointId(ep.id);
                            handleRunRequest(ep.id, scenario);
                          }}
                          className={`flex w-full flex-col items-start rounded-lg border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#FAF5EC] bg-[#4A121C]'
                              : 'border-[var(--line-on-maroon)] bg-[#2A080E] hover:border-[var(--line-on-maroon-strong)]'
                          }`}
                        >
                          <div className="flex w-full items-center gap-2.5 font-mono text-xs">
                            <span className="font-medium text-[#FAF5EC]">
                              {ep.method}
                            </span>
                            <span className="text-[#E5D4BE] truncate">{ep.path}</span>
                          </div>
                          <p className="mt-1 text-xs text-[#E5D4BE]/80">{ep.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-[#E5D4BE]">Response scenario</p>
                  <div
                    role="group"
                    aria-label="Response scenario"
                    className="mt-2.5 flex flex-wrap gap-1.5"
                  >
                    {SCENARIOS.map((item) => {
                      const active = scenario === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setScenario(item.id);
                            handleRunRequest(selectedEndpointId, item.id);
                          }}
                          className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'border-[#FAF5EC] bg-[#FAF5EC] text-[#320B12]'
                              : 'border-[var(--line-on-maroon)] bg-[#2A080E] text-[#E5D4BE] hover:text-[#FAF5EC]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRunRequest()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#FAF5EC] px-5 py-3 text-sm font-semibold text-[#320B12] hover:bg-[#E5D4BE] transition-colors cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Run Request
              </button>
            </div>

            {/* Right Response Inspector */}
            <div className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-6 gap-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-on-maroon)] pb-4">
                  <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                    <span
                      data-testid="api-status"
                      className={`font-medium ${
                        response.status >= 400 ? 'text-[#F1E7D8]' : 'text-[#FAF5EC]'
                      }`}
                    >
                      {response.status} {response.statusText}
                    </span>
                    <span aria-hidden="true" className="text-[#E5D4BE]/50">
                      ·
                    </span>
                    <span className="text-[#E5D4BE]">
                      {response.timing.totalMs}ms
                    </span>
                    <span aria-hidden="true" className="text-[#E5D4BE]/50">
                      ·
                    </span>
                    <span className="text-[#E5D4BE]/85">
                      Cache {response.cacheState}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[#E5D4BE]/85 truncate">
                    {activeEndpoint.method} {activeEndpoint.path}
                  </span>
                </div>

                {/* Cream & Beige Latency Bar */}
                <div className="mt-4">
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#4A121C]">
                    <div
                      style={{ width: `${(response.timing.edgeMs / totalBar) * 100}%` }}
                      className="bg-[#C8AE92]"
                      title={`Edge ${response.timing.edgeMs}ms`}
                    />
                    <div
                      style={{ width: `${(response.timing.authMs / totalBar) * 100}%` }}
                      className="bg-[#E5D4BE]"
                      title={`Auth ${response.timing.authMs}ms`}
                    />
                    <div
                      style={{ width: `${(response.timing.appMs / totalBar) * 100}%` }}
                      className="bg-[#FAF5EC]"
                      title={`App ${response.timing.appMs}ms`}
                    />
                    {response.timing.dbMs > 0 && (
                      <div
                        style={{ width: `${(response.timing.dbMs / totalBar) * 100}%` }}
                        className="bg-[#9E7C6B]"
                        title={`DB ${response.timing.dbMs}ms`}
                      />
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-4 font-mono text-xs tabular-nums text-[#E5D4BE]/85">
                    <span>Edge {response.timing.edgeMs}ms</span>
                    <span>Auth {response.timing.authMs}ms</span>
                    <span className="text-[#FAF5EC]">Handler {response.timing.appMs}ms</span>
                    <span>Database {response.timing.dbMs}ms</span>
                  </div>
                </div>

                {/* Formatted JSON Output */}
                <pre
                  data-testid="api-json-output"
                  className="mt-5 max-h-[260px] overflow-auto rounded-xl border border-[var(--line-on-maroon)] bg-[#26070D] p-4 font-mono text-xs leading-relaxed text-[#FAF5EC]"
                >
                  <code>{JSON.stringify(response.body, null, 2)}</code>
                </pre>
              </div>

              {/* Recent Runs Log */}
              <div className="border-t border-[var(--line-on-maroon)] pt-4">
                <p className="text-xs text-[#E5D4BE]">Recent simulated runs</p>
                <div className="mt-2.5 divide-y divide-[var(--line-on-maroon)]">
                  {history.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 py-2 font-mono text-xs tabular-nums"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-[#E5D4BE]/80 w-10 shrink-0">{entry.method}</span>
                        <span className="text-[#FAF5EC] truncate">{entry.path}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[#FAF5EC]">{entry.status}</span>
                        <span className="text-[#E5D4BE] w-12 text-right">
                          {entry.totalMs}ms
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Vector Physics Canvas Stage */
          <div className="mt-5 rounded-2xl border border-[var(--line-on-maroon)] overflow-hidden bg-[#320B12]">
            <div ref={containerRef} className="relative h-[340px] sm:h-[390px] w-full">
              <canvas
                ref={canvasRef}
                data-testid="motion-lab-canvas"
                data-field-mode={mode}
                data-pulse-count={pulseCount}
                aria-label="Interactive magnetic vector field canvas in cream, beige, and maroon."
                className="block h-full w-full cursor-crosshair touch-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line-on-maroon)] bg-[#3A0D15] px-5 py-3.5">
              <div
                role="group"
                aria-label="Vector field behavior"
                className="inline-flex items-center gap-1 rounded-md bg-[#26070D] p-1"
              >
                {FIELD_MODES.map((item) => {
                  const active = mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setMode(item.id)}
                      className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#FAF5EC] text-[#320B12]'
                          : 'text-[#E5D4BE] hover:text-[#FAF5EC]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-4">
                <span className="hidden sm:inline font-mono text-xs text-[#E5D4BE] tabular-nums">
                  Pulses · {String(pulseCount).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={triggerPulse}
                  className="rounded-md border border-[var(--line-on-maroon-strong)] px-4 py-1.5 text-xs font-medium text-[#FAF5EC] hover:bg-[#FAF5EC] hover:text-[#320B12] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Send Wave
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
