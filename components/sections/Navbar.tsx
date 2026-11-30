"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, MessageSquare, Sparkles, Bell, ArrowUpRight } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import StilledevWordmark from "@/components/ui/StilledevWordmark";
import LangSwitcher from "@/components/ui/LangSwitcher";
import SwedishClock from "@/components/ui/SwedishClock";
import SlidingIndicator from "@/components/ui/SlidingIndicator";
import MagneticButton from "@/components/ui/MagneticButton";
import { subscribeJourney } from "@/lib/experience/scroll";

export default function Navbar() {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setBusy(!!(e as CustomEvent<boolean>).detail);
    window.addEventListener("budai:busy", on);
    return () => window.removeEventListener("budai:busy", on);
  }, []);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const { lang, t } = useLang();
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const mobileMenu = useRef<HTMLDivElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => subscribeJourney((frame) => {
    setScrolled(frame.y > 40);
    setActive(frame.active);
  }), []);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const total = h.scrollHeight - h.clientHeight;
      const y = window.scrollY;
      setScrollProgress(total > 0 ? Math.min(100, (y / total) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Close menu on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Focus trap / close for mobile menu
  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuToggle.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const links = [
    { label: t.nav.playground, href: "#playground", id: "playground" },
    { label: t.nav.capabilities, href: "#capabilities", id: "capabilities" },
    { label: lang === "sv" ? "Byggaren" : "Builder", href: "#about", id: "about" },
    { label: t.nav.roadmap, href: "#roadmap", id: "roadmap" },
  ];
  const labsHref = lang === "sv" ? "/sv/labs" : "/labs";
  const isOnBudai = !/\/labs/.test(pathname);

  const isLinkActive = (id: string) => active === id;

  const closeAll = () => {
    setMenuOpen(false);
    setMobileOpen(false);
  };

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.36, 1] }}
        className="platform-topbar"
        aria-label="Main navigation"
      >
        <div className={`platform-topbar-inner ${scrolled ? "scrolled" : ""}`}>
          <div
            className="labs-scroll-progress"
            style={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
            aria-hidden
          />

          {/* LEFT: 2 items (wordmark + switcher) */}
          <div className="platform-topbar-left">
            <Link
              href={lang === "sv" ? "/sv" : "/"}
              data-budai-logo
              className="platform-wordmark"
              aria-label="Stilledev — BudAI home"
              onClick={(e) => {
                const p = lang === "sv" ? "/sv" : "/";
                if (window.location.pathname === p) {
                  e.preventDefault();
                  if (window.scrollY > 300) window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
                }
                (e.currentTarget as HTMLElement).blur();
                window.dispatchEvent(new CustomEvent("budai:logo-click", { detail: { el: e.currentTarget } }));
                closeAll();
              }}
            >
              <StilledevWordmark size="sm" />
              {busy && <span className="platform-busy-dot" aria-label="Thinking" />}
            </Link>

            <nav
              className="labs-switcher"
              aria-label={lang === "sv" ? "Sidonavigering" : "Site navigation"}
            >
              <SlidingIndicator
                itemSelector=".labs-switcher-btn"
                activeClass="labs-switcher-active"
                indicatorClass="labs-switcher-indicator"
              />
              <Link
                href={lang === "sv" ? "/sv" : "/"}
                className={`labs-switcher-btn ${isOnBudai ? "labs-switcher-active" : ""}`}
                aria-label="BudAI"
              >
                <Sparkles size={13} aria-hidden />
                <span>BudAI</span>
              </Link>
              <Link
                href={labsHref}
                className={`labs-switcher-btn ${!isOnBudai ? "labs-switcher-active" : ""}`}
                aria-label="Labs"
              >
                <MessageSquare size={12} aria-hidden />
                <span>Labs</span>
              </Link>
            </nav>
          </div>

          {/* CENTER: Swedish clock, absolutely positioned for true visual center */}
          <div className="platform-topbar-center">
            <SwedishClock className="hidden sm:inline-flex" />
          </div>

          {/* RIGHT: 2 items (menu button + primary CTA) */}
          <div className="platform-topbar-right">
            {/* Desktop: menu dropdown */}
            <div className="relative hidden sm:block" ref={menuRef}>
              <button
                ref={menuBtnRef}
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="platform-icon-btn"
                aria-label={lang === "sv" ? "Meny" : "Menu"}
                aria-expanded={menuOpen}
                aria-haspopup="true"
              >
                {menuOpen ? <X size={17} /> : <Menu size={17} />}
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.36, 1] }}
                    className="platform-dropdown"
                    role="menu"
                  >
                    {/* Section links */}
                    <div className="platform-dropdown-group" role="group">
                      {links.map((l) => (
                        <a
                          key={l.href}
                          href={l.href}
                          role="menuitem"
                          onClick={closeAll}
                          className={`platform-dropdown-item ${isLinkActive(l.id) ? "active" : ""}`}
                        >
                          {l.label}
                        </a>
                      ))}
                    </div>
                    <div className="platform-dropdown-sep" />
                    {/* Secondary items */}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        window.dispatchEvent(new Event("budai:whats-new"));
                        closeAll();
                      }}
                      className="platform-dropdown-item"
                    >
                      <Bell size={14} aria-hidden />
                      <span>{lang === "sv" ? "Vad är nytt" : "What's new"}</span>
                    </button>
                    <LangSwitcher variant="dropdown" inMenu />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <MagneticButton strength={5} radius={60}>
              <a href="#waitlist" className="btn-primary hidden sm:inline-flex" onClick={closeAll}>
                <span>{t.nav.requestAccess}</span>
              </a>
            </MagneticButton>

            {/* Mobile: hamburger */}
            <button
              ref={menuToggle}
              aria-controls="mobile-navigation"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="platform-icon-btn sm:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[55] sm:hidden"
          >
            <div
              className="absolute inset-0 bg-[#020205]/85 backdrop-blur-2xl"
              onClick={() => setMobileOpen(false)}
            />
            <div ref={mobileMenu} id="mobile-navigation" role="navigation" aria-label="Mobile navigation" className="relative pt-24 px-6 flex flex-col gap-1 max-h-screen overflow-y-auto pb-10">
              {links.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.08 + i * 0.05, ease: [0.16, 1, 0.36, 1] }}
                  onClick={() => setMobileOpen(false)}
                  className={`mobile-nav-link ${isLinkActive(l.id) ? "active" : ""}`}
                >
                  {l.label}
                </motion.a>
              ))}
              <div className="mobile-nav-sep" />
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new Event("budai:whats-new"));
                  setMobileOpen(false);
                }}
                className="mobile-nav-link"
              >
                <Bell size={16} aria-hidden />
                <span>{lang === "sv" ? "Vad är nytt" : "What's new"}</span>
              </button>
              <LangSwitcher variant="dropdown" />
              <a href="#waitlist" onClick={() => setMobileOpen(false)} className="btn-primary mt-3 justify-center">
                {t.nav.requestAccess}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
