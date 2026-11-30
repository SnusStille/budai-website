"use client";

/**
 * SlidingIndicator — a pill that slides between nav items to indicate hover/active.
 * Renders a <span className="platform-nav-indicator"> (or custom) inside a parent
 * `.platform-nav-group` and measures children that match itemSelector.
 *
 * On mousemove it follows the hovered item. On mouseleave it snaps to the active item.
 */
import { useEffect, useRef, useState } from "react";

interface Props {
  itemSelector?: string;
  activeClass?: string;
  indicatorClass?: string;
}

export default function SlidingIndicator({
  itemSelector = ".platform-nav-link, .labs-switcher-btn",
  activeClass = "active",
  indicatorClass = "",
}: Props) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);

  useEffect(() => {
    const ind = spanRef.current;
    if (!ind) return;
    const parent = ind.parentElement;
    if (!parent) return;

    const move = (el: Element | null) => {
      if (!el) return;
      const pr = parent.getBoundingClientRect();
      const cr = el.getBoundingClientRect();
      ind.style.left = `${cr.left - pr.left}px`;
      ind.style.width = `${cr.width}px`;
    };

    const findActive = () =>
      Array.from(parent.querySelectorAll<HTMLElement>(itemSelector)).find((el) =>
        el.classList.contains(activeClass)
      ) || null;

    // Initial position = active
    const rafId = requestAnimationFrame(() => move(findActive()));

    const onOver = (e: MouseEvent) => {
      const target = (e.target as Element).closest<HTMLElement>(itemSelector);
      if (target && parent.contains(target)) {
        setHoverId(target.getAttribute("data-key") || "hover");
        ind.classList.add("is-hover");
        ind.classList.remove("is-active");
        move(target);
      }
    };
    const onOut = () => {
      setHoverId(null);
      ind.classList.remove("is-hover");
      ind.classList.add("is-active");
      move(findActive());
    };

    parent.addEventListener("mouseover", onOver);
    parent.addEventListener("mouseleave", onOut);

    // Remeasure on resize
    const onResize = () => move(findActive());
    window.addEventListener("resize", onResize);

    // Watch for active class changes (for SPA navigation)
    const mo = new MutationObserver(() => {
      if (!hoverId) move(findActive());
    });
    mo.observe(parent, { subtree: true, attributes: true, attributeFilter: ["class", "aria-current"] });

    return () => {
      cancelAnimationFrame(rafId);
      parent.removeEventListener("mouseover", onOver);
      parent.removeEventListener("mouseleave", onOut);
      window.removeEventListener("resize", onResize);
      mo.disconnect();
    };
  }, [itemSelector, activeClass, hoverId]);

  return (
    <span
      ref={spanRef}
      className={`platform-nav-indicator is-active ${indicatorClass}`}
      aria-hidden
    />
  );
}
