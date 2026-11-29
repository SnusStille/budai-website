"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, Plus, Bell, Sparkles, MessageSquare, Trash2 } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import StilledevWordmark from "@/components/ui/StilledevWordmark";
import LangSwitcher from "@/components/ui/LangSwitcher";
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

  return (
    <header
      className={`labs-header ${scrolled ? "labs-scrolled" : ""} ${leaving ? "labs-header-leaving" : ""} labs-header-animate`}
      role="banner"
    >
      <div
        className="labs-scroll-progress"
        style={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
        aria-hidden
      />
      <div className="labs-header-inner">
        {/* Left: wordmark + BudAI/Labs switcher */}
        <div className="labs-header-left">
          <Link
            href={budaiHref}
            className="labs-header-wordmark"
            aria-label="Stilledev home"
            onClick={handleBudaiClick}
          >
              <StilledevWordmark size="sm" />
          </Link>

          {/* BudAI / Labs segmented switcher */}
          <nav className="labs-switcher" aria-label={isSv ? "Sidonavigering" : "Site navigation"}>
            <Link
              href={budaiHref}
              className={`labs-switcher-btn ${!isOnLabs ? "labs-switcher-active" : ""}`}
              onClick={handleBudaiClick}
              aria-label="BudAI"
            >
              <Sparkles size={13} aria-hidden />
              <span>BudAI</span>
            </Link>
            <Link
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

        {/* Center: Swedish time */}
        <div className="labs-header-center">
          <SwedishClock />
        </div>

        {/* Right: nav controls */}
        <div className="labs-header-right">
          {/* History / back */}
          {isOnDeepLink ? (
            <Link
              href={labsHref}
              className="labs-header-icon-btn"
              aria-label={t.nav.backToSite}
            >
              <Menu size={16} style={{ transform: "rotate(180deg)" }} aria-hidden />
            </Link>
          ) : showHistoryButton && onToggleHistory ? (
            <button
              type="button"
              onClick={onToggleHistory}
              className="labs-header-icon-btn"
              aria-label={t.nav.history}
            >
              <Menu size={16} />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("budai:whats-new"))}
            className="labs-header-bell-btn"
            aria-label={lang === "sv" ? "Vad är nytt" : "What's new"}
          >
            <Bell size={15} />
            <span className="labs-header-bell-dot" aria-hidden />
          </button>

          {onNewChat && (
            <button
              type="button"
              onClick={onNewChat}
              className="labs-header-action-btn"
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

/** Small Swedish time display in the header (monospace, subtle). */
function SwedishClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      const se = new Date(d.getTime() + (60 + d.getTimezoneOffset()) * 60000);
      setTime(`${String(se.getHours()).padStart(2, "0")}:${String(se.getMinutes()).padStart(2, "0")}`);
    };
    fmt();
    const id = setInterval(fmt, 30000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="labs-header-clock" aria-label="Swedish time">
      <span className="labs-header-clock-label">SWE</span>
      <span className="labs-header-clock-time">{time}</span>
    </div>
  );
}
