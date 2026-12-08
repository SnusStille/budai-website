import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import ScrollReveal from "@/components/ui/ScrollReveal";

export default function FounderInterlude() {
  const { lang } = useLang();
  const sv = lang === "sv";

  return (
    <section className="founder-interlude" aria-labelledby="founder-interlude-title">
      <div className="founder-interlude-inner">
        <ScrollReveal className="founder-portrait-composition">
          <div className="founder-portrait-frame">
            <picture>
              <source srcSet="/oliver-stille-stilledev.webp" type="image/webp" />
              <Image
                src="/oliver-stille-stilledev.jpg"
                alt="Oliver Stille, founder of Stilledev."
                width={928}
                height={1152}
                sizes="(max-width: 767px) calc(100vw - 48px), 42vw"
                className="founder-portrait-image"
                priority={false}
              />
            </picture>
            <span className="founder-portrait-corner" aria-hidden="true" />
          </div>
          <div className="founder-portrait-caption">
            <span>OLIVER STILLE</span>
            <span>{sv ? "GRUNDARE / SVERIGE" : "FOUNDER / SWEDEN"}</span>
          </div>
        </ScrollReveal>

        <ScrollReveal className="founder-interlude-copy" delay={0.1}>
          <span className="founder-interlude-kicker"><i aria-hidden="true" />{sv ? "PERSONEN BAKOM STILLEDEV" : "THE PERSON BEHIND STILLEDEV"}</span>
          <h2 id="founder-interlude-title">Oliver Stille</h2>
          <p className="founder-interlude-role">{sv ? "Grundare av Stilledev" : "Founder of Stilledev"}</p>
          <p className="founder-interlude-statement">
            {sv
              ? "Bygger digitala produkter, AI-lösningar och intelligent mjukvara."
              : "Building digital products, AI solutions and intelligent software."}
          </p>
          <Link href={sv ? "/sv/oliver-stille" : "/oliver-stille"} className="founder-interlude-link">
            {sv ? "Lär känna Oliver och studion" : "Meet Oliver and the studio"}<ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}
