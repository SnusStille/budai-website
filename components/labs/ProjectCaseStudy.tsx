import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import LabsHeader from "@/components/labs/LabsHeader";
import LabsFooter from "@/components/labs/LabsFooter";
import ProjectInterfacePreview from "@/components/labs/ProjectInterfacePreview";
import { LAB_PROJECTS, projectBriefHref, projectHref, type LabProject, type ProjectLang } from "@/lib/labs/projects";
import { CONTACT_MAILTO } from "@/lib/contact";

export default function ProjectCaseStudy({ project, lang }: { project: LabProject; lang: ProjectLang }) {
  const sv = lang === "sv";
  const currentIndex = LAB_PROJECTS.findIndex((item) => item.slug === project.slug);
  const nextProject = LAB_PROJECTS[(currentIndex + 1) % LAB_PROJECTS.length];
  const labsHref = sv ? "/sv/labs" : "/labs";

  return (
    <article
      className="labs-case"
      style={{ "--case-accent": project.accent, "--case-surface": project.surface } as CSSProperties}
    >
      <LabsHeader showHistoryButton={false} />
      <header className="labs-case-hero">
        <div className="labs-case-breadcrumb">
          <Link href={`${labsHref}#work`}><ArrowLeft size={13} aria-hidden="true" />{sv ? "Alla arbeten" : "All work"}</Link>
          <span>{project.index} / {String(LAB_PROJECTS.length).padStart(2, "0")}</span>
        </div>

        <div className="labs-case-title-row">
          <div>
            <span className="labs-case-category">{project.category[lang]}</span>
            <h1>{project.title}</h1>
            <p>{project.tagline[lang]}</p>
          </div>
          <div className="labs-case-stamp" aria-label={sv ? "Status: koncept" : "Status: concept"}>
            <span>{sv ? "KONCEPT" : "CONCEPT"}</span>
            <small>{sv ? "Visuell utforskning" : "Visual exploration"}</small>
          </div>
        </div>

        <div className="labs-case-hero-media">
          <Image
            src={project.image}
            alt={`${project.title} — ${project.category[lang]}`}
            fill
            priority
            sizes="100vw"
            className="labs-case-hero-image"
          />
          <div className="labs-case-hero-scrim" aria-hidden="true" />
          <div className="labs-case-hero-caption">
            <span>STILLEDEV LABS</span>
            <span>{project.year}</span>
          </div>
        </div>

        <div className="labs-case-meta">
          <div><span>{sv ? "Område" : "Discipline"}</span><strong>{project.category[lang]}</strong></div>
          <div><span>{sv ? "År" : "Year"}</span><strong>{project.year}</strong></div>
          <div><span>{sv ? "Status" : "Status"}</span><strong>{sv ? "Konceptprojekt" : "Concept project"}</strong></div>
          <div><span>{sv ? "Roll" : "Role"}</span><strong>{sv ? "Koncept, design & teknik" : "Concept, design & technology"}</strong></div>
        </div>
      </header>

      <main className="labs-case-main">
        <section className="labs-case-overview" aria-labelledby="concept-title">
          <div className="labs-case-section-label"><span>01</span>{sv ? "Konceptet" : "The concept"}</div>
          <div className="labs-case-overview-copy">
            <h2 id="concept-title">{project.summary[lang]}</h2>
            <p>{project.concept[lang]}</p>
          </div>
        </section>

        <section className="labs-case-showcase" aria-labelledby="showcase-title">
          <div className="labs-case-showcase-heading">
            <div className="labs-case-section-label"><span>02</span>{sv ? "Visuell presentation" : "Visual showcase"}</div>
            <h2 id="showcase-title">{sv ? "En idé. På varje skärm." : "One idea. Every screen."}</h2>
            <p>{sv ? "En fristående gränssnittsstudie som visar hur konceptet kan översättas till en sammanhängande digital upplevelse." : "A self-contained interface study showing how the concept can translate into a coherent digital experience."}</p>
          </div>
          <ProjectInterfacePreview project={project} lang={lang} />
        </section>

        <section className="labs-case-features" aria-labelledby="explored-title">
          <div className="labs-case-section-heading">
            <div className="labs-case-section-label"><span>03</span>{sv ? "Det konceptet omfattar" : "What the concept includes"}</div>
            <h2 id="explored-title">{sv ? "Tre avgörande val." : "Three defining decisions."}</h2>
          </div>
          <div className="labs-case-feature-grid">
            {project.features.map((feature, index) => (
              <div className="labs-case-feature" key={feature.title.en}>
                <span>0{index + 1}</span>
                <h3>{feature.title[lang]}</h3>
                <p>{feature.body[lang]}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="labs-case-direction" aria-labelledby="direction-title">
          <div className="labs-case-direction-copy">
            <div className="labs-case-section-label"><span>04</span>{sv ? "Teknik & arbetssätt" : "Technology & approach"}</div>
            <h2 id="direction-title">{sv ? "En egen visuell värld." : "A visual world of its own."}</h2>
            <p>
              {sv
                ? "Varje koncept har sin egen material-, färg- och rörelsespråk. Det är inte en mall med ny bild — det är en ny tanke om hur upplevelsen ska kännas."
                : "Each concept has its own material, color and motion language. It is not a template with a new image — it is a new idea about how the experience should feel."}
            </p>
            <div className="labs-case-stack" aria-label={sv ? "Teknik" : "Technology"}>
              {project.stack.map((item) => <span key={item}>{item}</span>)}
            </div>
          </div>
          <div className="labs-case-palette" aria-label={sv ? "Färgpalett" : "Color palette"}>
            {project.palette.map((color) => (
              <div key={color} style={{ background: color }}>
                <span>{color}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="labs-case-cta" aria-labelledby="case-cta-title">
          <div>
            <span className="labs-case-section-label">{sv ? "Nästa steg" : "Next step"}</span>
            <h2 id="case-cta-title">{sv ? "Har du en liknande idé?" : "Have a similar idea?"}</h2>
            <p>
              {sv
                ? "Använd det här konceptet som utgångspunkt. Berätta om ditt mål, så hjälper Labs dig att forma nästa steg."
                : "Use this concept as a starting point. Share your goal and Labs will help you shape the next step."}
            </p>
          </div>
          <div className="labs-case-cta-actions">
            <a href={`${CONTACT_MAILTO}?subject=${encodeURIComponent(`${project.title} — ${sv ? "projektförfrågan" : "project enquiry"}`)}&body=${encodeURIComponent(project.prompt[lang])}`} className="labs-case-cta-link">
              {sv ? "Mejla om projektet" : "Email about this project"} <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <Link href={projectBriefHref(project, lang)} className="labs-case-brief-link">
              {sv ? "Eller få hjälp med en brief" : "Or get help shaping a brief"}
            </Link>
          </div>
        </section>

        <Link href={projectHref(nextProject.slug, lang)} className="labs-case-next">
          <div className="labs-case-next-image">
            <Image src={nextProject.image} alt="" fill sizes="(max-width: 767px) 100vw, 42vw" />
          </div>
          <div className="labs-case-next-copy">
            <span>{sv ? "Nästa koncept" : "Next concept"} · {nextProject.index} / {String(LAB_PROJECTS.length).padStart(2, "0")}</span>
            <strong>{nextProject.title}</strong>
            <p>{nextProject.category[lang]}</p>
          </div>
          <ArrowRight size={22} aria-hidden="true" />
        </Link>

        <p className="labs-case-disclaimer">
          {sv
            ? "Detta är ett originalkoncept skapat av Stilledev Labs för att visa möjliga riktningar. Det är inte ett genomfört kunduppdrag."
            : "This is an original concept created by Stilledev Labs to show possible directions. It is not a completed client project."}
        </p>
      </main>
      <LabsFooter journeyStage="closed" />
    </article>
  );
}
