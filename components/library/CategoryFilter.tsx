"use client";

import type { MoleculeCategory } from "@/types/molecule";

export type CategoryFilterValue = "all" | MoleculeCategory;

const CATEGORY_OPTIONS: ReadonlyArray<{
  value: CategoryFilterValue;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "organic", label: "Organic" },
  { value: "inorganic", label: "Inorganic" },
  { value: "biological", label: "Biological" },
];

type CategoryFilterProps = {
  selected: CategoryFilterValue;
  onChange: (category: CategoryFilterValue) => void;
  counts?: Partial<Record<CategoryFilterValue, number>>;
};

export function CategoryFilter({
  selected,
  onChange,
  counts,
}: CategoryFilterProps) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2 border-0 p-0">
      <legend className="sr-only">Filter molecules by category</legend>
      {CATEGORY_OPTIONS.map((option) => {
        const isActive = selected === option.value;
        const count = counts?.[option.value];

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright focus-visible:ring-offset-2 focus-visible:ring-offset-space-950 sm:px-3.5 sm:text-sm ${
              isActive
                ? "border-accent/65 bg-accent/15 text-accent-bright shadow-md shadow-accent/15"
                : "border-border-subtle bg-space-900/65 text-foreground-muted hover:border-border-strong hover:bg-space-800/90 hover:text-foreground"
            }`}
          >
            <span>{option.label}</span>
            {typeof count === "number" && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums ${
                  isActive
                    ? "bg-accent/20 text-accent-bright"
                    : "bg-white/5 text-muted"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </fieldset>
  );
}
