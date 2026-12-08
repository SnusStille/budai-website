import type { Metadata } from "next";
import { headers } from "next/headers";
import FounderProfile from "@/components/sections/FounderProfile";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://stilledev.se").replace(/\/$/, "");
const canonical = `${siteUrl}/oliver-stille`;
const title = "Oliver Stille — Founder of Stilledev";
const description = "Oliver Stille is the founder of Stilledev, a Swedish software studio focused on digital development and AI. Discover the studio and BudAI.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  authors: [{ name: "Oliver Stille", url: canonical }],
  creator: "Oliver Stille · Stilledev",
  alternates: {
    canonical,
    languages: { en: canonical, sv: `${siteUrl}/sv/oliver-stille`, "x-default": canonical },
  },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: canonical,
    siteName: "Stilledev",
    title,
    description,
    images: [{ url: "/oliver-stille-stilledev.jpg", width: 928, height: 1152, alt: "Oliver Stille, founder of Stilledev." }],
    locale: "en_US",
    alternateLocale: ["sv_SE"],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/oliver-stille-stilledev.jpg"] },
  keywords: ["Oliver Stille", "Stilledev", "Founder", "Swedish software studio", "digital development", "AI"],
};

export default async function OliverStillePage() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return <FounderProfile nonce={nonce} />;
}
