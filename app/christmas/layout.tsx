import type { Metadata } from "next";
import "./christmas.css";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://stilledev.se").replace(/\/$/, "");

export const metadata: Metadata = {
  title: {
    absolute: "Stilledev Christmas 2026 — 24 Days of Opportunity",
  },
  description: "En exklusiv digital julkalender från Stilledev. 24 luckor med erbjudanden, gratis konsultationer, digitala gåvor och överraskningar under hela december.",
  alternates: {
    canonical: `${siteUrl}/christmas`,
    languages: { sv: `${siteUrl}/sv/julkalender`, en: `${siteUrl}/christmas`, "x-default": `${siteUrl}/christmas` },
  },
  openGraph: {
    type: "website",
    url: `${siteUrl}/christmas`,
    siteName: "Stilledev",
    title: "Stilledev Christmas 2026 — 24 Days of Opportunity",
    description: "24 days. 24 opportunities. One Stilledev. A premium Christmas calendar with offers, free consultations, templates and surprises.",
    images: [{ url: `${siteUrl}/og-christmas.png`, width: 1200, height: 630, alt: "Stilledev Christmas 2026" }],
  },
  robots: { index: true, follow: true },
};

export default function ChristmasLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
