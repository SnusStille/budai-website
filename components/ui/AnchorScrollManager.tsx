"use client";

import { useEffect } from "react";

/** Correct native anchor positions if the sticky product layout changes while
 * the route paints. A wheel, touch or navigation key returns control immediately. */
const TOPBAR_OFFSET = 80;
const instant = "instant" as ScrollBehavior;
const scrollKeys = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

export default function AnchorScrollManager() {
  useEffect(() => {
    (window as { __budaiScrollDone?: boolean }).__budaiScrollDone = true;
    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const cancel = () => cancelAnimationFrame(raf);
    const correctPosition = (id: string, behavior: ScrollBehavior) => {
      cancel();
      const element = document.getElementById(id);
      if (!element) return;
      const start = performance.now();
      let previous = -1;
      let alignedFrames = 0;
      const align = () => {
        const height = document.documentElement.scrollHeight;
        const top = Math.max(0, Math.min(scrollY + element.getBoundingClientRect().top - TOPBAR_OFFSET, height - innerHeight));
        if (previous < 0 || Math.abs(previous - top) > 2) {
          window.scrollTo({ top, behavior: previous < 0 ? behavior : instant });
          previous = top;
          alignedFrames = 0;
        } else {
          alignedFrames = Math.abs(scrollY - top) <= 3 ? alignedFrames + 1 : 0;
        }
        if (alignedFrames < 15 && performance.now() - start < 2000) raf = requestAnimationFrame(align);
      };
      align();
    };

    const anchorId = () => location.hash.slice(1);
    if (anchorId()) correctPosition(anchorId(), instant);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = (event.target as Element | null)?.closest("a[href^='#']")?.getAttribute("href");
      const id = href?.slice(1);
      if (!id || !document.getElementById(id)) return;
      event.preventDefault();
      if (location.hash !== href) history.pushState(null, "", href);
      correctPosition(id, reduced() ? instant : "smooth");
      if (id === "main") document.getElementById(id)?.focus({ preventScroll: true });
    };
    const onPop = () => {
      if (anchorId()) correctPosition(anchorId(), instant);
      else {
        cancel();
        window.scrollTo({ top: 0, behavior: instant });
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (scrollKeys.has(event.key)) cancel();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    return () => {
      cancel();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
    };
  }, []);
  return null;
}
