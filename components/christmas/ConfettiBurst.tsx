"use client";

import { useEffect, useState, useRef } from "react";

interface Piece {
  id: number;
  left: number;
  delay: number;
  duration: number;
  rotate: number;
  width: number;
  height: number;
  color: string;
  shape: "rect" | "circle" | "star" | "leaf";
  xDrift: number;
}

/**
 * Confetti burst — fires from center of screen when a door opens.
 * 60+ pieces, varied shapes (rect, circle, star, leaf/gift), gold/emerald/berry/ice palette,
 * physics via CSS keyframe. Respects prefers-reduced-motion (handled by parent via motion).
 */
export default function ConfettiBurst({ colors = ["#e8c278", "#fff1cf", "#b84855", "#4a9b78", "#a8d4ff"] }: { colors?: string[] }) {
  const [pieces, setPieces] = useState<Piece[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const n = 70;
    const arr: Piece[] = Array.from({ length: n }, (_, i) => ({
      id: i,
      left: 30 + Math.random() * 40,   // spawn from center 40% band
      delay: Math.random() * 0.3,
      duration: 1.6 + Math.random() * 1.4,
      rotate: Math.random() * 720 - 360,
      width: 5 + Math.random() * 6,
      height: 8 + Math.random() * 10,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: (["rect", "circle", "leaf", "star"] as Piece["shape"][])[Math.floor(Math.random() * 4)],
      xDrift: (Math.random() - 0.5) * 400,
    }));
    setPieces(arr);
  }, [colors]);

  return (
    <div ref={containerRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 150, overflow: "hidden" }} aria-hidden>
      <style>{`
        @keyframes confetti-fall {
          0%   { transform: translate(0, -20px) rotate(0deg); opacity: 1; }
          100% { transform: translate(var(--dx), 110vh) rotate(var(--rot)); opacity: 0; }
        }
      `}</style>
      {pieces.map(p => (
        <span
          key={p.id}
          className="xmas-confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.shape === "circle" ? p.width : p.width,
            height: p.shape === "circle" ? p.width : p.height,
            background: p.color,
            borderRadius: p.shape === "circle" ? "50%" : p.shape === "star" ? "0" : "2px",
            clipPath: p.shape === "star"
              ? "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)"
              : p.shape === "leaf"
              ? "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)"
              : undefined,
            ["--dx" as any]: `${p.xDrift}px`,
            ["--rot" as any]: `${p.rotate}deg`,
            animation: `confetti-fall ${p.duration}s ${p.delay}s cubic-bezier(0.22,0.6,0.4,1) forwards`,
            boxShadow: `0 0 6px ${p.color}55`,
          }}
        />
      ))}
    </div>
  );
}
