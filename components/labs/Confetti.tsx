"use client";

/**
 * Confetti — lightweight canvas-free confetti burst using absolutely-positioned
 * DOM spans. Bursts once on mount, fades out, then calls onDone. Used for the
 * "submitted!" celebration. Respects prefers-reduced-motion.
 */
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

interface Props {
  onDone?: () => void;
  duration?: number;
}

const COLORS = [
  "#00e5ff", "#7c5cff", "#34d399", "#fbbf24", "#f472b6",
  "#60a5fa", "#a78bfa", "#f87171",
];

export default function Confetti({ onDone, duration = 2200 }: Props) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);
    const t = window.setTimeout(() => onDone?.(), duration);
    return () => window.clearTimeout(t);
  }, [onDone, duration]);

  const pieces = useMemo(() => {
    if (reduced) return [];
    return Array.from({ length: 36 }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 120 + Math.random() * 180;
      return {
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - 80, // bias upward
        rot: (Math.random() - 0.5) * 720,
        color: COLORS[i % COLORS.length],
        size: 5 + Math.random() * 5,
        delay: Math.random() * 80,
        shape: i % 3, // 0=circle,1=rect,2=triangle
      };
    });
  }, [reduced]);

  if (reduced) return null;

  return (
    <div className="confetti-wrap" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="confetti-piece"
          initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 0.8 }}
          animate={{
            opacity: 0,
            x: p.x,
            y: p.y + 120, // fall further
            rotate: p.rot,
            scale: 1,
          }}
          transition={{
            duration: duration / 1000,
            delay: p.delay / 1000,
            ease: [0.16, 1, 0.36, 1],
          }}
          style={{
            width: p.size,
            height: p.shape === 2 ? 0 : p.size,
            background: p.shape === 2 ? "transparent" : p.color,
            borderBottom: p.shape === 2 ? `${p.size}px solid ${p.color}` : undefined,
            borderLeft: p.shape === 2 ? `${p.size / 2}px solid transparent` : undefined,
            borderRight: p.shape === 2 ? `${p.size / 2}px solid transparent` : undefined,
            borderRadius: p.shape === 0 ? "50%" : p.shape === 1 ? "1px" : 0,
          }}
        />
      ))}
    </div>
  );
}
