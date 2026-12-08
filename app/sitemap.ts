import type { MetadataRoute } from "next";
import { LAB_PROJECTS } from "@/lib/labs/projects";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://stilledev.se").replace(/\/$/, "");
const pair = (en: string, sv: string) => ({ languages: { en, sv, "x-default": en } });
const absolute = (path: string) => `${siteUrl}${path}`;

/** Canonical, indexable pages only. Concept imagery is explicitly labeled. */
export default function sitemap(): MetadataRoute.Sitemap {
  const founderImage = absolute("/oliver-stille-stilledev.jpg");
  const projectImages = LAB_PROJECTS.map((project) => absolute(project.image));

  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1, alternates: pair(siteUrl, absolute("/sv")), images: [founderImage, ...projectImages] },
    { url: absolute("/sv"), changeFrequency: "weekly", priority: 0.9, alternates: pair(siteUrl, absolute("/sv")), images: [founderImage, ...projectImages] },
    { url: absolute("/oliver-stille"), changeFrequency: "yearly", priority: 0.8, alternates: pair(absolute("/oliver-stille"), absolute("/sv/oliver-stille")), images: [founderImage] },
    { url: absolute("/sv/oliver-stille"), changeFrequency: "yearly", priority: 0.75, alternates: pair(absolute("/oliver-stille"), absolute("/sv/oliver-stille")), images: [founderImage] },
    { url: absolute("/contact"), changeFrequency: "yearly", priority: 0.5, alternates: pair(absolute("/contact"), absolute("/sv/contact")) },
    { url: absolute("/sv/contact"), changeFrequency: "yearly", priority: 0.45, alternates: pair(absolute("/contact"), absolute("/sv/contact")) },
    { url: absolute("/changelog"), changeFrequency: "monthly", priority: 0.4 },
    { url: absolute("/legal/privacy"), changeFrequency: "yearly", priority: 0.3 },
    { url: absolute("/legal/terms"), changeFrequency: "yearly", priority: 0.3 },
    { url: absolute("/legal/cookies"), changeFrequency: "yearly", priority: 0.3 },
    { url: absolute("/legal/gdpr"), changeFrequency: "yearly", priority: 0.3 },
    { url: absolute("/legal/data"), changeFrequency: "yearly", priority: 0.3 },
  ];
}
