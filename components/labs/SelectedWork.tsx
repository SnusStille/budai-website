"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { CSSProperties, PointerEvent } from "react";
import { useLang } from "@/components/ui/LanguageContext";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { LAB_PROJECTS, projectHref } from "@/lib/labs/projects";

export default function SelectedWork() {
  const { lang } = useLang();
  const sv = lang === "sv";

  const trackPointer = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--work-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--work-y", `${event.clientY - rect.top}px`);
  };

  return (
    <section id="work" className="labs-work" aria-labelledby="labs-work-title">
      <div className="labs-work-glow" aria-hidden="true" />
      <div className="labs-work-inner">
        <ScrollReveal className="labs-work-heading">
          <div>
            <span className="labs-work-kicker">
              <i aria-hidden="true" />
              {sv ? "Utvalda experiment / 2026" : "Selected experiments / 2026"}
            </span>
            <h2 id="labs-work-title">
              {sv ? "Vad vi bygger." : "What we build."}
              <em>{sv ? "Digitala upplevelser utan gränser." : "Digital experiences without limits."}</em>
            </h2>
          </div>
          <div className="labs-work-intro">
            <p>
              {sv
                ? "Åtta ursprungliga koncept som visar hur webbplatser, produkter och digitala världar kan kännas. Inte kundcase — en inblick i vad som går att bygga."
                : "Eight original concepts showing how websites, products and digital worlds can feel. Not client case studies — a glimpse of what is possible."}
            </p>
            <span>{sv ? "Scrolla för att utforska" : "Scroll to explore"} <ArrowDown size={13} aria-hidden="true" /></span>
          </div>
        </ScrollReveal>

        <div className="labs-work-grid">
          {LAB_PROJECTS.map((project, index) => (
            <ScrollReveal
              key={project.slug}
              delay={(index % 3) * 0.06}
              direction="scale"
              className={`labs-work-cell labs-work-cell--${project.span}`}
            >
              <Link
                href={projectHref(project.slug, lang)}
                className="labs-work-card"
                style={{ "--work-accent": project.accent, "--work-surface": project.surface } as CSSProperties}
                onPointerMove={trackPointer}
                aria-label={`${project.title} — ${sv ? "öppna koncept" : "open concept"}`}
              >
                <div className="labs-work-card-media">
                  <Image
                    src={project.image}
                    alt=""
                    fill
                    sizes={project.span === "wide" ? "(max-width: 767px) 100vw, 100vw" : "(max-width: 767px) 100vw, 58vw"}
                    className="labs-work-card-image"
                  />
                  <div className="labs-work-card-scrim" aria-hidden="true" />
                  <div className="labs-work-card-spot" aria-hidden="true" />
                  <span className="labs-work-card-status">{sv ? "Koncept" : "Concept"}</span>
                  <span className="labs-work-card-number">{project.index}</span>
                  <span className="labs-work-card-open" aria-hidden="true"><ArrowUpRight size={18} /></span>
                  <div className="labs-work-card-caption">
                    <span>{project.category[lang]}</span>
                    <strong>{project.title}</strong>
                  </div>
                </div>
                <div className="labs-work-card-meta">
                  <p>{project.tagline[lang]}</p>
                  <span>{sv ? "Utforska konceptet" : "Explore concept"} <ArrowUpRight size={13} aria-hidden="true" /></span>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal className="labs-work-note">
          <span className="labs-work-note-mark" aria-hidden="true">↳</span>
          <p>
            {sv
              ? "Alla projekt ovan är originalkoncept skapade för att visa möjligheter. De representerar inte genomförda kunduppdrag."
              : "All projects above are original concepts created to show what is possible. They do not represent completed client work."}
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
