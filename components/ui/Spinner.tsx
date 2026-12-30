"use client";

type SpinnerSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<SpinnerSize, string> = {
  sm: "size-4 border-2",
  md: "size-5 border-2",
  lg: "size-8 border-[3px]",
};

type SpinnerProps = {
  label?: string;
  size?: SpinnerSize;
  className?: string;
};

export function Spinner({ label, size = "md", className = "" }: SpinnerProps) {
  return (
    <output
      aria-live="polite"
      className={`inline-flex items-center gap-3 text-sm text-foreground-soft ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className={`shrink-0 rounded-full border-space-800 border-t-accent-bright motion-safe:animate-spin ${SIZE_CLASSES[size]}`}
      />
      {label ? <span>{label}</span> : <span className="sr-only">Loading</span>}
    </output>
  );
}
