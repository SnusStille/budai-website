"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X } from "lucide-react";
import Link from "next/link";
import { useLang } from "./LanguageContext";
import {
  CONSENT_SETTINGS_EVENT,
  readConsent,
  writeConsent,
  type ConsentChoice,
} from "@/lib/consent";

/**
 * Compact bottom cookie bar — never a full-screen overlay.
 * The choice is written to the shared consent store, which also decides
 * whether Vercel Analytics is allowed to load.
 */
export default function CookieConsent({ forceDocumentNavigation = false }: { forceDocumentNavigation?: boolean } = {}) {
  const [visible, setVisible] = useState(false);
  const [requested, setRequested] = useState(false);
  const pathname = usePathname();
  const { t, lang } = useLang();
  const isAdminPage = pathname?.startsWith("/admin") ?? false;

  useEffect(() => {
    const current = readConsent();
    if (current || isAdminPage) return;
    const timer = window.setTimeout(() => setVisible(true), 2200);
    return () => window.clearTimeout(timer);
  }, [isAdminPage]);


  // The Cookie Policy page provides a durable route to change or withdraw consent.
  useEffect(() => {
    const reopen = () => {
      setRequested(true);
      setVisible(true);
    };
    window.addEventListener(CONSENT_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_SETTINGS_EVENT, reopen);
  }, []);

  const save = (nextChoice: ConsentChoice) => {
    writeConsent(nextChoice);
    setVisible(false);
    setRequested(false);
  };

  return (
    <>
      <AnimatePresence>
      {visible && !isAdminPage && (
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`cookie-consent-banner fixed bottom-4 left-3 right-3 z-[55] mx-auto w-auto max-w-md ${forceDocumentNavigation ? "phone-cookie-dialog" : ""}`}
          data-cookie-requested={requested || undefined}
          role="dialog"
          aria-label={t.cookie.title}
        >
          <div className="rounded-2xl border border-white/[0.09] bg-[#08111a]/95 px-4 py-3.5 shadow-[0_18px_60px_rgba(0,0,0,0.5)] backdrop-blur-2xl flex items-start gap-3">
            <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent-cyan/15 bg-accent-cyan/[0.07] sm:flex">
              <Cookie className="h-4 w-4 text-accent-cyan" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-semibold tracking-[-0.01em] text-white">{t.cookie.title}</p>
                <button
                  type="button"
                  onClick={() => save("declined")}
                  className="-mr-1 -mt-1 grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-white/5 hover:text-white"
                  aria-label={lang === "sv" ? "Stäng" : "Close"}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#9fb0ba]">
                {t.cookie.text}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => save("accepted")}
                  className="min-h-9 rounded-lg bg-[#b8e8ed] px-3.5 text-[11px] font-bold text-[#061319] transition-colors hover:bg-[#d5f6f7]"
                >
                  {t.cookie.accept}
                </button>
                <button
                  type="button"
                  onClick={() => save("declined")}
                  className="min-h-9 rounded-lg border border-white/10 px-3.5 text-[11px] font-medium text-[#b6c5cc] transition-colors hover:border-white/20 hover:text-white"
                >
                  {t.cookie.decline}
                </button>
                {forceDocumentNavigation ? (
                  /* eslint-disable-next-line @next/next/no-html-link-for-pages -- The phone shell must re-evaluate on document navigation. */
                  <a href="/legal/cookies" className="text-[11px] text-accent-cyan hover:text-white ml-auto">{lang === "sv" ? "Mer" : "More"}</a>
                ) : (
                  <Link href="/legal/cookies" className="text-[11px] text-accent-cyan hover:text-white ml-auto">{lang === "sv" ? "Mer" : "More"}</Link>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </>
  );
}
