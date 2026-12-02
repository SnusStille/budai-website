"use client";

/**
 * SiteSnow — very subtle snowfall used site-wide during December.
 * Tiny white/ice particles, low opacity, slow drift, hidden on mobile for perf,
 * respects prefers-reduced-motion. Disabled when in Labs or deep work to avoid distraction.
 */
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function SiteSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);

  // Disable on Labs (deep work), phone preview, and narrow viewports
  const isDistractionFree = pathname?.includes("/labs") || pathname?.includes("/admin") || pathname?.includes("/phone-preview");

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 768px)");
    const update = () => setHidden(motion.matches || narrow.matches);
    update();
    motion.addEventListener("change", update);
    narrow.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      narrow.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (isDistractionFree || hidden) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const mobile = window.matchMedia("(max-width: 768px)").matches;
    if (mobile) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0, running = true;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    // Very few, very slow particles — feel like ambient dust/snow, not a storm
    const count = Math.min(28, Math.floor((w * h) / 70000));
    interface P { x: number; y: number; r: number; vy: number; vx: number; o: number; }
    const ps: P[] = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.4 + Math.random() * 1.2,
      vy: 0.15 + Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 0.1,
      o: 0.15 + Math.random() * 0.35,
    }));

    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.006) * 0.1;
        if (p.y > h + 4) { p.y = -4; p.x = Math.random() * w; }
        if (p.x > w + 4) p.x = -4;
        if (p.x < -4) p.x = w + 4;
        ctx.beginPath();
        ctx.fillStyle = `rgba(220,232,255,${p.o})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onVis = () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; raf = requestAnimationFrame(tick); }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [isDistractionFree, hidden]);

  if (isDistractionFree || hidden) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        opacity: 0.6,
      }}
    />
  );
}
