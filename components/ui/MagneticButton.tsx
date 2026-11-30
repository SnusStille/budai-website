"use client";

/**
 * MagneticButton — wraps a single interactive element and applies a subtle
 * magnetic attraction toward the cursor within a small radius.
 *
 * <MagneticButton><button>Click</button></MagneticButton>
 *
 * Disabled on touch devices and when prefers-reduced-motion is set.
 */
import { useRef, useState, useEffect, type ReactElement, cloneElement } from "react";

interface Props {
  children: ReactElement;
  strength?: number; // max translate in px (default 6)
  radius?: number;  // activation radius in px (default 90)
}

export default function MagneticButton({ children, strength = 6, radius = 90 }: Props) {
  const innerRef = useRef<HTMLElement | null>(null);
  const [reduced, setReduced] = useState(false);
  const [coarse, setCoarse] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setCoarse(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    if (reduced || coarse) return;
    const el = innerRef.current;
    if (!el) return;
    let raf = 0;
    const parent = el.parentElement;
    if (!parent) return;

    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      let tx = 0, ty = 0;
      if (dist <= radius) {
        const f = 1 - dist / radius;
        const pull = strength * f * 1.5;
        tx = (dx / (radius / pull));
        ty = (dy / (radius / pull));
      }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      el.style.transform = "translate3d(0,0,0)";
    };
    parent.addEventListener("mousemove", onMove);
    parent.addEventListener("mouseleave", onLeave);
    return () => {
      parent.removeEventListener("mousemove", onMove);
      parent.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
      el.style.transform = "";
    };
  }, [strength, radius, reduced, coarse]);

  return cloneElement(children, {
    ref: (node: HTMLElement | null) => {
      innerRef.current = node;
      // forward existing ref from child if present
      const childRef = (children as any).ref;
      if (typeof childRef === "function") childRef(node);
      else if (childRef && "current" in childRef) (childRef as any).current = node;
    },
    style: {
      ...((children.props as any).style || {}),
      transition: "transform 0.25s cubic-bezier(0.16,1,0.36,1)",
      willChange: "transform",
    },
  });
}
