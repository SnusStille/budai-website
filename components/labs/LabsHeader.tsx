"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Plus, Bell, Sparkles, MessageSquare, ArrowLeft, Mail } from "lucide-react";
import { CONTACT_MAILTO } from "@/lib/contact";
import { useLang } from "@/components/ui/LanguageContext";
import StilledevWordmark from "@/components/ui/StilledevWordmark";
import LangSwitcher from "@/components/ui/LangSwitcher";
import SwedishClock from "@/components/ui/SwedishClock";
import SlidingIndicator from "@/components/ui/SlidingIndicator";
import MagneticButton from "@/components/ui/MagneticButton";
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
  const isOnLabsHome = pathname === "/labs" || pathname === "/sv/labs";
  const isOnDeepLink = pathname.match(/^\/(?:sv\/)?labs\/(?:[a-f0-9-]+|work\/[^/]+)$/i);
  const labsHref = isSv ? "/sv/labs" : "/labs";
  const budaiHref = isSv ? "/sv" : "/";

  const handleBudaiClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => router.push(budaiHref), 240);
  };

  const handleLabsClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isOnLabsHome) {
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
      <div className={`labs-header-inner ${scrolled ? "scrolled" : ""}`}>
        <div
          className="labs-scroll-progress"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
          aria-hidden
        />

        {/* Left: wordmark + BudAI/Labs switcher */}
        <div className="labs-header-left">
          <Link
            href={budaiHref}
            className="platform-wordmark"
            aria-label="Stilledev home"
            onClick={handleBudaiClick}
          >
            <StilledevWordmark size="sm" />
          </Link>

          <nav
            className="labs-switcher"
            aria-label={isSv ? "Sidonavigering" : "Site navigation"}
          >
            <SlidingIndicator
              itemSelector=".labs-switcher-btn"
              activeClass="labs-switcher-active"
              indicatorClass="labs-switcher-indicator"
            />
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

        {/* Center: studio navigation and a quiet local-time detail. */}
        <div className="labs-header-center">
          <nav className="labs-header-nav" aria-label={isSv ? "Studionavigering" : "Studio navigation"}>
            <Link href={`${labsHref}#work`} aria-current={pathname.includes("/labs/work/") ? "page" : undefined}>
              {t.nav.work}
            </Link>
            <Link href={`${labsHref}#labs-composer`}>
              {t.nav.startProject}
            </Link>
          </nav>
          <SwedishClock compact />
        </div>

        {/* Right: nav controls */}
        <div className="labs-header-right">
          <a href={CONTACT_MAILTO} className="platform-contact-link labs-header-contact" aria-label="Email Stilledev at info@stilledev.se">
            <Mail size={14} aria-hidden="true" /><span>info@stilledev.se</span>
          </a>
          {isOnDeepLink ? (
            <Link href={labsHref} className="platform-icon-btn" aria-label={t.nav.backToSite}>
              <ArrowLeft size={16} aria-hidden />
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
            <MagneticButton strength={5} radius={60}>
              <button
                type="button"
                onClick={onNewChat}
                className="platform-action-btn"
                aria-label={t.nav.newChat}
              >
                <Plus size={15} />
                <span className="hidden sm:inline">{t.nav.newChat}</span>
              </button>
            </MagneticButton>
          )}

          <LangSwitcher variant="dropdown" labsContext />
        </div>
      </div>
    </header>
  );
}
