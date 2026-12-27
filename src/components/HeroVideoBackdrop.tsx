import { useEffect, useRef, type RefObject } from 'react';
import {
  computeHeroScrollProgress,
  computePetalGustTransform,
} from '../utils/portfolioLogic';

interface HeroVideoBackdropProps {
  runwayRef: RefObject<HTMLElement | null>;
  scrollCueRef: RefObject<HTMLDivElement | null>;
  heroContentRef?: RefObject<HTMLDivElement | null>;
}

interface PetalSpec {
  seed: number;
  width: number;
  height: number;
  fill: string;
  rim: string;
  vein: string;
  ambient: boolean;
  ambientSpeed: number;
  ambientY: number;
  ambientDrift: number;
}

type FrameSource = ImageBitmap | HTMLImageElement;

const FRAME_COUNT = 64;
const FRAME_URL = (idx: number) =>
  `/assets/sakura-frames/frame_${String(idx + 1).padStart(3, '0')}.jpg`;
const FALLBACK_VIDEO_SRC =
  '/assets/aistudio/Blossom_tree_leaves_flying_16f6b09b_2de6b782.mp4';

// Rich sakura blush, deep rose, muted maroon-berry, and sunlit cream-pink petals
const PETAL_PALETTES = [
  { fill: 'rgba(219, 122, 134, 0.92)', rim: 'rgba(130, 42, 58, 0.5)', vein: 'rgba(255, 244, 240, 0.65)' },
  { fill: 'rgba(198, 92, 110, 0.88)', rim: 'rgba(104, 26, 40, 0.52)', vein: 'rgba(255, 238, 234, 0.58)' },
  { fill: 'rgba(238, 174, 178, 0.94)', rim: 'rgba(150, 62, 78, 0.44)', vein: 'rgba(255, 250, 246, 0.72)' },
  { fill: 'rgba(156, 56, 74, 0.82)', rim: 'rgba(74, 18, 28, 0.55)', vein: 'rgba(248, 224, 220, 0.55)' },
  { fill: 'rgba(248, 214, 214, 0.95)', rim: 'rgba(164, 82, 96, 0.4)', vein: 'rgba(255, 252, 248, 0.75)' },
  { fill: 'rgba(182, 78, 96, 0.86)', rim: 'rgba(92, 22, 36, 0.5)', vein: 'rgba(252, 236, 232, 0.6)' },
];

const PETALS: PetalSpec[] = Array.from({ length: 38 }, (_, i) => {
  const s = ((i * 0.61803398875) % 1 + 1) % 1;
  const pal = PETAL_PALETTES[i % PETAL_PALETTES.length];
  return {
    seed: s,
    width: 12 + ((i * 7) % 15),
    height: 8 + ((i * 5) % 9),
    fill: pal.fill,
    rim: pal.rim,
    vein: pal.vein,
    ambient: i < 12,
    ambientSpeed: 0.036 + ((i * 0.011) % 0.034),
    ambientY: 0.08 + ((i * 0.173) % 0.76),
    ambientDrift: 0.5 + (i % 5) * 0.25,
  };
});

interface CoverRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function computeCoverRect(
  natW: number,
  natH: number,
  canvasW: number,
  canvasH: number,
  focusX = 0.28,
  focusY = 0.48,
): CoverRect {
  if (!natW || !natH) return { x: 0, y: 0, w: canvasW, h: canvasH };
  const imgRatio = natW / natH;
  const canvasRatio = canvasW / canvasH;
  let w = canvasW;
  let h = canvasH;
  let x = 0;
  let y = 0;

  if (canvasRatio > imgRatio) {
    w = canvasW;
    h = canvasW / imgRatio;
    y = (canvasH - h) * focusY;
  } else {
    h = canvasH;
    w = canvasH * imgRatio;
    x = (canvasW - w) * focusX;
  }

  return { x, y, w, h };
}

function drawPetalShape(
  ctx: CanvasRenderingContext2D,
  petal: PetalSpec,
  x: number,
  y: number,
  rotationDeg: number,
  scale: number,
  opacity: number,
  flip = 1,
) {
  if (opacity <= 0.01) return;
  const pw = petal.width;
  const ph = petal.height;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.scale(scale, scale * flip);

  ctx.fillStyle = petal.fill;
  ctx.beginPath();
  ctx.moveTo(-pw * 0.62, 0);
  ctx.bezierCurveTo(
    -pw * 0.46,
    -ph * 0.98,
    pw * 0.56,
    -ph * 0.9,
    pw * 0.74,
    -ph * 0.16,
  );
  ctx.quadraticCurveTo(pw * 0.48, 0, pw * 0.74, ph * 0.18);
  ctx.bezierCurveTo(
    pw * 0.52,
    ph * 0.95,
    -pw * 0.44,
    ph * 0.9,
    -pw * 0.62,
    0,
  );
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = petal.rim;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.strokeStyle = petal.vein;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(-pw * 0.44, 0);
  ctx.quadraticCurveTo(0, -ph * 0.1, pw * 0.42, 0);
  ctx.stroke();

  ctx.restore();
}

