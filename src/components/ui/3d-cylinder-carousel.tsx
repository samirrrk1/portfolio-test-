"use client";

import { ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

export type CylinderItem = {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  fallbackTone?: string;
};

export type CylinderCarouselProps = {
  items: CylinderItem[];
  /** Card width in pixels. Leave it out and the cards size themselves to the space they're given. */
  width?: number;
  /** Scales the automatic card size (0.6 to 1.4). Ignored when `width` is set. */
  size?: number;
  /** Card shape, width over height. */
  aspect?: number;
  /** Space between cards around the cylinder, in pixels. */
  gap?: number;
  /** Seconds between automatic turns to the next card; 0 turns autoplay off. */
  interval?: number;
  /** How far the cylinder leans towards you, in degrees. */
  tilt?: number;
  /** Optional controlled active index (mapped to the input `items` array). */
  activeIndex?: number;
  /** Show the built-in title, caption, and counter bar beneath the cylinder. */
  showCaption?: boolean;
  /** Called with the index of the card (in `items`) that comes to the front. */
  onChange?: (index: number) => void;
  /** Called when the user clicks the front card (or presses Enter/Space). */
  onSelect?: (index: number) => void;
  className?: string;
};

const TAU = Math.PI * 2;
/** Wraps an angle in degrees into -180..180. */
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/**
 * Cards round a cylinder in CSS 3D, with one card at the front. Drag or swipe to spin it: the cylinder
 * follows your finger, carries your throw and settles with the nearest card square to the front. Click a
 * side card, or use the arrow keys, to bring it round. Clicking the front card triggers `onSelect`.
 * The front card stands a little forward and larger, the rest darken in warm maroon as they turn away.
 * It turns one card at a time on its own (paused while you point at it, focus it, or it's off screen).
 */
export function CylinderCarousel({
  items,
  width,
  size = 1,
  aspect = 0.75,
  gap = 28,
  interval = 4,
  tilt = -6,
  activeIndex,
  showCaption = true,
  onChange,
  onSelect,
  className = '',
}: CylinderCarouselProps) {
  const host = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const goToIndexRef = useRef<((targetRealIndex: number) => void) | null>(null);
  const baseCount = items.length;

  // Repeat full cycles when needed so the cylinder drum stays full and evenly spaced.
  const drumItems = useMemo(() => {
    if (baseCount === 0) return [];
    if (baseCount === 1) return [{ ...items[0], realIndex: 0 }];
    const repeats = baseCount < 10 ? Math.ceil(10 / baseCount) : 1;
    const out: Array<CylinderItem & { realIndex: number }> = [];
    for (let r = 0; r < repeats; r++) {
      for (let i = 0; i < baseCount; i++) {
        out.push({ ...items[i], realIndex: i });
      }
    }
    return out;
  }, [items, baseCount]);

  const n = drumItems.length;
  const step = n > 0 ? 360 / n : 360;
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [internalActive, setInternalActive] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const onChangeRef = useRef(onChange);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const clampedControlled =
    typeof activeIndex === 'number' && baseCount > 0
      ? ((activeIndex % baseCount) + baseCount) % baseCount
      : undefined;
  const currentReal = clampedControlled ?? (baseCount > 0 ? internalActive % baseCount : 0);
  const activeDrumFaceRef = useRef(currentReal);

  // Card size: a share of the width, capped so the lifted, tilted front card floats with balanced padding.
  const share = box.w < 640 ? 0.62 : box.w < 1024 ? 0.42 : 0.3;
  const auto = Math.min(box.w * share * size, box.h * 0.58 * aspect);
  const cardW = Math.round(width ?? Math.max(152, Math.min(280, auto || 220)));
  const cardH = Math.round(cardW / aspect);
  // Guard n >= 3 so tan(pi / n) never hits 0 or infinity.
  const radius =
    n >= 3 ? Math.round((cardW + gap) / 2 / Math.tan(Math.PI / n)) : 0;
  const camera = Math.round(Math.max(radius * 2.35, cardW * 3.2));
  const lift = n >= 3 ? Math.round(cardW * 0.2) : 0;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    setBox({ w: el.clientWidth, h: el.clientHeight });
    const ro = new ResizeObserver(([e]) =>
      setBox({ w: e.contentRect.width, h: e.contentRect.height }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Spin smoothly along the shortest path when controlled `activeIndex` changes externally.
  useEffect(() => {
    if (clampedControlled === undefined) return;
    if (n < 3) {
      setInternalActive(clampedControlled);
      return;
    }
    goToIndexRef.current?.(clampedControlled);
  }, [clampedControlled, n]);

  useEffect(() => {
    const el = host.current;
    const drum = ring.current;
    if (!el || !drum || !box.w || n < 3 || baseCount === 0) {
      goToIndexRef.current = null;
      return;
    }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const faces = [...drum.children] as HTMLElement[];
    const shades = faces.map((f) => f.querySelector<HTMLElement>('[data-shade]'));

    // Seed drum angle to the currently active card when geometry mounts/resizes.
    let angle = -activeDrumFaceRef.current * step;
    let target = angle;
    let velocity = 0;
    let drag: {
      id: number;
      x: number;
      y: number;
      angle: number;
      moved: boolean;
      t: number;
      lastX: number;
    } | null = null;
    let visible = false;
    let hovered = false;
    let focused = false;
    let raf = 0;
    let running = false;
    let last = 0;
    let timer = 0;
    let shownFace = ((Math.round(-angle / step) % n) + n) % n;
    let shownReal = shownFace % baseCount;
    const degPerPx = 180 / (Math.PI * Math.max(radius, 1));

    const draw = () => {
      drum.style.transform = `translateZ(${-radius}px) rotateX(${tilt}deg) rotateY(${angle}deg)`;
      faces.forEach((f, i) => {
        const d = wrap(i * step + angle);
        const facing = Math.cos((d * TAU) / 360);
        // 1 for the card dead centre, falling to 0 one card away.
        const front = Math.max(0, 1 - Math.abs(d) / step);
        const ease = front * front * (3 - 2 * front);
        f.style.transform = `rotateY(${i * step}deg) translateZ(${radius + lift * ease}px) scale(${1 + 0.08 * ease})`;
        f.style.opacity = facing > -0.05 ? '1' : '0';
        const s = shades[i];
        if (s) {
          s.style.opacity = String(Math.min(0.68, (1 - facing) * 0.56 + (1 - ease) * 0.16));
        }
      });

      const faceIdx = ((Math.round(-angle / step) % n) + n) % n;
      activeDrumFaceRef.current = faceIdx;
      const realIdx = faceIdx % baseCount;
      if (faceIdx !== shownFace) {
        shownFace = faceIdx;
      }
      if (realIdx !== shownReal) {
        shownReal = realIdx;
        setInternalActive(realIdx);
        onChangeRef.current?.(realIdx);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!drag) {
        if (still) {
          angle = target;
          velocity = 0;
        } else {
          // Critically damped spring towards the snapped angle: no overshoot, silky settle.
          const k = 110;
          const c = 2 * Math.sqrt(k);
          velocity += (k * (target - angle) - c * velocity) * dt;
          angle += velocity * dt;
        }
      }
      draw();
      const settled =
        !drag && Math.abs(target - angle) < 0.02 && Math.abs(velocity) < 0.05;
      if (settled) {
        angle = target;
        velocity = 0;
        draw();
      }
      if (!visible || settled) {
        running = false;
        schedule();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (running || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const go = (to: number) => {
      target = to;
      window.clearTimeout(timer);
      if (visible) {
        wake();
      } else {
        angle = to;
        velocity = 0;
        draw();
      }
    };

    // Expose shortest-path external spin so Previous/Next controls glide smoothly.
    goToIndexRef.current = (targetRealIndex: number) => {
      const targetFaceSnapped = ((Math.round(-target / step) % n) + n) % n;
      const curReal = targetFaceSnapped % baseCount;
      if (curReal === targetRealIndex) return;
      let deltaIdx = (targetRealIndex - curReal + baseCount) % baseCount;
      if (deltaIdx > baseCount / 2) deltaIdx -= baseCount;
      const nextAngle = Math.round(target / step) * step - deltaIdx * step;
      go(nextAngle);
    };

    const schedule = () => {
      window.clearTimeout(timer);
      if (still || !interval || !visible || hovered || focused || drag) return;
      timer = window.setTimeout(
        () => go(Math.round(target / step) * step - step),
        interval * 1000,
      );
    };

    const faceAt = (x: number, y: number) => {
      const hit = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-face]');
      return hit ? Number(hit.dataset.face) : -1;
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        angle,
        moved: false,
        t: performance.now(),
        lastX: e.clientX,
      };
      velocity = 0;
      window.clearTimeout(timer);
    };

    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        // A mostly vertical swipe on touch is a page scroll, not a spin.
        if (e.pointerType !== 'mouse' && Math.abs(e.clientY - drag.y) > Math.abs(dx)) {
          drag = null;
          return;
        }
        drag.moved = true;
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = '';
      }
      const now = performance.now();
      const dt = Math.max(0.008, (now - drag.t) / 1000);
      velocity = velocity * 0.6 + (((e.clientX - drag.lastX) * degPerPx) / dt) * 0.4;
      drag.lastX = e.clientX;
      drag.t = now;
      angle = drag.angle + dx * degPerPx;
      target = angle;
      wake();
    };

    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasDrag = drag.moved;
      const held = performance.now() - drag.t > 90;
      drag = null;
      delete el.dataset.dragging;
      if (wasDrag) {
        velocity = held ? 0 : Math.max(-720, Math.min(720, velocity));
        const projected = angle + velocity * 0.32;
        go(Math.round(projected / step) * step);
      } else {
        const i = faceAt(e.clientX, e.clientY);
        if (i >= 0) {
          const offset = wrap(i * step + angle);
          // Click on the front card opens its case study; side cards glide to front.
          if (Math.abs(offset) < step * 0.35) {
            onSelectRef.current?.(i % baseCount);
          } else {
            go(angle - offset);
          }
        }
      }
    };

    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        go(Math.round(target / step) * step + (e.key === 'ArrowRight' ? -step : step));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectRef.current?.(shownReal);
      }
    };

    const enter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      hovered = true;
      window.clearTimeout(timer);
    };

    const leave = () => {
      hovered = false;
      schedule();
    };

    const focusIn = () => {
      focused = el.matches(':focus-visible');
      if (focused) window.clearTimeout(timer);
    };

    const focusOut = () => {
      focused = false;
      schedule();
    };

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('keydown', key);
    el.addEventListener('focusin', focusIn);
    el.addEventListener('focusout', focusOut);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        wake();
        schedule();
      } else {
        window.clearTimeout(timer);
      }
    });
    io.observe(el);
    draw();

    return () => {
      goToIndexRef.current = null;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      io.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('keydown', key);
      el.removeEventListener('focusin', focusIn);
      el.removeEventListener('focusout', focusOut);
    };
  }, [box.w, box.h, radius, step, n, baseCount, tilt, lift, interval]);

  if (baseCount === 0) return null;

  // Single-item fallback (avoids degenerate cylinder math when search narrows to 1 result)
  if (baseCount === 1) {
    const solo = items[0];
    const failed = failedSrcs[solo.src];
    return (
      <div className={`relative flex flex-col items-center justify-center ${className}`}>
        <button
          type="button"
          data-testid="cylinder-carousel"
          onClick={() => onSelect?.(0)}
          style={{ width: Math.min(340, Math.max(220, cardW)), aspectRatio: String(aspect) }}
          className="group relative overflow-hidden rounded-[14px] ring-1 ring-inset ring-[#FAF5EC]/25 shadow-[0_30px_60px_-28px_rgba(44,10,17,0.52)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          {failed ? (
            <div
              className="flex h-full w-full items-center justify-center p-6 text-center text-[#FAF5EC]"
              style={{ backgroundColor: solo.fallbackTone ?? '#4A121C' }}
            >
              <span className="font-serif text-2xl font-semibold">
                {solo.title ?? solo.alt}
              </span>
            </div>
          ) : (
            <img
              src={solo.src}
              alt={solo.alt}
              draggable={false}
              referrerPolicy="no-referrer"
              onError={() => setFailedSrcs((prev) => ({ ...prev, [solo.src]: true }))}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          )}
          <span
            aria-hidden="true"
            className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#FAF5EC]/40 bg-[#2C0A11]/55 text-[#FAF5EC] backdrop-blur-md transition-transform group-hover:scale-105"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    );
  }

  const item = items[currentReal];

  return (
    <div
      data-testid="cylinder-carousel"
      className={`relative flex flex-col ${className}`}
    >
      <div
        ref={host}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Project showcase carousel. Drag, click a side card, or use the left and right arrow keys to turn."
        style={{ perspective: camera, perspectiveOrigin: '50% 42%' }}
        className="group/cyl relative grid min-h-0 flex-1 cursor-grab touch-pan-y place-items-center overflow-x-clip pb-6 outline-none select-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-inset data-[dragging]:cursor-grabbing"
      >
        <div
          ref={ring}
          style={{
            width: cardW,
            height: cardH,
            transformStyle: 'preserve-3d',
            visibility: box.w ? undefined : 'hidden',
          }}
          className="relative"
        >
          {drumItems.map((it, i) => {
            const isFront = it.realIndex === currentReal;
            const failed = failedSrcs[it.src];
            return (
              <figure
                key={`${it.src}-${i}`}
                data-face={i}
                data-testid={`cylinder-face-${i}`}
                aria-hidden={!isFront}
                style={{
                  transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                  backgroundColor: it.fallbackTone ?? '#4A121C',
                }}
                className="group/card absolute inset-0 m-0 overflow-hidden rounded-[14px] ring-1 ring-inset ring-[#FAF5EC]/24 shadow-[0_30px_60px_-28px_rgba(44,10,17,0.55)] [backface-visibility:hidden]"
              >
                {failed ? (
                  <div
                    className="pointer-events-none flex h-full w-full items-center justify-center p-5 text-center text-[#FAF5EC]"
                    style={{ backgroundColor: it.fallbackTone ?? '#4A121C' }}
                  >
                    <p className="font-serif text-2xl font-semibold leading-tight">
                      {it.title ?? it.alt}
                    </p>
                  </div>
                ) : (
                  <img
                    src={it.src}
                    alt={it.alt}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedSrcs((prev) => ({ ...prev, [it.src]: true }))
                    }
                    className="pointer-events-none h-full w-full object-cover"
                  />
                )}
                {/* Subtle oxblood-maroon shadow shade as cards rotate away from center */}
                <span
                  data-shade
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#2C0A11] opacity-0"
                />
                {/* Soft bottom vignette + discreet inspect badge on the active front card */}
                {isFront && onSelect && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-end bg-gradient-to-t from-[#2C0A11]/55 via-[#2C0A11]/15 to-transparent p-3 opacity-85 transition-opacity duration-300 group-hover/cyl:opacity-100"
                  >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#FAF5EC]/45 bg-[#2C0A11]/55 text-[#FAF5EC] backdrop-blur-md">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </span>
                )}
              </figure>
            );
          })}
        </div>
      </div>

      {showCaption && (
        <div
          className="flex items-baseline justify-between gap-6 px-4 pt-3 pb-4 md:px-8 md:pb-6"
          aria-live="polite"
          aria-atomic="true"
        >
          <p
            key={`t-${currentReal}`}
            className="min-w-0 truncate font-serif text-2xl leading-tight font-semibold tracking-tight text-[#2C0A11] motion-safe:animate-[cyl-in_0.55s_cubic-bezier(0.22,1,0.36,1)_both] md:text-3xl"
          >
            {item?.title ?? item?.alt}
            {item?.caption && (
              <span className="ml-3 align-middle font-sans text-xs font-normal tracking-normal text-[#7A555A] md:text-sm">
                {item.caption}
              </span>
            )}
          </p>
          <p className="shrink-0 font-mono text-xs tabular-nums text-[#7A555A]">
            {String(currentReal + 1).padStart(2, '0')} /{' '}
            {String(baseCount).padStart(2, '0')}
          </p>
        </div>
      )}
    </div>
  );
}

export default CylinderCarousel;
