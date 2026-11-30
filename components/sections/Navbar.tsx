"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Globe, Bell, ArrowUpRight, MessageSquareText, MessageSquare, Sparkles } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import StilledevWordmark from "@/components/ui/StilledevWordmark";
import LangSwitcher from "@/components/ui/LangSwitcher";
import SwedishClock from "@/components/ui/SwedishClock";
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
  const { lang, t } = useLang();
  const pathname = usePathname();
  const mobileMenu = useRef<HTMLDivElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);

  // Sliding indicator for the switcher
  const switcherRef = useRef<HTMLElement | null>(null);
  const budaiBtnRef = useRef<HTMLAnchorElement | null>(null);
  const labsBtnRef = useRef<HTMLAnchorElement | null>(null);
  const [budaiRect, setBudaiRect] = useState<{ left: number; width: number } | null>(null);
  const [labsRect, setLabsRect] = useState<{ left: number; width: number } | null>(null);

  useEffect(() => subscribeJourney((frame) => {
    setScrolled(frame.y > 40);
    setActive(frame.active);
  }), []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    if (mobileOpen) document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const toggle = menuToggle.current;
    const wide = window.matchMedia("(min-width: 1024px)");
    const focusable = () => [toggle, ...Array.from(mobileMenu.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [])].filter((element): element is HTMLElement => !!element);
    mobileMenu.current?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setMobileOpen(false); }
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    const onWide = () => { if (wide.matches) setMobileOpen(false); };
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      toggle?.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  // Measure switcher buttons for the sliding indicator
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
    // Run after layout settles
    const raf = requestAnimationFrame(measure);
    const t = setTimeout(measure, 200);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const links = [
    { label: t.nav.playground, href: "#playground", id: "playground" },
    { label: t.nav.capabilities, href: "#capabilities", id: "capabilities" },
    { label: lang === "sv" ? "Byggaren" : "Builder", href: "#about", id: "about" },
    { label: t.nav.roadmap, href: "#roadmap", id: "roadmap" },
  ];
  const labsHref = lang === "sv" ? "/sv/labs" : "/labs";
  const isOnBudai = !/\/labs/.test(pathname);

  const isLinkActive = (id: string) => active === id;
  const indicator = (() => {
    const r = isOnBudai ? budaiRect : labsRect;
    if (!r) return null;
    return (
      <span
        className="labs-switcher-indicator"
        style={{ left: r.left, width: r.width }}
        aria-hidden
      />
    );
  })();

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
          {/* Left: wordmark + switcher */}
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
              }}
            >
              <StilledevWordmark size="sm" />
              {busy && <span className="platform-busy-dot" aria-label="Thinking" />}
            </Link>

            <nav
              ref={switcherRef}
              className="labs-switcher"
              aria-label={lang === "sv" ? "Sidonavigering" : "Site navigation"}
            >
              {indicator}
              <Link
                ref={budaiBtnRef}
                href={lang === "sv" ? "/sv" : "/"}
                className={`labs-switcher-btn ${isOnBudai ? "labs-switcher-active" : ""}`}
                aria-label="BudAI"
              >
                <Sparkles size={13} aria-hidden />
                <span>BudAI</span>
              </Link>
              <Link
                ref={labsBtnRef}
                href={labsHref}
                className={`labs-switcher-btn ${!isOnBudai ? "labs-switcher-active" : ""}`}
                aria-label="Labs"
              >
                <MessageSquare size={12} aria-hidden />
                <span>Labs</span>
              </Link>
            </nav>
          </div>

          {/* Center: Swedish clock */}
          <div className="platform-topbar-center">
            <SwedishClock />
          </div>

          {/* Right: nav links (desktop), CTA */}
          <div className="platform-topbar-right">
            {/* Center nav links */}
            <div className="hidden lg:flex items-center justify-center gap-0.5">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isLinkActive(l.id) ? "location" : undefined}
                  className={`platform-nav-link ${isLinkActive(l.id) ? "active" : ""}`}
                >
                  {l.label}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-1">
              <LangSwitcher variant="dropdown" />
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("budai:whats-new"))}
                aria-label={lang === "sv" ? "Vad är nytt" : "What's new"}
                className="platform-icon-btn"
              >
                <Bell size={15} />
                <span className="icon-dot" aria-hidden />
              </button>
              <a href="#waitlist" className="btn-primary">
                <span>{t.nav.requestAccess}</span>
              </a>
            </div>

            {/* Mobile controls */}
            <div className="flex items-center gap-1 md:hidden">
              <a href="#playground" className="platform-action-btn primary" style={{ height: 30, padding: "0 10px", fontSize: 12 }}>
                {lang === "sv" ? "Prova" : "Try"}
              </a>
              <button
                ref={menuToggle}
                aria-controls="mobile-navigation"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="platform-icon-btn"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[55] md:hidden"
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
                  transition={{ delay: i * 0.04 }}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3.5 text-lg rounded-xl transition-colors ${isLinkActive(l.id) ? "text-white bg-white/5 border border-accent-cyan/20" : "text-white/80 hover:text-white hover:bg-white/5"}`}
                >
                  {l.label}
                </motion.a>
              ))}
              <motion.a
                href={labsHref}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: links.length * 0.04 }}
                onClick={() => setMobileOpen(false)}
                className="px-4 py-3.5 text-lg rounded-xl transition-colors nav-labs-mobile"
              >
                <span className="nav-labs-chip"><i aria-hidden="true" />Labs<ArrowUpRight size={15} aria-hidden="true" /></span>
              </motion.a>

              <div className="flex items-center gap-3 mt-4 px-4">
                <Globe className="w-4 h-4 text-muted" />
                <LangSwitcher variant="pill" />
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-3 px-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    window.dispatchEvent(new Event("budai:whats-new"));
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-white/85 hover:text-white"
                >
                  <Bell className="h-3.5 w-3.5 text-accent-cyan" />
                  {lang === "sv" ? "Vad är nytt" : "What's new"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    window.dispatchEvent(new Event("budai:feedback"));
                  }}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#82dce6]/25 bg-gradient-to-r from-[#82dce6]/[.09] to-white/[.025] px-3.5 py-2 text-xs font-medium text-white/90 transition-colors hover:border-[#82dce6]/45 hover:text-white"
                >
                  <MessageSquareText className="h-3.5 w-3.5 text-[#91e2e8]" aria-hidden="true" />
                  {lang === "sv" ? "Skicka feedback" : "Send feedback"}
                </button>
              </div>

              <a
                href="#waitlist"
                onClick={() => setMobileOpen(false)}
                className="mt-4 btn-primary !py-3.5 text-center"
              >
                <span>{t.nav.requestAccess}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