export function HeroVideoBackdrop({
  runwayRef,
  scrollCueRef,
  heroContentRef,
}: HeroVideoBackdropProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const petalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameWrapRef = useRef<HTMLDivElement | null>(null);
  const fallbackVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const frameCanvas = frameCanvasRef.current;
    const petalCanvas = petalCanvasRef.current;
    const frameWrap = frameWrapRef.current;
    if (!container || !frameCanvas || !petalCanvas) return;

    // Keep alpha enabled so any transient unpainted pixel falls back to the warm cream-beige container, never solid black
    const fCtx = frameCanvas.getContext('2d');
    const pCtx = petalCanvas.getContext('2d');
    if (!fCtx || !pCtx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let cw = 1;
    let ch = 1;
    let dpr = 1;
    let cachedCover: CoverRect = { x: 0, y: 0, w: 1, h: 1 };
    let natW = 1280;
    let natH = 720;

    const updateCoverCache = () => {
      // Frame the lush sakura branch and drifting blossoms evenly on narrow portrait phones, tablets, and wide desktops
      const focusX = cw < 640 ? 0.42 : cw < 1024 ? 0.36 : 0.28;
      const focusY = cw < 1024 ? 0.42 : 0.48;
      cachedCover = computeCoverRect(natW, natH, cw, ch, focusX, focusY);
    };

    const resize = (): boolean => {
      const rect = container.getBoundingClientRect();
      const nextCw = Math.max(1, Math.round(rect.width || container.clientWidth));
      const nextCh = Math.max(1, Math.round(rect.height || container.clientHeight));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(nextCw * nextDpr);
      const targetH = Math.round(nextCh * nextDpr);

      const changed =
        nextCw !== cw ||
        nextCh !== ch ||
        nextDpr !== dpr ||
        frameCanvas.width !== targetW ||
        frameCanvas.height !== targetH ||
        petalCanvas.width !== targetW ||
        petalCanvas.height !== targetH;

      if (!changed) return false;

      cw = nextCw;
      ch = nextCh;
      dpr = nextDpr;
      frameCanvas.width = targetW;
      frameCanvas.height = targetH;
      petalCanvas.width = targetW;
      petalCanvas.height = targetH;
      fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateCoverCache();
      return true;
    };

    const frames: (FrameSource | null)[] = new Array(FRAME_COUNT).fill(null);
    const loaded: boolean[] = new Array(FRAME_COUNT).fill(false);
    let anyFrameFailed = false;
    let loadedCount = 0;

    let targetProgress = 0;
    let smoothProgress = 0;
    let targetGlobal = 0;
    let smoothGlobal = 0;
    let lastDrawnFrameProgress = -1;
    let lastHudProgress = -1;
    let lastHudGlobal = -1;
    let lastHudLoaded = -1;
    let windVelocity = 0;
    let prevProgress = 0;

    let rafId = 0;
    let disposed = false;
    let heroVisible = true;
    let ambientClock = 0;
    let lastNow = 0;

    const canUseBitmap = typeof createImageBitmap === 'function';

    const findNearestLoaded = (targetIdx: number): FrameSource | null => {
      if (loaded[targetIdx] && frames[targetIdx]) return frames[targetIdx];
      for (let dist = 1; dist < FRAME_COUNT; dist++) {
        const lo = targetIdx - dist;
        if (lo >= 0 && loaded[lo] && frames[lo]) return frames[lo];
        const hi = targetIdx + dist;
        if (hi < FRAME_COUNT && loaded[hi] && frames[hi]) return frames[hi];
      }
      return null;
    };

    const drawFrame = (p: number, force = false) => {
      if (!force && Math.abs(p - lastDrawnFrameProgress) < 0.0004) return;
      lastDrawnFrameProgress = p;

      const video = fallbackVideoRef.current;
      // Clear & fill full raw pixel backing store so DPR/fullscreen changes never expose unpainted bands
      fCtx.setTransform(1, 0, 0, 1, 0, 0);
      fCtx.fillStyle = '#E8DCCB';
      fCtx.fillRect(0, 0, frameCanvas.width, frameCanvas.height);
      fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (anyFrameFailed && video && video.readyState >= 2) {
        const r = computeCoverRect(
          video.videoWidth,
          video.videoHeight,
          cw,
          ch,
          0.28,
          0.48,
        );
        fCtx.drawImage(video, r.x, r.y, r.w, r.h);
        return;
      }

      const exactIdx = Math.max(0, Math.min(FRAME_COUNT - 1, p * (FRAME_COUNT - 1)));
      const idxA = Math.floor(exactIdx);
      const idxB = Math.min(FRAME_COUNT - 1, idxA + 1);
      const blend = exactIdx - idxA;

      const imgA = findNearestLoaded(idxA);
      const imgB = loaded[idxB] ? frames[idxB] : null;

      if (imgA) {
        fCtx.globalAlpha = 1;
        fCtx.drawImage(
          imgA,
          cachedCover.x,
          cachedCover.y,
          cachedCover.w,
          cachedCover.h,
        );
      }

      // Smooth sub-frame crossfade eliminates stepping even on 1px slow trackpad scrolls
      if (imgB && imgB !== imgA && blend > 0.015) {
        fCtx.globalAlpha = blend;
        fCtx.drawImage(
          imgB,
          cachedCover.x,
          cachedCover.y,
          cachedCover.w,
          cachedCover.h,
        );
        fCtx.globalAlpha = 1;
      }
    };

    const drawPetals = (p: number, tSec: number, gust: number) => {
      // Always wipe the raw pixel backing store before applying DPR transform so trails never smear outside cw/ch
      pCtx.setTransform(1, 0, 0, 1, 0, 0);
      pCtx.clearRect(0, 0, petalCanvas.width, petalCanvas.height);
      pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) return;

      // 1. Always-alive drifting petals coupled smoothly to scroll wind velocity
      for (let i = 0; i < PETALS.length; i++) {
        const petal = PETALS[i];
        if (!petal.ambient) continue;

        const cycle = (petal.seed + tSec * petal.ambientSpeed + p * 0.5) % 1;
        const x = cycle * (cw + 160) - 80;
        const sway =
          Math.sin(tSec * petal.ambientDrift * 1.4 + petal.seed * Math.PI * 4) *
          (34 + gust * 18);
        const y = petal.ambientY * ch + sway + cycle * ch * 0.14;
        const rot = tSec * (26 + (i % 4) * 11) + petal.seed * 360 + p * 175;
        const flip = Math.max(0.32, Math.abs(Math.cos(tSec * 1.3 + i * 0.9)));
        const fadeEdge = Math.min(1, cycle / 0.12, (1 - cycle) / 0.14);
        const op = fadeEdge * (0.72 + (i % 3) * 0.09);
        const scale = 0.72 + ((petal.seed * 0.7) % 0.55);

        drawPetalShape(pCtx, petal, x, y, rot, scale, op, flip);
      }

      // 2. Scroll-driven gust burst sweeping lush petals right across the sakura frame
      if (p > 0.008) {
        for (let i = 0; i < PETALS.length; i++) {
          const petal = PETALS[i];
          const t = computePetalGustTransform(p, petal.seed, cw, ch);
          if (t.opacity <= 0.01) continue;

          const boostOp = Math.min(0.96, t.opacity * 1.28);
          const flip = Math.max(0.34, Math.abs(Math.cos(p * 11 + i * 1.1)));
          drawPetalShape(
            pCtx,
            petal,
            t.x,
            t.y,
            t.rotation,
            t.scale * 1.08,
            boostOp,
            flip,
          );
        }
      }
    };

    const applyTransformsAndHud = (p: number, g: number, force = false) => {
      const pChanged = force || Math.abs(p - lastHudProgress) >= 0.0004;
      const gChanged = force || Math.abs(g - lastHudGlobal) >= 0.0004;
      const lChanged = force || loadedCount !== lastHudLoaded;

      if (pChanged) {
        lastHudProgress = p;
        const isDesktop = window.innerWidth >= 1024;
        if (frameWrap && !reducedMotion) {
          const scale = isDesktop ? 1.04 + p * 0.08 : 1.02 + p * 0.055;
          const shiftX = isDesktop ? -p * 1.4 : -p * 1.1;
          const shiftY = isDesktop ? p * 0.8 : p * 0.55;
          frameWrap.style.transform = `translate3d(${shiftX}%, ${shiftY}%, 0) scale(${scale})`;
        }

        // Gentle seamless lift as the sticky hero hands off to the maroon marquee band on all screen sizes
        if (heroContentRef?.current && !reducedMotion) {
          const exitT = Math.max(0, Math.min(1, (p - 0.65) / 0.35));
          const easedExit = exitT * exitT * (3 - 2 * exitT);
          heroContentRef.current.style.transform = `translate3d(0, ${-easedExit * (isDesktop ? 24 : 18)}px, 0)`;
          heroContentRef.current.style.opacity = String(1 - easedExit * 0.28);
        }

        if (scrollCueRef.current) {
          scrollCueRef.current.style.opacity = String(Math.max(0, 1 - p * 4.2));
        }
      }

      if (gChanged) {
        lastHudGlobal = g;
        document.documentElement.style.setProperty(
          '--scroll-progress',
          g.toFixed(4),
        );
      }

      if (pChanged || lChanged) {
        lastHudLoaded = loadedCount;
        const runway = runwayRef.current;
        if (runway) {
          runway.dataset.heroScroll = p.toFixed(3);
          runway.dataset.heroFrame = String(
            Math.round(p * (FRAME_COUNT - 1)) + 1,
          );
          runway.dataset.heroFramesLoaded = String(loadedCount);
        }
      }
    };

    const updateTargetsFromScroll = () => {
      const runway = runwayRef.current;
      if (runway) {
        const rect = runway.getBoundingClientRect();
        targetProgress = reducedMotion
          ? 0
          : computeHeroScrollProgress(
              rect.top,
              rect.height,
              window.innerHeight,
              64,
            );
      }

      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      targetGlobal =
        scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
    };

    // Single unified vsync loop locks frame scrubbing, parallax, petals, and header bar together
    const masterTick = (now: number) => {
      if (disposed) return;

      const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 1 / 60;
      lastNow = now;

      // Silky frame-rate-independent damping without sluggish lag
      const heroAlpha = 1 - Math.exp(-6.8 * dt);
      const barAlpha = 1 - Math.exp(-10.5 * dt);

      const hDiff = targetProgress - smoothProgress;
      smoothProgress =
        Math.abs(hDiff) < 0.00025 ? targetProgress : smoothProgress + hDiff * heroAlpha;

      const gDiff = targetGlobal - smoothGlobal;
      smoothGlobal =
        Math.abs(gDiff) < 0.0002 ? targetGlobal : smoothGlobal + gDiff * barAlpha;

      // Track smooth instantaneous scroll velocity so wheel flicks kick up a subtle breeze
      const instVel = Math.min(2.5, Math.abs(smoothProgress - prevProgress) / Math.max(dt, 0.008));
      prevProgress = smoothProgress;
      windVelocity = windVelocity * Math.exp(-3.5 * dt) + instVel * 0.25;
      const clampedGust = Math.min(1.4, windVelocity);

      if (heroVisible) {
        const resized = resize();
        ambientClock += dt * (1 + clampedGust * 1.15);
        drawFrame(smoothProgress, resized);
        drawPetals(smoothProgress, ambientClock, clampedGust);
      }

      applyTransformsAndHud(smoothProgress, smoothGlobal);

      const needsLoop =
        (heroVisible && !reducedMotion) ||
        Math.abs(targetProgress - smoothProgress) > 0.0003 ||
        Math.abs(targetGlobal - smoothGlobal) > 0.0003;

      if (needsLoop) {
        rafId = requestAnimationFrame(masterTick);
      } else {
        rafId = 0;
        lastNow = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId && !disposed) {
        lastNow = 0;
        rafId = requestAnimationFrame(masterTick);
      }
    };

    const onScroll = () => {
      updateTargetsFromScroll();
      ensureLoop();
    };

    let resizeTimerA = 0;
    let resizeTimerB = 0;

    const onResize = () => {
      const resized = resize();
      updateTargetsFromScroll();
      if (resized) {
        lastDrawnFrameProgress = -1;
      }
      drawFrame(smoothProgress, true);
      drawPetals(smoothProgress, ambientClock, 0);
      applyTransformsAndHud(smoothProgress, smoothGlobal, true);
      ensureLoop();
    };

    const onFullscreenChange = () => {
      onResize();
      window.clearTimeout(resizeTimerA);
      window.clearTimeout(resizeTimerB);
      resizeTimerA = window.setTimeout(onResize, 120);
      resizeTimerB = window.setTimeout(onResize, 320);
    };

    const registerFrame = (idx: number, source: FrameSource, w: number, h: number) => {
      if (disposed) {
        if ('close' in source) {
          source.close();
        }
        return;
      }
      if (idx === 0 && w && h) {
        natW = w;
        natH = h;
        updateCoverCache();
      }
      frames[idx] = source;
      loaded[idx] = true;
      loadedCount += 1;

      const currentIdx = Math.round(smoothProgress * (FRAME_COUNT - 1));
      if (idx === 0 || Math.abs(idx - currentIdx) <= 2 || loadedCount === FRAME_COUNT) {
        drawFrame(smoothProgress, true);
      }
    };

    const loadFrame = (idx: number, priority = false) => {
      const url = FRAME_URL(idx);
      const img = new Image();
      img.decoding = 'async';
      if (priority) {
        img.fetchPriority = 'high';
      }
      img.onload = () => {
        if (disposed) return;
        if (canUseBitmap) {
          createImageBitmap(img)
            .then((bmp) => registerFrame(idx, bmp, bmp.width, bmp.height))
            .catch(() => registerFrame(idx, img, img.naturalWidth, img.naturalHeight));
        } else {
          registerFrame(idx, img, img.naturalWidth, img.naturalHeight);
        }
      };
      img.onerror = () => {
        if (idx === 0) {
          anyFrameFailed = true;
          drawFrame(smoothProgress, true);
        }
      };
      img.src = url;
    };

    resize();
    updateTargetsFromScroll();
    smoothProgress = targetProgress;
    smoothGlobal = targetGlobal;
    prevProgress = smoothProgress;

    loadFrame(0, true);
    const order: number[] = [];
    const seen = new Set<number>([0]);
    for (const step of [8, 4, 2, 1]) {
      for (let i = 0; i < FRAME_COUNT; i += step) {
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
      }
    }
    order.forEach((idx) => loadFrame(idx));

    const observer = new IntersectionObserver(
      (entries) => {
        heroVisible = entries[0]?.isIntersecting ?? true;
        if (heroVisible) {
          ensureLoop();
        }
      },
      { threshold: 0.01 },
    );
    if (runwayRef.current) {
      observer.observe(runwayRef.current);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.visualViewport?.addEventListener('resize', onResize, { passive: true });

    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    drawFrame(smoothProgress, true);
    drawPetals(smoothProgress, ambientClock, 0);
    applyTransformsAndHud(smoothProgress, smoothGlobal, true);
    ensureLoop();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimerA);
      window.clearTimeout(resizeTimerB);
      observer.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.visualViewport?.removeEventListener('resize', onResize);
      for (let i = 0; i < frames.length; i++) {
        const f = frames[i];
        if (f && 'close' in f) {
          f.close();
        }
      }
    };
  }, [runwayRef, scrollCueRef, heroContentRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#E8DCCB]"
    >
      {/* Hidden MP4 source retained strictly as zero-failure fallback */}
      <video
        ref={fallbackVideoRef}
        src={FALLBACK_VIDEO_SRC}
        muted
        playsInline
        preload="none"
        className="hidden"
      />

      {/* Rich, vivid 60fps scroll-scrubbed sakura frame canvas */}
      <div
        ref={frameWrapRef}
        className="absolute inset-0 will-change-transform origin-center"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.02)' }}
      >
        <canvas
          ref={frameCanvasRef}
          data-testid="hero-sakura-canvas"
          className="block h-full w-full brightness-[0.98] contrast-[1.07] saturate-[1.2]"
        />
      </div>

      {/* Gentle feathered cream scrims so typography stays crisp over the live sakura blossoms on every viewport */}
      <div className="absolute inset-0 bg-[#FAF5EC]/36 sm:bg-[#FAF5EC]/24 lg:bg-transparent" />
      {/* Tablet-only left reading veil so text remains effortlessly legible over blossoms without changing mobile or desktop */}
      <div className="hidden md:block lg:hidden absolute inset-0 bg-gradient-to-r from-[#FAF5EC]/78 via-[#FAF5EC]/48 to-[#FAF5EC]/10" />
      <div className="hidden md:block lg:hidden absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#FAF5EC]/88 via-[#F1E7D8]/52 to-transparent" />
      <div className="absolute inset-y-0 left-0 w-full lg:w-[62%] bg-gradient-to-r from-[#FAF5EC]/62 via-[#FAF5EC]/26 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#FAF5EC]/85 via-[#F1E7D8]/35 to-transparent" />

      {/* Vivid ambient + scroll-burst sakura petal overlay */}
      <canvas
        ref={petalCanvasRef}
        data-testid="hero-petal-canvas"
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}
