"use client";

/**
 * KeyboardHints — shows a small "?" hint in the bottom-right of the composer,
 * and a popover with all available keyboard shortcuts when clicked or when
 * user presses ? or Cmd+/ .
 *
 * Shortcuts surfaced:
 *   - Enter           → send
 *   - Shift+Enter     → new line
 *   - ⌘/Ctrl + ↑      → edit last message
 *   - Escape          → close popover / stop streaming
 *   - ? or Cmd+/      → open this help
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, X, CornerDownLeft, ArrowUp, CornerDownRight, Command, Circle } from "lucide-react";

interface Shortcut {
  keys: React.ReactNode;
  actionSv: string;
  actionEn: string;
}

const isMac = typeof navigator !== "undefined" ? /Mac|iPhone|iPad/.test(navigator.platform) : false;
const MOD = isMac ? <Command size={10} /> : "Ctrl";

export default function KeyboardHints({ lang, onStopStreaming }: { lang: "sv" | "en"; onStopStreaming?: () => void }) {
  const isSv = lang === "sv";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "?" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
        e.preventDefault();
        setOpen((o) => !o);
      } else if ((e.metaKey || e.ctrlKey) && e.key === "/") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const shortcuts: Shortcut[] = [
    {
      keys: <><kbd className="kh-k"><CornerDownLeft size={10} /></kbd></>,
      actionSv: "Skicka meddelande",
      actionEn: "Send message",
    },
    {
      keys: <><kbd className="kh-k">⇧</kbd><kbd className="kh-k"><CornerDownLeft size={10} /></kbd></>,
      actionSv: "Ny rad",
      actionEn: "New line",
    },
    {
      keys: <><kbd className="kh-k">{MOD}</kbd><kbd className="kh-k"><ArrowUp size={10} /></kbd></>,
      actionSv: "Redigera senaste meddelandet",
      actionEn: "Edit last message",
    },
    {
      keys: <kbd className="kh-k">Esc</kbd>,
      actionSv: "Avbryt / stäng",
      actionEn: "Cancel / close",
    },
    {
      keys: <><kbd className="kh-k">{MOD}</kbd><kbd className="kh-k">/</kbd></>,
      actionSv: "Visa denna hjälp",
      actionEn: "Show this help",
    },
  ];

  return (
    <div className="kh-wrap">
      <button
        type="button"
        className={`kh-trigger ${open ? "kh-trigger-open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={isSv ? "Tangentbordsgenvägar" : "Keyboard shortcuts"}
        title={isSv ? "Tangentbordsgenvägar (?)" : "Keyboard shortcuts (?)"}
      >
        <HelpCircle size={14} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="kh-popover"
          >
            <div className="kh-popover-head">
              <span>{isSv ? "Tangentbordsgenvägar" : "Keyboard shortcuts"}</span>
              <button type="button" className="kh-close" onClick={() => setOpen(false)} aria-label={isSv ? "Stäng" : "Close"}>
                <X size={12} aria-hidden />
              </button>
            </div>
            <ul className="kh-list">
              {shortcuts.map((s, i) => (
                <li key={i}>
                  <span className="kh-keys">{s.keys}</span>
                  <span className="kh-action">{isSv ? s.actionSv : s.actionEn}</span>
                </li>
              ))}
            </ul>
            <p className="kh-foot">
              {isSv ? "Tryck ? eller ⌘+/" : "Press ? or ⌘+/"}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
