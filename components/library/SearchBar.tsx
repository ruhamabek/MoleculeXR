"use client";

import { useId } from "react";
import { Button } from "@/components/ui/Button";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function SearchBar({
  value,
  onChange,
  placeholder = "Search by name or formula (e.g. Water, H2O)…",
}: SearchBarProps) {
  const inputId = useId();

  return (
    <div className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Search molecules by name or formula
      </label>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>

      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className="w-full rounded-xl border border-border-subtle bg-space-900/70 py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-subtle backdrop-blur-md transition duration-200 hover:border-border-strong focus-visible:border-accent-bright/65 focus-visible:shadow-md focus-visible:shadow-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright [&::-webkit-search-cancel-button]:hidden"
      />

      {value.length > 0 && (
        <Button
          variant="icon"
          size="sm"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 border-transparent bg-transparent"
        >
          <svg
            aria-hidden="true"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </Button>
      )}
    </div>
  );
}
