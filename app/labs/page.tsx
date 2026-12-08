import type { Metadata } from "next";
import { headers } from "next/headers";
import LabsChat from "@/components/labs/LabsChat";
import { getSession } from "@/lib/labs/session";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://stilledev.se").replace(/\/$/, "");

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const sv = h.get("x-budai-lang") === "sv";
  const path = h.get("x-budai-path") === "/sv/labs" ? "/sv/labs" : "/labs";
  const canonical = `${siteUrl}${path}`;
  const title = sv
    ? "Stilledev Labs — Digitala upplevelser, produkter och experiment"
    : "Stilledev Labs — Digital experiences, products and experiments";
  const description = sv
    ? "Stilledev Labs är studion bakom webbplatser, digitala produkter, AI-lösningar och experiment. Utforska originalkoncept och kontakta Oliver om ditt projekt."
    : "Stilledev Labs is the studio behind websites, digital products, AI solutions and experiments. Explore original concepts and contact Oliver about your project.";
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: true },
    alternates: {
      canonical,
      languages: { en: `${siteUrl}/labs`, sv: `${siteUrl}/sv/labs`, "x-default": `${siteUrl}/labs` },
    },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: "Stilledev",
      title,
      description,
      images: [{ url: "/stilledev-social.png", width: 1200, height: 630, alt: "Stilledev Labs — the studio behind BudAI" }],
      locale: sv ? "sv_SE" : "en_US",
    },
    twitter: { card: "summary_large_image", title, description, images: ["/stilledev-social.png"] },
  };
}

export default async function LabsPage() {
  // Read session (middleware ensures it exists for /labs routes)
  await getSession();

  return <LabsChat />;
}
