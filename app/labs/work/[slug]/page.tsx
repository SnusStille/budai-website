import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import ProjectCaseStudy from "@/components/labs/ProjectCaseStudy";
import { getLabProject, LAB_PROJECTS, projectHref, type ProjectLang } from "@/lib/labs/projects";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://stilledev.se").replace(/\/$/, "");

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return LAB_PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getLabProject(slug);
  if (!project) return { title: "Concept not found", robots: { index: false, follow: false } };

  const h = await headers();
  const sv = h.get("x-budai-lang") === "sv";
  const lang: ProjectLang = sv ? "sv" : "en";
  const path = projectHref(slug, lang);
  const canonical = `${siteUrl}${path}`;
  const title = `${project.title} — ${sv ? "Stilledev Labs-koncept" : "a Stilledev Labs concept"}`;
  const description = project.summary[lang];

  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: true },
    alternates: {
      canonical,
      languages: { en: `${siteUrl}${projectHref(slug, "en")}`, sv: `${siteUrl}${projectHref(slug, "sv")}`, "x-default": `${siteUrl}${projectHref(slug, "en")}` },
    },
    openGraph: {
      type: "article",
      url: canonical,
      siteName: "Stilledev Labs",
      title,
      description,
      images: [{ url: project.image, alt: `${project.title} concept visual` }],
      locale: sv ? "sv_SE" : "en_US",
    },
    twitter: { card: "summary_large_image", title, description, images: [project.image] },
  };
}

export default async function LabProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getLabProject(slug);
  if (!project) notFound();

  const h = await headers();
  const lang: ProjectLang = h.get("x-budai-lang") === "sv" ? "sv" : "en";
  return <ProjectCaseStudy project={project} lang={lang} />;
}
