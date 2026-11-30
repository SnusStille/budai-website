"use client";

/**
 * AnchorScrollManager — reliable in-page anchor navigation for the BudAI home.
 *
 * Problem: native #hash scroll fires before the cinematic intro finishes and
 * before hero/playground layout settles (negative margins, transforms,
 * animation states all shift positions post-hydration).
 *
 * Strategy:
 *  - Disable automatic scroll restoration so the browser can't pre-empt us.
 *  - Intercept clicks on in-page anchors and drive the scroll ourselves.
 *  - For the initial hash scroll: wait for intro to finish, then measure and
 *    scroll in a tight rAF loop until the element's getBoundingClientRect
 *    stabilizes (i.e. post-hydration transforms/margins have settled).
 *  - Account for floating topbar with TOPBAR_OFFSET.
 *  - Handle back/forward (popstate).
 *  - Respect prefers-reduced-motion.
 */
import { useEffect, useRef } from "react";
import { subscribeIntro, isIntroDone } from "@/components/effects/introState";

const TOPBAR_OFFSET = 76;

function scrollToId(id: string, behavior: ScrollBehavior) {
  const el = document.getElementById(id);
  if (!el) return false;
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

/** Scroll to target and keep re-checking position until it stabilizes or we time out.
 *  Needed because the playground has a -110svh negative margin and transforms that
 *  are applied post-hydration. */
function scrollToIdStable(id: string, behavior: ScrollBehavior) {
  let tries = 0;
  let lastY = -1;
  const attempt = () => {
    const el = document.getElementById(id);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const y = Math.max(0, window.scrollY + r.top - TOPBAR_OFFSET);
    // On first try, do smooth scroll; subsequent tries just correct if it drifted.
    if (tries === 0) {
      window.scrollTo({ top: y, behavior });
    } else if (Math.abs(y - window.scrollY) > 8 && Math.abs(y - lastY) > 2) {
      // Position moved — correct it
      window.scrollTo({ top: y, behavior: "auto" });
    } else {
      return; // stable
    }
    lastY = y;
    tries++;
    if (tries < 20) {
      requestAnimationFrame(attempt);
    }
  };
  requestAnimationFrame(attempt);
}

export default function AnchorScrollManager() {
  const handledInitialRef = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in history) {
      const prev = history.scrollRestoration;
      history.scrollRestoration = "manual";
      return () => {
        history.scrollRestoration = prev;
      };
    }
  }, []);

  useEffect(() => {
    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const goInitial = () => {
      if (handledInitialRef.current) return;
      handledInitialRef.current = true;
      const id = currentHashId();
      if (!id) return;
      const behavior = reduced() ? "auto" : "smooth";
      // Multiple attempts: immediately, after a tick, after delays to catch layout shifts
      const doScroll = () => scrollToIdStable(id, behavior);
      requestAnimationFrame(doScroll);
      setTimeout(doScroll, 100);
      setTimeout(doScroll, 400);
      setTimeout(doScroll, 900);
      setTimeout(doScroll, 1500);
    };

    if (!handledInitialRef.current && currentHashId()) {
      // Wait for intro to finish before scrolling
      if (isIntroDone()) {
        goInitial();
      } else {
        const unsub = subscribeIntro(() => {
          setTimeout(goInitial, 200);
          unsub();
        });
        return unsub;
      }
    } else {
      handledInitialRef.current = true;
    }

    // Intercept in-page anchor clicks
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
      scrollToIdStable(id, reduced() ? "auto" : "smooth");
    };
    document.addEventListener("click", onClick, true);

    // Handle back/forward to a hash
    const onPop = () => {
      const id = currentHashId();
      if (id) {
        requestAnimationFrame(() => {
          setTimeout(() => scrollToIdStable(id, "auto"), 50);
        });
      }
    };
    window.addEventListener("popstate", onPop);

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  return null;
}
