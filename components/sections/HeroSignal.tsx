import Image from "next/image";

/** Preview of the same Playground visitors can open from the primary action. */
export default function HeroSignal({ sv = false }: { sv?: boolean }) {
  return (
    <aside className="hero-product-preview" aria-label="BudAI Playground">
      <figure>
        <a href="#playground" aria-label={sv ? "Prova arbetsytan i Playground" : "Try the workspace in Playground"}>
          <Image
            src="/budai-playground-preview.webp"
            alt={sv ? "BudAI Playground med verktyg för att skriva, analysera och utforska idéer" : "BudAI Playground with tools for writing, analysis and exploring ideas"}
            width={1100}
            height={518}
            sizes="(max-width: 860px) 90vw, 42vw"
            loading="eager"
          />
        </a>
        <figcaption>BudAI Playground</figcaption>
      </figure>
    </aside>
  );
}
