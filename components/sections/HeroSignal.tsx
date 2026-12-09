import Image from "next/image";

/** Preview of the same Playground visitors can open from the primary action. */
export default function HeroSignal({ sv = false }: { sv?: boolean }) {
  return (
    <aside className="hero-product-preview" aria-label="BudAI Playground">
      <figure>
        <a href="#playground" aria-label={sv ? "Prova arbetsytan i Playground" : "Try the workspace in Playground"}>
          <Image
            src={sv ? "/budai-playground-plan-sv.webp" : "/budai-playground-plan-en.webp"}
            alt={sv ? "Exempel i BudAI Playground där en bokningsidé blir en veckoplan." : "A booking idea becomes a weekly plan in this BudAI Playground example."}
            width={1100}
            height={550}
            sizes="(max-width: 900px) 90vw, 50vw"
            loading="eager"
          />
        </a>
        <figcaption>{sv ? "Playground-exempel · Från idé till veckoplan" : "Playground example · From idea to weekly plan"}</figcaption>
      </figure>
    </aside>
  );
}
