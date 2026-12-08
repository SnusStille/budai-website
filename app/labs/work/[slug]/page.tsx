import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Showcase", robots: { index: false, follow: false } };
}

/** Retired fictional concept URLs now lead visitors to the real showcase. */
export default async function RetiredLabConceptPage({ params }: Props) {
  await params;
  const h = await headers();
  redirect(h.get("x-budai-lang") === "sv" ? "/sv/labs#showcase" : "/labs#showcase");
}
