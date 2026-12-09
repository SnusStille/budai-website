"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { clamp } from "@/lib/experience/timeline";

type Scene = ReturnType<typeof import("@/lib/labs/prototype-scene").createPrototypeScene>;

const SHOTS = [
  { phase: "sketch", progress: 0.06, sv: "Skiss", en: "Sketch" },
  { phase: "build", progress: 0.42, sv: "Bygge", en: "Build" },
  { phase: "prototype", progress: 0.94, sv: "Prototyp", en: "Prototype" },
] as const;

export default function LabsPrototype({ sv }: { sv: boolean }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const seek = (progress: number) => {
    const node = section.current;
    const shot = stage.current;
    if (!node || !shot || node.dataset.scene !== "ready") return;
    const pinTop = Number.parseFloat(getComputedStyle(shot).top) || 0;
    const start = node.getBoundingClientRect().top + scrollY - pinTop;
    window.scrollTo({ top: start + (node.offsetHeight - shot.offsetHeight) * progress, behavior: "smooth" });
  };

  useEffect(() => {
    const sectionNode = section.current;
    const stageNode = stage.current;
    const canvasNode = canvas.current;
    if (!sectionNode || !stageNode || !canvasNode) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 901px)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const shouldShowStill = () => motion.matches || connection?.saveData;
    const labels = sectionNode.querySelectorAll("[data-prototype-shot]");
    let scene: Scene | null = null;
    let version = 0;
    let raf = 0;
    let lastProgress = -1;
    let lastWidth = 0;
    let lastHeight = 0;
    let lastWide = wide.matches;
    let visible = false;
    let measuring = true;
    let startY = 0;
    let travel = 1;
    let width = 0;
    let height = 0;
    let lastPhase = -1;
    let loading = false;

    const update = () => {
      raf = 0;
      if (!scene || !visible || document.hidden) return;
      if (measuring) {
        startY = sectionNode.getBoundingClientRect().top + scrollY - (Number.parseFloat(getComputedStyle(stageNode).top) || 0);
        travel = Math.max(1, sectionNode.offsetHeight - stageNode.offsetHeight);
        width = canvasNode.clientWidth;
        height = canvasNode.clientHeight;
        measuring = false;
      }
      if (width < 2 || height < 2) return;
      const progress = clamp((scrollY - startY) / travel);
      const desktop = wide.matches;
      if (progress === lastProgress && width === lastWidth && height === lastHeight && desktop === lastWide) return;
      lastProgress = progress;
      lastWidth = width;
      lastHeight = height;
      lastWide = desktop;
      try {
        scene.update(progress, width, height, desktop);
      } catch {
        fallback();
        return;
      }

      const phase = progress < 0.19 ? 0 : progress < 0.79 ? 1 : 2;
      sectionNode.style.setProperty("--prototype-progress", String(progress));
      if (phase !== lastPhase) {
        lastPhase = phase;
        sectionNode.dataset.phase = SHOTS[phase].phase;
        labels.forEach((label, index) => {
          if (index === phase) label.setAttribute("aria-current", "step");
          else label.removeAttribute("aria-current");
        });
      }
      if (sectionNode.dataset.scene !== "ready") sectionNode.dataset.scene = "ready";
    };
    const schedule = () => {
      if (!raf && scene && visible) raf = requestAnimationFrame(update);
    };
    const fallback = () => {
      version++;
      loading = false;
      cancelAnimationFrame(raf);
      raf = 0;
      scene?.dispose();
      scene = null;
      lastProgress = -1;
      lastPhase = -1;
      sectionNode.style.removeProperty("--prototype-progress");
      sectionNode.dataset.scene = "static";
      sectionNode.dataset.phase = "prototype";
      labels.forEach(label => label.removeAttribute("aria-current"));
    };
    const start = () => {
      if (scene || loading) return;
      if (shouldShowStill()) {
        fallback();
        return;
      }
      sectionNode.dataset.scene = "pending";
      loading = true;
      measuring = true;
      const request = ++version;
      import("@/lib/labs/prototype-scene").then(({ createPrototypeScene }) => {
        if (request !== version) return;
        loading = false;
        try {
          scene = createPrototypeScene(canvasNode, fallback, () => {
            lastProgress = -1;
            schedule();
          }, sv);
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
      measuring = true;
      if (sectionNode.dataset.scene === "pending") start();
      schedule();
    });
    observer.observe(stageNode);
    const measure = () => {
      measuring = true;
      schedule();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(stageNode);
    resize.observe(sectionNode);
    resize.observe(canvasNode);
    if (sectionNode.parentElement) resize.observe(sectionNode.parentElement);
    const preferenceChanged = () => {
      if (shouldShowStill()) fallback();
      else if (visible) start();
      else sectionNode.dataset.scene = "pending";
    };
    if (shouldShowStill()) fallback();
    else sectionNode.dataset.scene = "pending";
    motion.addEventListener("change", preferenceChanged);
    wide.addEventListener("change", measure);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", schedule);

    return () => {
      fallback();
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", preferenceChanged);
      wide.removeEventListener("change", measure);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [sv]);

  return (
    <section ref={section} id="prototype" className="labs-prototype" data-labs-prototype data-scene="pending" data-phase="sketch" aria-labelledby="labs-prototype-title">
      <div ref={stage} className="labs-prototype-stage">
        <div className="labs-prototype-view" aria-hidden="true">
          <div className="labs-prototype-sketch" />
          <div className="labs-prototype-still">
            <Image src={sv ? "/labs-prototype-still-sv.webp" : "/labs-prototype-still.webp"} alt="" width={1000} height={560} sizes="(max-width: 900px) 100vw, 66vw" />
          </div>
          <canvas ref={canvas} />
        </div>
        <div className="labs-prototype-controls">
          <div className="labs-prototype-caption">
            <h2 id="labs-prototype-title">{sv ? "Från skiss till prototyp" : "From sketch to prototype"}</h2>
            <p data-prototype-caption="sketch">{sv ? "Konturerna till en arbetsyta för BudAI." : "The outline of a workspace for BudAI."}</p>
            <p data-prototype-caption="build">{sv ? "Ram, kretskort och glas fogas samman." : "The enclosure, circuit board and glass come together."}</p>
            <p data-prototype-caption="prototype">{sv ? "BudAI Playground, byggd av Stilledev." : "BudAI Playground, built by Stilledev."}</p>
          </div>
          <ol aria-label={sv ? "Prototypens steg" : "Prototype stages"}>
            {SHOTS.map(shot => (
              <li key={shot.phase}>
                <button type="button" data-prototype-shot={shot.phase} onClick={() => seek(shot.progress)}>
                  {sv ? shot.sv : shot.en}
                </button>
              </li>
            ))}
          </ol>
          <div className="labs-prototype-actions">
            <a className="studio-primary" href={sv ? "/sv#playground" : "/#playground"}>{sv ? "Öppna Playground" : "Open Playground"}<ArrowUpRight size={15} aria-hidden="true" /></a>
            <a className="labs-prototype-next" href="#work">{sv ? "Utvalt arbete" : "Selected work"}<ArrowDown size={14} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
