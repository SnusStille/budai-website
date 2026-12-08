"use client";

import BudAILogo from "./BudAILogo";
import StilledevWordmark from "./StilledevWordmark";

type Size = "xs" | "sm" | "md" | "lg" | "xl";

/** The established Confluence mark is Stilledev's corporate symbol. */
export default function StilledevBrandLockup({
  size = "sm",
  animated = false,
  variant = "dark",
  className = "",
  mode = "idle",
}: {
  size?: Size;
  animated?: boolean;
  variant?: "dark" | "light";
  className?: string;
  mode?: "idle" | "thinking";
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} data-stilledev-brand>
      <BudAILogo size={size} animated={animated} variant={variant} mode={mode} label="Stilledev" />
      <StilledevWordmark size={size} variant={variant} />
    </span>
  );
}
