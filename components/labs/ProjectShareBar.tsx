"use client";

/**
 * ProjectShareBar — shows when a conversation is saved (has conversationId).
 * Provides:
 *   1. "Copy share link" button that copies the /labs/[id] URL to clipboard
 *   2. Status indicator "Saved" with subtle check animation
 *   3. Optional: link to /api/labs/export/[id]/brief for a printable summary
 *
 * Small, unobtrusive, appears in the action bar after the first message.
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2, Check, Download, Share2 } from "lucide-react";

export default function ProjectShareBar({
  conversationId,
  lang,
}: {
  conversationId: string | null;
  lang: "sv" | "en";
}) {
  const isSv = lang === "sv";
  const [copied, setCopied] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  // Flash the "Saved" state whenever conversationId transitions from null→set
  useEffect(() => {
    if (conversationId) {
      setJustSaved(true);
      const t = setTimeout(() => setJustSaved(false), 2500);
      return () => clearTimeout(t);
    }
  }, [conversationId]);

  if (!conversationId) return null;

  const shareUrl = `${window.location.origin}${isSv ? "/sv/labs/" : "/labs/"}${conversationId}`;
  const exportUrl = `/api/labs/export/${conversationId}/brief`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="share-bar"
    >
      <AnimatePresence mode="wait">
        {justSaved ? (
          <motion.span
            key="saved"
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="share-status share-saved"
          >
            <Check size={11} aria-hidden /> {isSv ? "Sparat" : "Saved"}
          </motion.span>
        ) : (
          <span key="idle" className="share-status share-idle">
            <Share2 size={10} aria-hidden /> {isSv ? "Projekt sparat" : "Project saved"}
          </span>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={copyLink}
        className={`share-btn ${copied ? "share-copied" : ""}`}
        title={isSv ? "Kopiera delbar länk" : "Copy share link"}
      >
        <AnimatePresence mode="wait">
          {copied ? (
            <motion.span key="c" initial={{ scale: 0.7 }} animate={{ scale: 1 }} exit={{ scale: 0.7 }}>
              <Check size={12} aria-hidden /> {isSv ? "Kopierad!" : "Copied!"}
            </motion.span>
          ) : (
            <motion.span key="l" initial={{ scale: 0.7 }} animate={{ scale: 1 }} exit={{ scale: 0.7 }}>
              <Link2 size={12} aria-hidden /> {isSv ? "Dela länk" : "Share link"}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <a href={exportUrl} className="share-btn share-btn-ghost" title={isSv ? "Ladda ner sammanfattning" : "Download summary"}>
        <Download size={12} aria-hidden />
      </a>
    </motion.div>
  );
}
