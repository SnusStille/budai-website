"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, MessageSquare, Sparkles, Bell } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import StilledevWordmark from "@/components/ui/StilledevWordmark";
import LangSwitcher from "@/components/ui/LangSwitcher";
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
  const [active, setActive] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const { lang, t } = useLang();
  const pathname = usePathname();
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

  const closeAll = () => setMobileOpen(false);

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

  // 2+2 nav split for symmetric placement in the 1fr side columns
  const linksLeft = [
    { label: t.nav.playground, href: "#playground", id: "playground" },
    { label: t.nav.capabilities, href: "#capabilities", id: "capabilities" },
  ];
  const linksRight = [
    { label: lang === "sv" ? "Byggaren" : "Builder", href: "#about", id: "about" },
    { label: t.nav.roadmap, href: "#roadmap", id: "roadmap" },
  ];
  const allLinks = [...linksLeft, ...linksRight];
  const labsHref = lang === "sv" ? "/sv/labs" : "/labs";
  const isOnBudai = !/\/labs/.test(pathname);

  const isLinkActive = (id: string) => active === id;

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

          {/* LEFT 1fr column: wordmark + switcher + 2 nav links pushed flush-right
              against the center of the page. Because this column is 1fr and the
              right column is 1fr, the right edge of this column IS the page's
              visual center line. */}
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

            {/* Left 2 nav links: pushed flush to the center with margin-left:auto */}
            <nav className="platform-nav-group hidden md:flex" aria-label="Primary navigation (left)">
              <SlidingIndicator itemSelector=".platform-nav-link" activeClass="active" />
              {linksLeft.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={closeAll}
                  aria-current={isLinkActive(l.id) ? "location" : undefined}
                  className={`platform-nav-link ${isLinkActive(l.id) ? "active" : ""}`}
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </div>

          {/* CENTER auto column: intentionally empty. The boundary between the
              two 1fr side columns is the page's true visual center, and that is
              where the left/right nav pairs meet. */}
          <div className="platform-topbar-center" aria-hidden />

          {/* RIGHT 1fr column: 2 nav links flush-left (at center), then a spacer
              pushes bell/lang/CTA to the far right. */}
          <div className="platform-topbar-right">
            {/* Right 2 nav links: sit flush against the center */}
            <nav className="platform-nav-group hidden md:flex" aria-label="Primary navigation (right)">
              <SlidingIndicator itemSelector=".platform-nav-link" activeClass="active" />
              {linksRight.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={closeAll}
                  aria-current={isLinkActive(l.id) ? "location" : undefined}
                  className={`platform-nav-link ${isLinkActive(l.id) ? "active" : ""}`}
                >
                  {l.label}
                </a>
              ))}
            </nav>

            {/* Flexible spacer: pushes bell/lang/CTA to the right edge while
                letting the nav links stay flush against center */}
            <span className="platform-topbar-right-spacer" aria-hidden />

            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("budai:whats-new"))}
              aria-label={lang === "sv" ? "Vad är nytt" : "What's new"}
              className="platform-icon-btn hidden sm:inline-flex"
            >
              <Bell size={15} />
              <span className="icon-dot" aria-hidden />
            </button>

            <LangSwitcher variant="dropdown" className="hidden sm:inline-flex" />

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
              className="platform-icon-btn md:hidden"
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

              {allLinks.map((l, i) => (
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
