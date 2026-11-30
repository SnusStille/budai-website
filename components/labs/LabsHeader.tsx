"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useMemo, useRef } from "react";
import { Menu, Plus, Bell, Sparkles, MessageSquare } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import StilledevWordmark from "@/components/ui/StilledevWordmark";
import LangSwitcher from "@/components/ui/LangSwitcher";
import SwedishClock from "@/components/ui/SwedishClock";
import { useLabsTranslation } from "@/lib/labs/i18n";

interface LabsHeaderProps {
  onToggleHistory?: () => void;
  onNewChat?: () => void;
  onScrollToTop?: () => void;
  showHistoryButton?: boolean;
  scrolled?: boolean;
  scrollProgress?: number;
}

export default function LabsHeader({
  onToggleHistory,
  onNewChat,
  onScrollToTop,
  showHistoryButton = true,
  scrolled = false,
  scrollProgress = 0,
}: LabsHeaderProps) {
  const { lang } = useLang();
  const t = useLabsTranslation(lang);
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  const isSv = lang === "sv";
  const isOnLabs = /\/labs/.test(pathname);
  const isOnDeepLink = pathname.match(/\/(?:sv\/)?labs\/[a-f0-9-]+$/i);
  const labsHref = isSv ? "/sv/labs" : "/labs";
  const budaiHref = isSv ? "/sv" : "/";

  const handleBudaiClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => router.push(budaiHref), 240);
  };

  const handleLabsClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isOnLabs) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      onScrollToTop?.();
    }
  };

  // Measure BudAI/Labs button widths for the sliding indicator
  const [budaiRect, setBudaiRect] = useState<{ left: number; width: number } | null>(null);
  const [labsRect, setLabsRect] = useState<{ left: number; width: number } | null>(null);
  const switcherRef = useRef<HTMLElement | null>(null);
  const budaiBtnRef = useRef<HTMLAnchorElement | null>(null);
  const labsBtnRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const measure = () => {
      const sw = switcherRef.current;
      const bb = budaiBtnRef.current;
      const lb = labsBtnRef.current;
      if (!sw || !bb || !lb) return;
      const sr = sw.getBoundingClientRect();
      const br = bb.getBoundingClientRect();
      const lr = lb.getBoundingClientRect();
      setBudaiRect({ left: br.left - sr.left, width: br.width });
      setLabsRect({ left: lr.left - sr.left, width: lr.width });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const indicator = useMemo(() => {
    const r = isOnLabs ? labsRect : budaiRect;
    if (!r) return null;
    return (
      <span
        className="labs-switcher-indicator"
        style={{ left: r.left, width: r.width }}
        aria-hidden
      />
    );
  }, [isOnLabs, budaiRect, labsRect]);

  return (
    <header
      className={`labs-header ${scrolled ? "labs-scrolled" : ""} ${leaving ? "labs-header-leaving" : ""} labs-header-animate`}
      role="banner"
    >
      <div className={`labs-header-inner ${scrolled ? "scrolled" : ""}`}>
        <div
          className="labs-scroll-progress"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
          aria-hidden
        />

        {/* Left: wordmark + switcher */}
        <div className="labs-header-left">
          <Link
            href={budaiHref}
            className="labs-header-wordmark platform-wordmark"
            aria-label="Stilledev home"
            onClick={handleBudaiClick}
          >
            <StilledevWordmark size="sm" />
          </Link>

          <nav
            ref={switcherRef}
            className="labs-switcher"
            aria-label={isSv ? "Sidonavigering" : "Site navigation"}
          >
            {indicator}
            <Link
              ref={budaiBtnRef as unknown as React.Ref<HTMLAnchorElement>}
              href={budaiHref}
              className={`labs-switcher-btn ${!isOnLabs ? "labs-switcher-active" : ""}`}
              onClick={handleBudaiClick}
              aria-label="BudAI"
            >
              <Sparkles size={13} aria-hidden />
              <span>BudAI</span>
            </Link>
            <Link
              ref={labsBtnRef as unknown as React.Ref<HTMLAnchorElement>}
              href={labsHref}
              className={`labs-switcher-btn ${isOnLabs ? "labs-switcher-active" : ""}`}
              onClick={handleLabsClick}
              aria-label="Labs"
            >
              <MessageSquare size={12} aria-hidden />
              <span>Labs</span>
            </Link>
          </nav>
        </div>

        {/* Center: Swedish clock (shared) */}
        <div className="labs-header-center">
          <SwedishClock />
        </div>

        {/* Right: nav controls */}
        <div className="labs-header-right">
          {isOnDeepLink ? (
            <Link
              href={labsHref}
              className="platform-icon-btn"
              aria-label={t.nav.backToSite}
            >
              <Menu size={16} style={{ transform: "rotate(180deg)" }} aria-hidden />
            </Link>
          ) : showHistoryButton && onToggleHistory ? (
            <button
              type="button"
              onClick={onToggleHistory}
              className="platform-icon-btn"
              aria-label={t.nav.history}
            >
              <Menu size={16} />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("budai:whats-new"))}
            className="platform-icon-btn"
            aria-label={lang === "sv" ? "Vad är nytt" : "What's new"}
          >
            <Bell size={15} />
            <span className="icon-dot" aria-hidden />
          </button>

          {onNewChat && (
            <button
              type="button"
              onClick={onNewChat}
              className="platform-action-btn"
              aria-label={t.nav.newChat}
            >
              <Plus size={15} />
              <span className="hidden sm:inline">{t.nav.newChat}</span>
            </button>
          )}

          <LangSwitcher variant="dropdown" labsContext />
        </div>
      </div>
    </header>
  );
}
