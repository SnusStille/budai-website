"use client";

/**
 * ConceptWireframe — renders an ASCII/Unicode wireframe diagram in a styled
 * "terminal" panel. When BudAI includes a code-fence block with language
 * "wireframe" or "layout", this component displays it in a monospace panel
 * with scanline effects and a nice header showing it's a concept preview.
 *
 * Detected from markdown code blocks in the assistant response.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { LayoutGrid, Eye, EyeOff, Copy, Check } from "lucide-react";

interface Props {
  code: string;
  lang: "sv" | "en";
  title?: string;
}

export default function ConceptWireframe({ code, lang, title }: Props) {
  const [visible, setVisible] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch { /* ignore */ }
  };

  const panelTitle = title || (lang === "sv" ? "Konceptskiss" : "Concept sketch");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.36, 1] }}
      className="wireframe-panel"
    >
      <div className="wireframe-header">
        <div className="wireframe-header-left">
          <div className="wireframe-dots" aria-hidden>
            <span className="wireframe-dot wireframe-dot-red" />
            <span className="wireframe-dot wireframe-dot-yellow" />
            <span className="wireframe-dot wireframe-dot-green" />
          </div>
          <LayoutGrid size={12} aria-hidden className="wireframe-icon" />
          <span className="wireframe-title">{panelTitle}</span>
        </div>
        <div className="wireframe-header-actions">
          <button
            type="button"
            className="wireframe-action"
            onClick={() => setVisible(v => !v)}
            aria-label={visible ? (lang === "sv" ? "Dölj" : "Hide") : (lang === "sv" ? "Visa" : "Show")}
            title={visible ? (lang === "sv" ? "Dölj skiss" : "Hide sketch") : (lang === "sv" ? "Visa skiss" : "Show sketch")}
          >
            {visible ? <EyeOff size={12} /> : <Eye size={12} />}
          </button>
          <button
            type="button"
            className="wireframe-action"
            onClick={handleCopy}
            aria-label={lang === "sv" ? "Kopiera" : "Copy"}
            title={lang === "sv" ? "Kopiera text" : "Copy text"}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
          </button>
        </div>
      </div>
      {visible && (
        <div className="wireframe-body">
          <div className="wireframe-scanlines" aria-hidden />
          <pre className="wireframe-code">
            <code>{code}</code>
          </pre>
        </div>
      )}
      <div className="wireframe-footer">
        {lang === "sv"
          ? "Detta är en konceptuell skiss — inte en slutgiltig design."
          : "This is a conceptual sketch — not final design."}
      </div>
    </motion.div>
  );
}
