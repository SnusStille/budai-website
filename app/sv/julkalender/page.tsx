import type { Metadata } from "next";
import ChristmasCalendar from "@/components/christmas/ChristmasCalendar";
import "../../christmas/christmas.css";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://stilledev.se").replace(/\/$/, "");

export const metadata: Metadata = {
  title: {
    absolute: "Stilledev Julkalender 2026 — 24 Days of Opportunity",
  },
  description: "En exklusiv digital julkalender från Stilledev. 24 luckor med erbjudanden, gratis konsultationer, digitala gåvor och överraskningar under hela december.",
  alternates: {
    canonical: `${siteUrl}/sv/julkalender`,
    languages: { sv: `${siteUrl}/sv/julkalender`, en: `${siteUrl}/christmas`, "x-default": `${siteUrl}/christmas` },
  },
  openGraph: {
    type: "website",
    url: `${siteUrl}/sv/julkalender`,
    siteName: "Stilledev",
    title: "Stilledev Julkalender 2026 — 24 Days of Opportunity",
    description: "24 dagar. 24 möjligheter. En exklusiv julkalender från Stilledev med erbjudanden, gratis konsultationer, mallar och överraskningar hela december.",
    images: [{ url: `${siteUrl}/og-christmas.png`, width: 1200, height: 630, alt: "Stilledev Julkalender 2026" }],
  },
  robots: { index: true, follow: true },
};

export default function JulkalenderPage() {
  return <ChristmasCalendar lang="sv" />;
}
