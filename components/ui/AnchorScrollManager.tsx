"use client";

/**
 * AnchorScrollManager — reliable in-page anchor navigation for the BudAI home.
 *
 * Problem: native #hash scroll fires before the cinematic intro finishes and
 * before hero/playground layout settles, landing the user at the wrong offset.
 *
 * Strategy:
 *  - Disable automatic scroll restoration while the intro is playing so the
 *    browser can't yank us to a wrong position.
 *  - On mount and on hashchange, if there's an in-page hash, wait for the intro
 *    to finish (or run immediately if already done), then scroll cleanly with
 *    the correct topbar offset.
 *  - Intercept clicks on in-page anchor links so we drive all scroll motion,
 *    never the browser. Update URL via pushState (no native jump).
 *  - Respect prefers-reduced-motion.
 */
import { useEffect, useRef } from "react";
import { subscribeIntro, isIntroDone } from "@/components/effects/introState";

const TOPBAR_OFFSET = 76; // 56px topbar + 20px breathing room

function scrollToId(id: string, behavior: ScrollBehavior) {
  const el = document.getElementById(id);
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const y = Math.max(0, window.scrollY + r.top - TOPBAR_OFFSET);
  window.scrollTo({ top: y, behavior });
  // Move focus for accessibility without triggering scroll
  const prevTabIndex = el.getAttribute("tabindex");
  el.setAttribute("tabindex", "-1");
  (el as HTMLElement).focus({ preventScroll: true });
  if (prevTabIndex === null) el.removeAttribute("tabindex");
  return true;
}

function currentHashId(): string | null {
  const h = window.location.hash;
  if (!h || h.length < 2) return null;
  return h.slice(1);
}

export default function AnchorScrollManager() {
  const handledInitialRef = useRef(false);

  useEffect(() => {
    // Disable automatic browser scroll restoration while we're managing it.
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

    const go = (behavior: ScrollBehavior) => {
      const id = currentHashId();
      if (id) {
        // Double rAF so rendering/layout settles
        requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(id, behavior)));
      }
    };

    // Initial scroll
    if (!handledInitialRef.current && currentHashId()) {
      handledInitialRef.current = true;
      const behavior = reduced() ? "auto" : "smooth";
      if (isIntroDone()) {
        setTimeout(() => go(behavior), 30);
      } else {
        // Wait for cinematic intro to finish, then scroll
        const unsub = subscribeIntro(() => {
          setTimeout(() => go(behavior), 150);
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
      scrollToId(id, reduced() ? "auto" : "smooth");
    };
    document.addEventListener("click", onClick, true);

    // Handle back/forward to a hash
    const onPop = () => {
      const id = currentHashId();
      if (id) requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(id, "auto")));
    };
    window.addEventListener("popstate", onPop);

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  return null;
}
