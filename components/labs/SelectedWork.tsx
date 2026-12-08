"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useState, type CSSProperties, type PointerEvent } from "react";
import { useLang } from "@/components/ui/LanguageContext";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { LAB_PROJECTS, projectHref } from "@/lib/labs/projects";

export default function SelectedWork() {
  const { lang } = useLang();
  const sv = lang === "sv";
  const [group, setGroup] = useState<"all" | "web" | "product" | "immersive">("all");
  const filters = [
    { id: "all", en: "All work", sv: "Alla arbeten" },
    { id: "web", en: "Websites", sv: "Webbplatser" },
    { id: "product", en: "Digital products", sv: "Digitala produkter" },
    { id: "immersive", en: "Immersive", sv: "Immersiva" },
  ] as const;
  const visibleProjects = LAB_PROJECTS.filter((project) => group === "all" || project.group === group);

  const trackPointer = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--work-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--work-y", `${event.clientY - rect.top}px`);
    event.currentTarget.style.setProperty("--work-shift-x", `${((event.clientX - rect.left) / rect.width - 0.5) * -10}px`);
    event.currentTarget.style.setProperty("--work-shift-y", `${((event.clientY - rect.top) / rect.height - 0.5) * -10}px`);
  };

  return (
    <section id="work" className="labs-work" aria-labelledby="labs-work-title">
      <div className="labs-work-glow" aria-hidden="true" />
      <div className="labs-work-inner">
        <ScrollReveal className="labs-work-heading">
          <div>
            <span className="labs-work-kicker">
              <i aria-hidden="true" />
              {sv ? "Utvalda koncept / 2026" : "Selected concepts / 2026"}
            </span>
            <h2 id="labs-work-title">
              {sv ? "Arbeten som visar" : "Work that shows"}
              <em>{sv ? "vad som går att bygga." : "what can be built."}</em>
            </h2>
          </div>
          <div className="labs-work-intro">
            <p>
              {sv
                ? `${LAB_PROJECTS.length} ursprungliga koncept som visar hur webbplatser, produkter och digitala världar kan kännas. Inte kundcase — en inblick i vad som går att bygga.`
                : `${LAB_PROJECTS.length} original concepts showing how websites, products and digital worlds can feel. Not client case studies — a glimpse of what is possible.`}
            </p>
            <span>{sv ? "Scrolla för att utforska" : "Scroll to explore"} <ArrowDown size={13} aria-hidden="true" /></span>
          </div>
        </ScrollReveal>

        <div className="labs-work-filters" role="group" aria-label={sv ? "Filtrera arbeten" : "Filter work"}>
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={group === filter.id}
              className={group === filter.id ? "active" : ""}
              onClick={() => setGroup(filter.id)}
            >
              {filter[lang]}
              <span>{filter.id === "all" ? LAB_PROJECTS.length : LAB_PROJECTS.filter((project) => project.group === filter.id).length}</span>
            </button>
          ))}
        </div>

        <p className="sr-only" role="status">{visibleProjects.length} {sv ? "koncept visas" : "concepts shown"}</p>
        <div className="labs-work-grid">
          {visibleProjects.map((project, index) => (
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
