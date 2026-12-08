"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { clamp } from "@/lib/experience/timeline";

type Scene = ReturnType<typeof import("@/lib/labs/prototype-scene").createPrototypeScene>;

export default function LabsPrototype({ sv }: { sv: boolean }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sectionNode = section.current;
    const stageNode = stage.current;
    const canvasNode = canvas.current;
    if (!sectionNode || !stageNode || !canvasNode) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const shortViewport = window.matchMedia("(max-height: 580px)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const shouldShowStill = () => motion.matches || shortViewport.matches || connection?.saveData;
    const labels = sectionNode.querySelectorAll("ol li");
    let scene: Scene | null = null;
    let version = 0;
    let raf = 0;
    let lastProgress = -1;
    let lastWidth = 0;
    let lastHeight = 0;
    let visible = false;

    const update = () => {
      raf = 0;
      if (!scene || !visible || document.hidden) return;
      const bounds = sectionNode.getBoundingClientRect();
      const top = Number.parseFloat(getComputedStyle(stageNode).top) || 0;
      const width = canvasNode.clientWidth;
      const height = canvasNode.clientHeight;
      const progress = clamp((top - bounds.top) / Math.max(1, bounds.height - stageNode.offsetHeight));
      if (progress === lastProgress && width === lastWidth && height === lastHeight) return;
      lastProgress = progress;
      lastWidth = width;
      lastHeight = height;
      try {
        scene.update(progress, width, height);
      } catch {
        fallback();
        return;
      }

      const phase = progress < 0.19 ? 0 : progress < 0.79 ? 1 : 2;
      sectionNode.dataset.phase = ["sketch", "build", "prototype"][phase];
      sectionNode.style.setProperty("--prototype-progress", String(progress));
      labels.forEach((label, index) => {
        if (index === phase) label.setAttribute("aria-current", "step");
        else label.removeAttribute("aria-current");
      });
      sectionNode.dataset.scene = "ready";
    };
    const schedule = () => {
      if (!raf && scene && visible) raf = requestAnimationFrame(update);
    };
    const fallback = () => {
      version++;
      cancelAnimationFrame(raf);
      raf = 0;
      scene?.dispose();
      scene = null;
      lastProgress = -1;
      sectionNode.dataset.scene = "static";
      sectionNode.dataset.phase = "prototype";
      labels.forEach(label => label.removeAttribute("aria-current"));
    };
    const start = () => {
      if (scene) return;
      if (shouldShowStill()) {
        fallback();
        return;
      }
      sectionNode.dataset.scene = "pending";
      const request = ++version;
      import("@/lib/labs/prototype-scene").then(({ createPrototypeScene }) => {
        if (request !== version) return;
        try {
          scene = createPrototypeScene(canvasNode, fallback);
          schedule();
        } catch {
          fallback();
        }
      }, () => {
        if (request === version) fallback();
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      if (sectionNode.dataset.scene === "pending") start();
      schedule();
    }, { rootMargin: "200px" });
    observer.observe(stageNode);
    const resize = new ResizeObserver(schedule);
    resize.observe(stageNode);
    const preferenceChanged = () => {
      if (shouldShowStill()) fallback();
      else if (visible) start();
      else sectionNode.dataset.scene = "pending";
    };
    if (shouldShowStill()) fallback();
    else sectionNode.dataset.scene = "pending";
    motion.addEventListener("change", preferenceChanged);
    shortViewport.addEventListener("change", preferenceChanged);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", schedule);

    return () => {
      fallback();
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", preferenceChanged);
      shortViewport.removeEventListener("change", preferenceChanged);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, []);

  return (
    <section ref={section} className="labs-prototype" data-labs-prototype data-scene="pending" data-phase="sketch" aria-labelledby="labs-prototype-title">
      <div ref={stage} className="labs-prototype-stage">
        <header className="labs-prototype-heading">
          <h2 id="labs-prototype-title">{sv ? "Från skiss till prototyp" : "From sketch to prototype"}</h2>
          <a href="#showcase">{sv ? "Se showcase" : "View showcase"}<ArrowDown size={14} aria-hidden="true" /></a>
        </header>
        <div className="labs-prototype-view" aria-hidden="true">
          <div className="labs-prototype-sketch" />
          <div className="labs-prototype-still">
            <Image src="/budai-playground-preview.webp" alt="" width={1100} height={518} />
          </div>
          <canvas ref={canvas} />
        </div>
        <div className="labs-prototype-caption">
          <ol aria-label={sv ? "Prototypens steg" : "Prototype stages"}>
            <li>{sv ? "Skiss" : "Sketch"}</li>
            <li>{sv ? "Bygge" : "Build"}</li>
            <li>{sv ? "Prototyp" : "Prototype"}</li>
          </ol>
          <p data-prototype-caption="sketch">{sv ? "Konturerna till en arbetsyta för BudAI." : "The outline of a workspace for BudAI."}</p>
          <p data-prototype-caption="build">{sv ? "Hölje, kretskort och skärm möts." : "Enclosure, circuit board and display come together."}</p>
          <p data-prototype-caption="prototype">{sv ? "Färdig prototyp med den riktiga BudAI Playground på skärmen." : "The assembled prototype shows the real BudAI Playground."}</p>
          <p data-prototype-caption="static">{sv ? "BudAI Playground · en digital arbetsyta byggd av Stilledev." : "BudAI Playground · a digital workspace built by Stilledev."}</p>
        </div>
      </div>
    </section>
  );
}
