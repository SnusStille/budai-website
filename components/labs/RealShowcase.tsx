"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";

/**
 * Real third-party references, not Stilledev client work. Each card links to
 * the original live site; previews are credited to their respective owners.
 */
const SHOWCASES = [
  {
    name: "Lusion",
    category: { en: "3D storytelling", sv: "3D-berättande" },
    url: "https://lusion.co/",
    image: "/showcases/lusion.webp",
    source: "https://opendesign.cc/en/sites/lusion",
  },
  {
    name: "Bruno Simon",
    category: { en: "Interactive portfolio", sv: "Interaktiv portfoliolösning" },
    url: "https://bruno-simon.com/",
    image: "/showcases/bruno-simon.webp",
    source: "https://www.creativebloq.com/news/3d-car-portfolio",
  },
  {
    name: "Studio Freight",
    category: { en: "Creative studio", sv: "Kreativ studio" },
    url: "https://studiofreight.com/",
    image: "/showcases/studio-freight.webp",
    source: "https://craftwork.design/curated/website/studio-freight",
  },
  {
    name: "14islands",
    category: { en: "Design & technology", sv: "Design & teknik" },
    url: "https://www.14islands.com/",
    image: "/showcases/14islands.webp",
    source: "https://www.lapa.ninja/post/14islands-2/",
  },
  {
    name: "Dennis Snellenberg",
    category: { en: "Interaction & development", sv: "Interaktion & utveckling" },
    url: "https://www.dennissnellenberg.com/",
    image: "/showcases/dennis-snellenberg.webp",
    source: "https://www.awwwards.com/sites/dennis-snellenberg",
  },
  {
    name: "Hello Monday",
    category: { en: "Digital experiences", sv: "Digitala upplevelser" },
    url: "https://www.hellomonday.com/",
    image: "/showcases/hello-monday.webp",
    source: "https://lapa.ninja/post/hellomonday",
  },
] as const;

export default function RealShowcase() {
  const { lang } = useLang();
  const sv = lang === "sv";

  return (
    <section id="showcase" className="labs-showcase" aria-labelledby="labs-showcase-title">
      <div className="labs-showcase-heading">
        <div>
          <p className="labs-brief-kicker">{sv ? "Verkliga referenser" : "Real references"}</p>
          <h2 id="labs-showcase-title">{sv ? "Se vad som är möjligt." : "See what is possible."}</h2>
        </div>
        <p>
          {sv
            ? "Uppslukande webbplatser skapade av oberoende studios och designers. Det här är externa exempel — inte kundarbeten från Stilledev."
            : "Immersive websites made by independent studios and designers. These are external references — not Stilledev client work."}
        </p>
      </div>
      <div className="labs-showcase-grid">
        {SHOWCASES.map((site, index) => (
          <a
            key={site.name}
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="labs-showcase-card"
            aria-label={`${site.name} — ${sv ? "öppna den verkliga webbplatsen" : "visit the real website"}`}
          >
            <div className="labs-showcase-image">
              <Image src={site.image} alt={`${site.name} website preview`} fill sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 30vw" />
              <span className="labs-showcase-visit">{sv ? "Besök webbplatsen" : "Visit website"}<ArrowUpRight size={15} aria-hidden="true" /></span>
            </div>
            <div className="labs-showcase-caption">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{site.name}</strong>
              <small>{site.category[lang]}</small>
              <ArrowUpRight size={16} aria-hidden="true" />
            </div>
          </a>
        ))}
      </div>
      <p className="labs-showcase-credit">
        {sv ? "Alla namn och bilder tillhör respektive skapare. " : "All names and previews belong to their respective creators. "}
        <a href="/showcases/sources.txt" target="_blank" rel="noopener noreferrer">{sv ? "Bildkällor" : "Image sources"}</a>
      </p>
    </section>
  );
}
