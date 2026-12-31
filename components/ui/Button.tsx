"use client";

import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "ghost" | "icon";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-space-950 shadow-lg shadow-accent-deep/25 hover:bg-accent-bright active:bg-accent",
  ghost:
    "border border-transparent bg-transparent text-accent-bright hover:border-accent/25 hover:bg-accent/10",
  icon: "border border-border-subtle bg-space-900/80 text-foreground-muted hover:border-border-strong hover:bg-space-800 hover:text-foreground",
};

const SIZE_CLASSES: Record<ButtonVariant, Record<ButtonSize, string>> = {
  primary: {
    sm: "rounded-lg px-3 py-1.5 text-xs font-semibold",
    md: "rounded-xl px-4 py-2.5 text-sm font-semibold",
    lg: "rounded-xl px-5 py-3 text-sm font-semibold",
  },
  ghost: {
    sm: "rounded-lg px-2.5 py-1.5 text-xs font-medium",
    md: "rounded-xl px-3 py-2 text-sm font-medium",
    lg: "rounded-xl px-4 py-3 text-sm font-medium",
  },
  icon: {
    sm: "size-7 rounded-lg",
    md: "size-8 rounded-lg",
    lg: "size-10 rounded-xl",
  },
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return `inline-flex items-center justify-center gap-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright focus-visible:ring-offset-2 focus-visible:ring-offset-space-950 disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[variant][size]} ${className}`.trim();
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}
