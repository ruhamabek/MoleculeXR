import type { ReactNode } from "react";
import type { MoleculeCategory } from "@/types/molecule";

export type BadgeVariant = MoleculeCategory | "accent" | "neutral";
export type BadgeSize = "sm" | "md";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  organic:
    "border-category-organic-border bg-category-organic-tint text-category-organic",
  inorganic: "border-accent/25 bg-accent/15 text-accent-bright",
  biological:
    "border-category-biological-border bg-category-biological-tint text-category-biological",
  accent: "border-accent/25 bg-accent/10 text-accent-bright",
  neutral: "border-border-subtle bg-space-800/90 text-foreground-muted",
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-[11px] sm:px-2.5 sm:text-xs",
  md: "px-3 py-1 text-xs",
};

type BadgeProps = {
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
  children: ReactNode;
};

export function Badge({
  variant = "neutral",
  size = "sm",
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium leading-tight backdrop-blur-sm ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
