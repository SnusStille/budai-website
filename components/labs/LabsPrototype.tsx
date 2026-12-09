"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { clamp, smooth } from "@/lib/experience/timeline";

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
    const shortViewport = window.matchMedia("(max-height: 580px)");
    const wide = window.matchMedia("(min-width: 901px)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const shouldShowStill = () => motion.matches || shortViewport.matches || connection?.saveData;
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
      const opening = desktop ? 0.455 * (1 - smooth((progress - 0.19) / 0.23)) : 0;
      try {
        scene.update(progress, width, height, opening);
      } catch {
        fallback();
        return;
      }

      const phase = progress < 0.19 ? 0 : progress < 0.79 ? 1 : 2;
      sectionNode.style.setProperty("--prototype-progress", String(progress));
      sectionNode.style.setProperty("--prototype-inset", `${opening * 100}%`);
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
      sectionNode.style.removeProperty("--prototype-inset");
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
      measuring = true;
      if (sectionNode.dataset.scene === "pending") start();
      schedule();
    }, { rootMargin: "200px" });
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
    shortViewport.addEventListener("change", preferenceChanged);
    wide.addEventListener("change", measure);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", schedule);

    return () => {
      fallback();
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", preferenceChanged);
      shortViewport.removeEventListener("change", preferenceChanged);
      wide.removeEventListener("change", measure);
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
            <Image src="/labs-prototype-still.webp" alt="" width={1000} height={560} sizes="(max-width: 900px) 86vw, 42vw" />
          </div>
          <canvas ref={canvas} />
        </div>
        <div className="labs-prototype-caption">
          <ol aria-label={sv ? "Prototypens steg" : "Prototype stages"}>
            {SHOTS.map(shot => (
              <li key={shot.phase}>
                <button type="button" data-prototype-shot={shot.phase} onClick={() => seek(shot.progress)}>
                  {sv ? shot.sv : shot.en}
                </button>
              </li>
            ))}
          </ol>
          <p data-prototype-caption="sketch">{sv ? "Konturerna till en arbetsyta för BudAI." : "The outline of a workspace for BudAI."}</p>
          <p data-prototype-caption="build">{sv ? "Kretskortet aktiveras och skärmen tänds när delarna fogas samman." : "The board powers up and the display lights as the parts come together."}</p>
          <p data-prototype-caption="prototype">{sv ? "Färdig prototyp med den riktiga BudAI Playground på skärmen." : "The assembled prototype shows the real BudAI Playground."}</p>
          <p data-prototype-caption="static">{sv ? "BudAI Playground · en digital arbetsyta byggd av Stilledev." : "BudAI Playground · a digital workspace built by Stilledev."}</p>
        </div>
      </div>
    </section>
  );
}
