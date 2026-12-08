"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Bell, Mail } from "lucide-react";
import { CONTACT_MAILTO } from "@/lib/contact";
import { useLang } from "@/components/ui/LanguageContext";
import StilledevWordmark from "@/components/ui/StilledevWordmark";
import LangSwitcher from "@/components/ui/LangSwitcher";
import SlidingIndicator from "@/components/ui/SlidingIndicator";
import MagneticButton from "@/components/ui/MagneticButton";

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

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
        const line = window.innerHeight * 0.38;
        const footer = document.getElementById("continuation");
        const waitlist = document.getElementById("waitlist");
        const faq = document.getElementById("faq");
        const occupiesReadingLine = (element: HTMLElement | null) => {
          if (!element) return false;
          const rect = element.getBoundingClientRect();
          return rect.top <= line && rect.bottom > window.innerHeight * 0.2;
        };
        if ((footer && footer.getBoundingClientRect().top <= window.innerHeight * 0.55) || occupiesReadingLine(waitlist) || occupiesReadingLine(faq)) {
          setActive("");
          return;
        }
        const next = ["playground", "capabilities", "about", "roadmap"].filter((id) => {
          const element = document.getElementById(id);
          return element ? element.getBoundingClientRect().top <= line : false;
        }).at(-1) ?? "";
        setActive(next);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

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
    const focusable = () => Array.from(mobileMenu.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    const frame = requestAnimationFrame(() => focusable()[0]?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuToggle.current?.focus({ preventScroll: true });
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusable();
      const first = items[0];
      const last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // All 4 nav links — now placed TOGETHER in the center column for
  // guaranteed symmetric placement regardless of left/right contents.
  const navLinks = [
    { label: t.nav.playground, href: "#playground", id: "playground" },
    { label: t.nav.capabilities, href: "#capabilities", id: "capabilities" },
    { label: lang === "sv" ? "Byggaren" : "Builder", href: "#about", id: "about" },
    { label: t.nav.roadmap, href: "#roadmap", id: "roadmap" },
  ];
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

          {/* LEFT: product identity and its two destinations stay together. */}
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
                <span>BudAI</span>
              </Link>
              <Link
                href={labsHref}
                className={`labs-switcher-btn ${!isOnBudai ? "labs-switcher-active" : ""}`}
                aria-label="Labs"
              >
                <span>Labs</span>
              </Link>
            </nav>
          </div>

          {/* CENTER: section navigation remains visually centered. */}
          <div className="platform-topbar-center">
            <nav className="platform-nav-center hidden md:flex" aria-label="Primary navigation">
              <SlidingIndicator itemSelector=".platform-nav-link" activeClass="active" indicatorClass="platform-nav-indicator" />
              {navLinks.map((l) => (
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

          {/* RIGHT column: bell + lang + CTA (no nav links here) */}
          <div className="platform-topbar-right">
            <a href={CONTACT_MAILTO} className="platform-contact-link hidden sm:inline-flex" aria-label="Email Stilledev at info@stilledev.se">
              <Mail size={14} aria-hidden="true" /><span>info@stilledev.se</span>
            </a>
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

              {navLinks.map((l, i) => (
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
              <Link href={labsHref} onClick={() => setMobileOpen(false)} className="mobile-nav-link">
                Labs
              </Link>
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
              <a href={CONTACT_MAILTO} className="mobile-nav-link">
                <Mail size={16} aria-hidden="true" /><span>info@stilledev.se</span>
              </a>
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
