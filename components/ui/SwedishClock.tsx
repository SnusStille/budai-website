"use client";

/**
 * SwedishClock — tiny monospace "SWE · hh:mm" pill that lives in the center
 * of the shared top bar. Cyan dot that subtly pulses. Ticks every 30s.
 * Renders nothing during SSR / until first client effect to avoid hydration mismatch.
 *
 * Shared between BudAI (site navbar) and Stilledev.Labs (labs header).
 */
import { useEffect, useState } from "react";

interface Props {
  compact?: boolean; // hide label on very small screens
  className?: string;
}

export default function SwedishClock({ compact = false, className = "" }: Props) {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      // Swedish time = CET/CEST — this simple offset matches the rest of the site
      const se = new Date(d.getTime() + (60 + d.getTimezoneOffset()) * 60000);
      const h = String(se.getHours()).padStart(2, "0");
      const m = String(se.getMinutes()).padStart(2, "0");
      setTime(`${h}:${m}`);
    };
    fmt();
    const id = setInterval(fmt, 30000); // tick every 30s is enough for a clock in the header
    return () => clearInterval(id);
  }, []);

  if (!time) {
    // Reserve space on first paint to avoid layout shift
    return (
      <div className={`swedish-clock swedish-clock-placeholder ${className}`} aria-hidden>
        <span className="swedish-clock-label">SWE</span>
        <span className="swedish-clock-time">--:--</span>
      </div>
    );
  }

  return (
    <div
      className={`swedish-clock ${className}`}
      role="timer"
      aria-live="off"
      aria-label={`Swedish time ${time}`}
      title={`Swedish time · ${time}`}
    >
      <span className="swedish-clock-dot" aria-hidden />
      <span className={`swedish-clock-label ${compact ? "hidden sm:inline" : ""}`}>SWE</span>
      <span className="swedish-clock-time">{time}</span>
    </div>
  );
}
