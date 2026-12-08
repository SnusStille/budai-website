import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import StandalonePageShell from "@/components/site/StandalonePageShell";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://stilledev.se").replace(/\/$/, "");

export default function FounderProfile({ sv = false, nonce }: { sv?: boolean; nonce?: string }) {
  const home = sv ? "/sv" : "/";
  const contact = sv ? "/sv/contact" : "/contact";
  const labs = sv ? "/sv/labs" : "/labs";
  const profilePath = sv ? "/sv/oliver-stille" : "/oliver-stille";
  const canonical = `${siteUrl}${profilePath}`;
  const profilePage = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${canonical}#profile`,
    url: canonical,
    name: sv ? "Oliver Stille — grundare av Stilledev" : "Oliver Stille — Founder of Stilledev",
    mainEntity: { "@id": `${siteUrl}/#person` },
  };

  return (
    <StandalonePageShell
      title="Oliver Stille"
      eyebrow={sv ? "STILLEDEV · GRUNDARE" : "STILLEDEV · FOUNDER"}
      icon="founder"
      lang={sv ? "sv" : "en"}
      enHref="/oliver-stille"
      svHref="/sv/oliver-stille"
      backHref={home}
      wide
    >
      <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePage).replace(/</g, "\\u003c") }} />
      <div className="founder-profile">
        <div className="founder-profile-intro">
          <div className="founder-profile-portrait">
            <picture>
              <source srcSet="/oliver-stille.webp" type="image/webp" />
              <Image src="/oliver-stille.jpg" alt="Oliver Stille, founder of Stilledev." width={928} height={1152} sizes="(max-width: 767px) calc(100vw - 80px), 300px" priority fetchPriority="high" />
            </picture>
          </div>
          <div>
            <p className="standalone-profile-lead text-base leading-relaxed text-white sm:text-lg">
              {sv
                ? "Grundare av Stilledev — en svensk mjukvarustudio för digital utveckling och AI."
                : "Founder of Stilledev — a Swedish software studio focused on digital development and AI."}
            </p>
            <p className="founder-profile-quote">
              {sv ? "Bygger digitala produkter, AI-lösningar och intelligent mjukvara." : "Building digital products, AI solutions and intelligent software."}
            </p>
            <div className="founder-profile-meta">
              <span>{sv ? "Grundare & utvecklare" : "Founder & developer"}</span>
              <i aria-hidden="true" />
              <span>{sv ? "Sverige" : "Sweden"}</span>
            </div>
          </div>
        </div>
        <div className="founder-profile-grid">
          <section>
            <h2>{sv ? "Fokus" : "Focus"}</h2>
            <p>{sv
              ? "Digitala produkter, tillämpad AI och tydliga gränssnitt som gör avancerad teknik enkel att använda."
              : "Digital products, applied AI and clear interfaces that make advanced technology feel simple."}</p>
            <div className="founder-profile-tags"><span>{sv ? "Digitala produkter" : "Digital products"}</span><span>{sv ? "Tillämpad AI" : "Applied AI"}</span><span>SV / EN</span></div>
          </section>
          <section>
            <h2>Stilledev</h2>
            <p>{sv
              ? "Stilledev bygger BudAI, en AI-arbetsyta för skrivande, planering och analys på svenska och engelska."
              : "Stilledev builds BudAI, an AI workspace for writing, planning and analysis in Swedish and English."}</p>
          </section>
        </div>
      </div>
      <div className="standalone-page-actions">
        <Link href={labs} className="standalone-page-action standalone-page-action-primary">
          <FlaskConical size={14} aria-hidden="true" />{sv ? "Stilledev Labs" : "Stilledev Labs"}<ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <Link href={home} className="standalone-page-action">
          {sv ? "Utforska BudAI" : "Explore BudAI"}<ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <Link href={contact} className="standalone-page-action">
          {sv ? "Kontakta Stilledev" : "Contact Stilledev"}<ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <a className="standalone-page-action" href="https://www.linkedin.com/in/oliver-stille-8bb48a403/" target="_blank" rel="noopener noreferrer">
          LinkedIn<ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </StandalonePageShell>
  );
}
