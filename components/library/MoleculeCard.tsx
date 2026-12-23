import Image from "next/image";
import Link from "next/link";
import type { Molecule, MoleculeCategory } from "@/types/molecule";

const CATEGORY_STYLES: Record<
  MoleculeCategory,
  { label: string; className: string }
> = {
  organic: {
    label: "Organic",
    className: "border-emerald-400/25 bg-emerald-500/15 text-emerald-300",
  },
  inorganic: {
    label: "Inorganic",
    className: "border-cyan-400/25 bg-cyan-500/15 text-cyan-300",
  },
  biological: {
    label: "Biological",
    className: "border-violet-400/25 bg-violet-500/15 text-violet-300",
  },
};

export type LibraryMolecule = Pick<
  Molecule,
  "id" | "name" | "formula" | "category" | "thumbnailUrl"
>;

type MoleculeCardProps = {
  molecule: LibraryMolecule;
  priority?: boolean;
};

export function MoleculeCard({
  molecule,
  priority = false,
}: MoleculeCardProps) {
  const category = CATEGORY_STYLES[molecule.category];

  return (
    <Link
      href={`/viewer/${molecule.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/75 transition duration-200 hover:-translate-y-0.5 hover:border-cyan-400/40 hover:bg-slate-900 hover:shadow-lg hover:shadow-cyan-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-slate-800/80">
        <Image
          src={molecule.thumbnailUrl}
          alt={`${molecule.name} 3D molecular structure`}
          fill
          priority={priority}
          sizes="(max-width: 639px) 50vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-105 group-focus-visible:scale-105"
        />
        <span
          className={`absolute left-2.5 top-2.5 rounded-full border px-2 py-0.5 text-[11px] font-medium backdrop-blur-sm sm:left-3 sm:top-3 sm:px-2.5 sm:text-xs ${category.className}`}
        >
          {category.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-1 p-3 sm:p-4">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-slate-100 transition-colors group-hover:text-cyan-200 sm:text-base">
            {molecule.name}
          </h2>
          <p className="mt-0.5 truncate font-mono text-xs text-cyan-300/90 sm:text-sm">
            {molecule.formula}
          </p>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 sm:text-xs">
          <span>Explore in 3D</span>
          <svg
            aria-hidden="true"
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-cyan-300 sm:size-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

export function MoleculeCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60"
    >
      <div className="aspect-square w-full animate-pulse bg-slate-800/80" />
      <div className="flex flex-col gap-2 p-3 sm:p-4">
        <div className="h-4 w-3/4 animate-pulse rounded-md bg-slate-800 sm:h-5" />
        <div className="h-3.5 w-1/2 animate-pulse rounded-md bg-slate-800/70 sm:h-4" />
        <div className="mt-2 h-3 w-20 animate-pulse rounded-md bg-slate-800/50 sm:h-3.5" />
      </div>
    </div>
  );
}
