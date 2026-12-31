"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  CategoryFilter,
  type CategoryFilterValue,
} from "@/components/library/CategoryFilter";
import {
  type LibraryMolecule,
  MoleculeCard,
  MoleculeCardSkeleton,
} from "@/components/library/MoleculeCard";
import { SearchBar } from "@/components/library/SearchBar";
import { Button } from "@/components/ui/Button";

const SUBSCRIPT_NORMALIZATION_MAP: Record<string, string> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "⁺": "+",
  "⁻": "-",
};

const SUBSCRIPT_REGEX = /[₀₁₂₃₄₅₆₇₈₉⁺⁻]/g;

const SKELETON_IDS = [
  "sk-1",
  "sk-2",
  "sk-3",
  "sk-4",
  "sk-5",
  "sk-6",
  "sk-7",
  "sk-8",
  "sk-9",
  "sk-10",
] as const;

const emptySubscribe = () => () => {};

function normalizeForSearch(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(
      SUBSCRIPT_REGEX,
      (char) => SUBSCRIPT_NORMALIZATION_MAP[char] ?? char,
    );
}

type MoleculeLibraryProps = {
  molecules: LibraryMolecule[];
};

export function MoleculeLibrarySkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading molecule library">
      <div className="mb-6 flex flex-col gap-4 lg:mb-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="h-10 w-full rounded-xl bg-space-900 motion-safe:animate-pulse lg:max-w-md" />
        <div className="flex flex-wrap gap-2">
          <div className="h-8 w-16 rounded-full bg-space-900 motion-safe:animate-pulse" />
          <div className="h-8 w-24 rounded-full bg-space-900 motion-safe:animate-pulse" />
          <div className="h-8 w-24 rounded-full bg-space-900 motion-safe:animate-pulse" />
          <div className="h-8 w-24 rounded-full bg-space-900 motion-safe:animate-pulse" />
        </div>
      </div>

      <div className="mb-4 h-4 w-40 rounded bg-space-900 motion-safe:animate-pulse" />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {SKELETON_IDS.map((id) => (
          <MoleculeCardSkeleton key={id} />
        ))}
      </div>
    </section>
  );
}

export function MoleculeLibrary({ molecules }: MoleculeLibraryProps) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilterValue>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categoryCounts = useMemo<Record<CategoryFilterValue, number>>(() => {
    const counts: Record<CategoryFilterValue, number> = {
      all: molecules.length,
      organic: 0,
      inorganic: 0,
      biological: 0,
    };

    for (const molecule of molecules) {
      counts[molecule.category] += 1;
    }

    return counts;
  }, [molecules]);

  const filteredMolecules = useMemo(() => {
    const normalizedQuery = normalizeForSearch(searchQuery);

    return molecules.filter((molecule) => {
      const matchesCategory =
        selectedCategory === "all" || molecule.category === selectedCategory;

      if (!matchesCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const normalizedName = normalizeForSearch(molecule.name);
      const normalizedFormula = normalizeForSearch(molecule.formula);

      return (
        normalizedName.includes(normalizedQuery) ||
        normalizedFormula.includes(normalizedQuery)
      );
    });
  }, [molecules, selectedCategory, searchQuery]);

  const hasActiveFilters =
    selectedCategory !== "all" || searchQuery.trim().length > 0;

  if (!isHydrated) {
    return <MoleculeLibrarySkeleton />;
  }

  return (
    <section aria-label="Molecule library">
      <div className="mb-6 flex flex-col gap-4 lg:mb-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-md">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
        <CategoryFilter
          selected={selectedCategory}
          onChange={setSelectedCategory}
          counts={categoryCounts}
        />
      </div>

      <div className="mb-4 flex items-center justify-between gap-3">
        <p aria-live="polite" className="text-xs text-muted sm:text-sm">
          Showing{" "}
          <span className="font-medium text-foreground-soft tabular-nums">
            {filteredMolecules.length}
          </span>{" "}
          of{" "}
          <span className="font-medium text-foreground-soft tabular-nums">
            {molecules.length}
          </span>{" "}
          molecules
        </p>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
          >
            Reset filters
          </Button>
        )}
      </div>

      {filteredMolecules.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filteredMolecules.map((molecule, index) => (
            <MoleculeCard
              key={molecule.id}
              molecule={molecule}
              priority={index < 4}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-space-900/50 px-6 py-16 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-full border border-border-subtle bg-space-800/80 text-muted">
            <svg
              aria-hidden="true"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.75"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            No molecules match your search
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-muted">
            Try a different name or chemical formula, or switch back to all
            categories.
          </p>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="md"
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="mt-5 border-accent/40 bg-accent/15 hover:bg-accent/25"
            >
              Clear filters
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
