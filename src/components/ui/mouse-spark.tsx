"use client";

import React, { useEffect, useRef } from "react";

export interface MouseSparkProps {
  width?: number;
  height?: number;
  theme?: "light" | "dark";
  overlay?: boolean;
  maxPetals?: number;
  className?: string;
}

interface PetalPalette {
  fill: string;
  rim: string;
  vein: string;
}

interface SakuraPetal {
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  rotation: number;
  spin: number;
  tumblePhase: number;
  tumbleSpeed: number;
  swayPhase: number;
  swayFreq: number;
  swayAmp: number;
  age: number;
  life: number;
  gravity: number;
  palette: PetalPalette;
}

// Sakura blush, dusty rose, muted maroon-berry, and sunlit cream-pink hues
// designed to read crisply against both cream/beige and deep maroon surfaces.
const LIGHT_PETAL_PALETTES: PetalPalette[] = [
  { fill: "rgba(219, 122, 134, 0.92)", rim: "rgba(116, 32, 48, 0.56)", vein: "rgba(255, 244, 240, 0.72)" },
  { fill: "rgba(198, 92, 110, 0.88)", rim: "rgba(92, 22, 36, 0.58)", vein: "rgba(255, 238, 234, 0.65)" },
  { fill: "rgba(238, 174, 178, 0.94)", rim: "rgba(142, 54, 70, 0.50)", vein: "rgba(255, 250, 246, 0.78)" },
  { fill: "rgba(156, 56, 74, 0.85)", rim: "rgba(74, 18, 28, 0.62)", vein: "rgba(248, 224, 220, 0.62)" },
  { fill: "rgba(248, 214, 214, 0.95)", rim: "rgba(152, 72, 86, 0.48)", vein: "rgba(255, 252, 248, 0.82)" },
  { fill: "rgba(182, 78, 96, 0.88)", rim: "rgba(86, 20, 34, 0.56)", vein: "rgba(252, 236, 232, 0.66)" },
];

const DARK_PETAL_PALETTES: PetalPalette[] = [
  { fill: "rgba(248, 214, 214, 0.95)", rim: "rgba(168, 76, 94, 0.52)", vein: "rgba(255, 252, 248, 0.88)" },
  { fill: "rgba(238, 174, 178, 0.92)", rim: "rgba(142, 54, 70, 0.52)", vein: "rgba(255, 248, 244, 0.80)" },
  { fill: "rgba(226, 134, 146, 0.90)", rim: "rgba(116, 32, 48, 0.54)", vein: "rgba(255, 242, 238, 0.74)" },
  { fill: "rgba(250, 234, 226, 0.92)", rim: "rgba(164, 88, 100, 0.46)", vein: "rgba(255, 255, 252, 0.86)" },
];

function drawSakuraPetal(ctx: CanvasRenderingContext2D, p: SakuraPetal, alpha: number) {
  if (alpha <= 0.01) return;

  const progress = p.age / p.life;
  // Soft blossom pop-in, then airy steady glide
  const grow = progress < 0.14 ? 0.48 + (progress / 0.14) * 0.52 : 1 - (progress - 0.14) * 0.18;
  const flip = 0.28 + Math.abs(Math.cos(p.tumblePhase + p.age * p.tumbleSpeed)) * 0.72;
  const pw = p.size;
  const ph = p.size * 0.66;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.scale(grow, grow * flip);

  // Delicate notched sakura petal silhouette
  ctx.fillStyle = p.palette.fill;
  ctx.beginPath();
  ctx.moveTo(-pw * 0.62, 0);
  ctx.bezierCurveTo(
    -pw * 0.46,
    -ph * 0.98,
    pw * 0.56,
    -ph * 0.92,
    pw * 0.74,
    -ph * 0.18,
  );
  ctx.quadraticCurveTo(pw * 0.48, 0, pw * 0.74, ph * 0.18);
  ctx.bezierCurveTo(
    pw * 0.52,
    ph * 0.94,
    -pw * 0.44,
    ph * 0.92,
    -pw * 0.62,
    0,
  );
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = p.palette.rim;
  ctx.lineWidth = 0.72;
  ctx.stroke();

  // Sunlit cream central vein for crisp contrast on dark maroon & light cream
  ctx.strokeStyle = p.palette.vein;
  ctx.lineWidth = 0.68;
  ctx.beginPath();
  ctx.moveTo(-pw * 0.42, 0);
  ctx.quadraticCurveTo(0, -ph * 0.08, pw * 0.4, 0);
  ctx.stroke();

  ctx.restore();
}

