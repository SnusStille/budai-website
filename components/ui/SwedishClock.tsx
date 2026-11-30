"use client";

/**
 * SwedishClock — tiny monospace time pill that lives dead-center in the topbar.
 *
 * - Uses Intl.DateTimeFormat with timeZone "Europe/Stockholm" (handles CET/CEST DST automatically)
 * - Ticks exactly on minute boundaries to avoid unnecessary renders
 * - Renders a placeholder during SSR to prevent hydration mismatch and layout shift
 * - Shared verbatim between BudAI (site navbar) and Stilledev.Labs (labs header)
 */
import { useEffect, useState } from "react";

interface Props {
  compact?: boolean; // hide "SWE" label on very small screens
  className?: string;
}

function formatSwedishTime(now: Date): string {
  // Europe/Stockholm handles CET (UTC+1) and CEST (UTC+2) automatically
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
}

export default function SwedishClock({ compact = false, className = "" }: Props) {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    let rafId: number | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const tick = () => {
      setTime(formatSwedishTime(new Date()));
      // Align the next tick to the next minute boundary (sub-second accuracy, no drift)
      const now = new Date();
      const msUntilNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
      timeoutId = setTimeout(tick, msUntilNextMinute);
    };

    // First paint
    tick();

    // Also re-sync when the tab regains focus (covers sleep / timezone change)
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Always render a structural element (same DOM shape hydrated vs not) to avoid shift
  return (
    <div
      className={`swedish-clock ${className}`}
      role="timer"
      aria-live="off"
      aria-label={`Svensk tid ${time || "--:--"}`}
      title={`Svensk tid · ${time || "--:--"}`}
    >
      <span className="swedish-clock-dot" aria-hidden />
      <span className={`swedish-clock-label ${compact ? "hidden sm:inline" : ""}`}>SWE</span>
      <span className="swedish-clock-time">{time || "--:--"}</span>
    </div>
  );
}
