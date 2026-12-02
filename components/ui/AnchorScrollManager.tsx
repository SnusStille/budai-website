"use client";

/**
 * AnchorScrollManager — reliable in-page anchor navigation for the BudAI home.
 *
 * Problem: native #hash scroll fires before the cinematic intro finishes and
 * before hero/playground layout settles (negative margins, transforms,
 * animation states all shift positions post-hydration).
 *
 * Strategy:
 *  - Inline <head> script has ALREADY reset scroll to 0 and blocked the native
 *    jump via history.scrollRestoration='manual' + a rAF scrollTo(0,0) guard.
 *  - After hydration, we wait for the page to truly settle (brain story JS
 *    enhances, transforms apply, -110svh margin is in effect), then scroll.
 *  - For initial hash: use a long retry window (up to 4s) because the brain
 *    story's -110svh margin + perspective transform can take time to stabilize.
 *  - For click-invoked scrolls: do a stable-position rAF loop immediately.
 *  - Account for floating topbar with TOPBAR_OFFSET.
 *  - Handle back/forward (popstate).
 */
import { useEffect, useRef } from "react";

const TOPBAR_OFFSET = 80;

function scrollToId(id: string, behavior: ScrollBehavior) {
  const el = document.getElementById(id);
  if (!el) return false;
  // Clear the inline-script guard so our scroll isn't pulled back to 0
  (window as { __budaiScrollDone?: boolean }).__budaiScrollDone = true;
  const r = el.getBoundingClientRect();
  const y = Math.max(0, window.scrollY + r.top - TOPBAR_OFFSET);
  window.scrollTo({ top: y, behavior });
  return true;
}

function currentHashId(): string | null {
  const h = window.location.hash;
  if (!h || h.length < 2) return null;
  return h.slice(1);
}

/** Keep measuring and correcting until the element's position stops moving.
 *  Returns a cancel function. */
function scrollToIdStable(
  id: string,
  behavior: ScrollBehavior,
  maxMs: number = 2500,
  onDone?: () => void,
): () => void {
  let cancelled = false;
  let tries = 0;
  let stableCount = 0;
  let lastTargetY = -1;
  const start = performance.now();

  const attempt = () => {
    if (cancelled) return;
    const el = document.getElementById(id);
    if (!el) {
      if (performance.now() - start < maxMs) {
        requestAnimationFrame(attempt);
      }
      return;
    }
    const r = el.getBoundingClientRect();
    const targetY = Math.max(0, window.scrollY + r.top - TOPBAR_OFFSET);

    // First time: actually perform the scroll
    if (tries === 0) {
      (window as { __budaiScrollDone?: boolean }).__budaiScrollDone = true;
      window.scrollTo({ top: targetY, behavior });
      lastTargetY = targetY;
    } else if (Math.abs(targetY - lastTargetY) > 2) {
      // Target moved (layout shifted) — correct
      window.scrollTo({ top: targetY, behavior: "auto" });
      lastTargetY = targetY;
      stableCount = 0;
    } else if (Math.abs(targetY - window.scrollY) > 4) {
      // We're not at the target yet (smooth scroll still in progress) — wait
      stableCount = 0;
    } else {
      stableCount++;
    }

    tries++;
    const elapsed = performance.now() - start;
    // Consider stable after 8 consecutive stable frames OR after maxMs
    if (stableCount >= 8 || elapsed > maxMs) {
      onDone?.();
      return;
    }
    requestAnimationFrame(attempt);
  };
  requestAnimationFrame(attempt);
  return () => { cancelled = true; };
}

export default function AnchorScrollManager() {
  const handledInitialRef = useRef(false);
  const cancelRef = useRef<null | (() => void)>(null);

  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    // Release the inline-script guard so we can scroll freely
    (window as { __budaiScrollDone?: boolean }).__budaiScrollDone = true;
  }, []);

  useEffect(() => {
    // Once React mounts, take down the inline guard
    (window as { __budaiScrollDone?: boolean }).__budaiScrollDone = true;

    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Wait for the page to stop shifting. The brain story enhances post-hydration
    // and applies perspective transforms; we wait a tick after load events settle.
    // Wait until the playground arrival transform has settled (perspective/rotateX
    // is removed) before scrolling. The brain story JS sets data-arrival="1.0000"
    // on the .playground-arrival-anchor element when the surface is flat.
    const waitForArrival = (id: string, cb: () => void) => {
      const anchor = document.querySelector(".playground-arrival-anchor") as HTMLElement | null;
      // If we're not going to playground or there's no arrival animation, settle quickly
      if (id !== "playground" || !anchor) {
        if (document.readyState === "complete") setTimeout(cb, 200);
        else window.addEventListener("load", () => setTimeout(cb, 300), { once: true });
        return;
      }
      // Poll for arrival to reach >= 0.999 (fully landed)
      let checks = 0;
      const poll = () => {
        checks++;
        const ds = anchor.dataset.arrival;
        const val = ds ? parseFloat(ds) : 0;
        if (val >= 0.999 || checks > 90) {
          // Give a few frames for the final paint
          requestAnimationFrame(() => requestAnimationFrame(cb));
          return;
        }
        setTimeout(poll, 80);
      };
      // Start polling after initial load
      if (document.readyState === "complete") setTimeout(poll, 100);
      else window.addEventListener("load", () => setTimeout(poll, 100), { once: true });
    };

    const waitForSettle = (cb: () => void) => {
      if (document.readyState === "complete") setTimeout(cb, 300);
      else window.addEventListener("load", () => setTimeout(cb, 400), { once: true });
    };

    const goInitial = () => {
      if (handledInitialRef.current) return;
      handledInitialRef.current = true;
      const id = currentHashId();
      if (!id) return;

      // Wait for layout to settle, then scroll. Use longer timeout for playground
      // because it has the -110svh margin + rotateX perspective transform.
      cancelRef.current?.();
      const behavior = reduced() ? "auto" : "smooth";
      cancelRef.current = scrollToIdStable(id, behavior, id === "playground" ? 4000 : 2500);
    };

    const pendingId = currentHashId();
    if (pendingId) {
      if (pendingId === "playground") {
        waitForArrival("playground", goInitial);
      } else {
        waitForSettle(goInitial);
      }
      // Extra backup retries for tricky cases
      setTimeout(goInitial, 800);
      setTimeout(goInitial, 2000);
      setTimeout(goInitial, 3500);
    } else {
      handledInitialRef.current = true;
    }

    // Intercept in-page anchor clicks (capture phase so we fire before Next.js)
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href === "#" || href.length < 2) return;
      const id = href.slice(1);
      if (!document.getElementById(id)) return;
      e.preventDefault();
      if (window.location.hash !== href) {
        history.pushState(null, "", href);
      }
      cancelRef.current?.();
      cancelRef.current = scrollToIdStable(id, reduced() ? "auto" : "smooth", 1500);
      // The skip link is a keyboard navigation control, not just a scroll shortcut.
      // Native anchor focus is suppressed by preventDefault(), so move it explicitly.
      if (id === "main") document.getElementById(id)?.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick, true);

    // Handle back/forward to a hash
    const onPop = () => {
      const id = currentHashId();
      if (id) {
        cancelRef.current?.();
        cancelRef.current = scrollToIdStable(id, "auto", 2000);
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    };
    window.addEventListener("popstate", onPop);

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      cancelRef.current?.();
    };
  }, []);

  return null;
}
