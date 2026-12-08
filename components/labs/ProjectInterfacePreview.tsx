"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { PointerEvent } from "react";
import type { LabProject, ProjectLang } from "@/lib/labs/projects";

/** A lightweight, pointer-responsive interface study. It is explicitly a concept, not a live product. */
export default function ProjectInterfacePreview({ project, lang }: { project: LabProject; lang: ProjectLang }) {
  const sv = lang === "sv";

  const trackPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--preview-x", `${((event.clientX - rect.left) / rect.width - 0.5) * -12}px`);
    event.currentTarget.style.setProperty("--preview-y", `${((event.clientY - rect.top) / rect.height - 0.5) * -12}px`);
  };

  return (
    <div
      className={`labs-interface-preview labs-interface-preview--${project.group}`}
      role="img"
      aria-label={sv ? `Gränssnittsstudie för konceptet ${project.title}` : `Interface study for the ${project.title} concept`}
      onPointerMove={trackPointer}
    >
      <div className="labs-interface-window" aria-hidden="true">
        <Image src={project.image} alt="" fill sizes="(max-width: 860px) 100vw, 1200px" className="labs-interface-image" />
        <div className="labs-interface-shade" />
        {project.group !== "product" && (
          <div className="labs-interface-chrome">
            <span className="labs-interface-dots"><i /><i /><i /></span>
            <span>{project.title.toLowerCase().replaceAll(" ", "")}.studio</span>
            <span>CONCEPT</span>
          </div>
        )}
        <div className="labs-interface-content">
          <span>{project.category[lang]}</span>
          <strong>{project.title}</strong>
          <p>{project.tagline[lang]}</p>
          <span className="labs-interface-action">{sv ? "Utforska" : "Explore"}<ArrowUpRight size={13} /></span>
        </div>
      </div>
      <div className="labs-interface-caption">
        <span>{sv ? "Gränssnittsstudie" : "Interface study"}</span>
        <span>{sv ? "Koncept — inte en liveprodukt" : "Concept — not a live product"}</span>
      </div>
    </div>
  );
}