export const MouseSpark: React.FC<MouseSparkProps> = ({
  width,
  height,
  theme = "light",
  overlay = true,
  maxPetals = 130,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const palettes = theme === "dark" ? DARK_PETAL_PALETTES : LIGHT_PETAL_PALETTES;
    const petals: SakuraPetal[] = [];
    let rafId = 0;
    let lastTime = 0;
    let disposed = false;
    let lastSpawnX = -999;
    let lastSpawnY = -999;
    let lastMoveX = -999;
    let lastMoveY = -999;
    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;

    const syncSize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(1, Math.round(width ?? window.innerWidth));
      const nextH = Math.max(1, Math.round(height ?? window.innerHeight));
      const targetW = Math.round(nextW * nextDpr);
      const targetH = Math.round(nextH * nextDpr);

      if (
        nextW === cssWidth &&
        nextH === cssHeight &&
        nextDpr === dpr &&
        canvas.width === targetW &&
        canvas.height === targetH
      ) {
        return;
      }

      dpr = nextDpr;
      cssWidth = nextW;
      cssHeight = nextH;
      canvas.width = targetW;
      canvas.height = targetH;
      if (!overlay) {
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnPetal = (
      x: number,
      y: number,
      velX: number,
      velY: number,
      burst = false,
    ) => {
      if (petals.length >= maxPetals) {
        petals.shift();
      }

      const angle = Math.random() * Math.PI * 2;
      const spread = burst
        ? 45 + Math.random() * 110
        : 18 + Math.random() * 52;
      const jitter = burst ? 6 : 9;

      petals.push({
        x: x + (Math.random() - 0.5) * jitter * 2,
        y: y + (Math.random() - 0.5) * jitter * 2,
        dx: Math.cos(angle) * spread + velX * 0.22 + 10,
        dy: Math.sin(angle) * spread + velY * 0.16 - (burst ? 22 : 12),
        size: (burst ? 10 : 8.5) + Math.random() * 9.5,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * (burst ? 4.4 : 3.2),
        tumblePhase: Math.random() * Math.PI * 2,
        tumbleSpeed: 2.2 + Math.random() * 3.1,
        swayPhase: Math.random() * Math.PI * 2,
        swayFreq: 2.1 + Math.random() * 2.4,
        swayAmp: 16 + Math.random() * 28,
        age: 0,
        life: (burst ? 1.15 : 1.0) + Math.random() * 0.95,
        gravity: 34 + Math.random() * 36,
        palette: palettes[Math.floor(Math.random() * palettes.length)],
      });
    };

    const ensureAnimating = () => {
      if (!rafId && !disposed) {
        lastTime = 0;
        rafId = requestAnimationFrame(animate);
      }
    };

    const clearAll = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const animate = (now: number) => {
      if (disposed) return;

      syncSize();
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;

      clearAll();

      const drag = Math.exp(-2.8 * dt);

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.age += dt;

        if (p.age >= p.life) {
          petals.splice(i, 1);
          continue;
        }

        // Gentle breeze & floating petal drift
        p.dx *= drag;
        p.dy *= drag;
        p.dy += p.gravity * dt;

        const sway = Math.sin(p.age * p.swayFreq + p.swayPhase) * p.swayAmp;
        p.x += (p.dx + sway) * dt;
        p.y += p.dy * dt;
        p.rotation += p.spin * dt;

        const lifeRatio = p.age / p.life;
        const fadeIn = Math.min(1, lifeRatio / 0.12);
        const fadeOut = lifeRatio > 0.55 ? 1 - (lifeRatio - 0.55) / 0.45 : 1;
        const easedOut = fadeOut * fadeOut;

        drawSakuraPetal(ctx, p, fadeIn * easedOut * 0.95);
      }

      if (petals.length > 0) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = 0;
        lastTime = 0;
        clearAll();
      }
    };

    const resolvePoint = (clientX: number, clientY: number) => {
      if (overlay) return { x: clientX, y: clientY };
      const rect = canvas.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;

      const { x, y } = resolvePoint(e.clientX, e.clientY);
      const rawVx = lastMoveX < -500 ? 0 : Math.max(-220, Math.min(220, (x - lastMoveX) * 6));
      const rawVy = lastMoveY < -500 ? 0 : Math.max(-220, Math.min(220, (y - lastMoveY) * 6));
      lastMoveX = x;
      lastMoveY = y;

      const dist = Math.hypot(x - lastSpawnX, y - lastSpawnY);
      if (dist < 18) return;

      lastSpawnX = x;
      lastSpawnY = y;

      const count = dist > 55 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        spawnPetal(x, y, rawVx, rawVy, false);
      }
      ensureAnimating();
    };

    const handlePointerDown = (e: PointerEvent) => {
      const { x, y } = resolvePoint(e.clientX, e.clientY);
      const burstCount = e.pointerType === "touch" ? 5 : 7;
      for (let i = 0; i < burstCount; i++) {
        spawnPetal(x, y, 0, -18, true);
      }
      ensureAnimating();
    };

    const handleResize = () => {
      syncSize();
      clearAll();
    };

    syncSize();

    const target: Window | HTMLCanvasElement = overlay ? window : canvas;
    target.addEventListener("pointermove", handlePointerMove as EventListener, {
      passive: true,
    });
    target.addEventListener("pointerdown", handlePointerDown as EventListener, {
      passive: true,
    });
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("fullscreenchange", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize, { passive: true });

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      target.removeEventListener("pointermove", handlePointerMove as EventListener);
      target.removeEventListener("pointerdown", handlePointerDown as EventListener);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("fullscreenchange", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, [width, height, theme, overlay, maxPetals]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="mouse-spark-canvas"
      aria-hidden="true"
      className={
        overlay
          ? `pointer-events-none fixed inset-0 z-[45] block h-full w-full ${className}`
          : `block ${className}`
      }
    />
  );
};

export default MouseSpark;
