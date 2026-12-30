import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import type { Molecule, MoleculeCategory } from "@/types/molecule";

const CATEGORY_LABELS: Record<MoleculeCategory, string> = {
  organic: "Organic",
  inorganic: "Inorganic",
  biological: "Biological",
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
  return (
    <Link
      href={`/viewer/${molecule.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-space-900/65 shadow-lg shadow-space-950/60 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-accent/55 hover:bg-space-850/90 hover:shadow-xl hover:shadow-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright focus-visible:ring-offset-2 focus-visible:ring-offset-space-950"
    >
      <div className="relative aspect-square w-full overflow-hidden border-b border-border-subtle bg-radial from-space-800 via-space-900 to-space-950">
        <Image
          src={molecule.thumbnailUrl}
          alt={`${molecule.name} 3D molecular structure`}
          fill
          priority={priority}
          sizes="(max-width: 639px) 50vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-105 group-focus-visible:scale-105"
        />
        <Badge
          variant={molecule.category}
          className="absolute left-2.5 top-2.5 sm:left-3 sm:top-3"
        >
          {CATEGORY_LABELS[molecule.category]}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-1 p-3 sm:p-4">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-accent-bright sm:text-base">
            {molecule.name}
          </h2>
          <p className="mt-0.5 truncate font-mono text-xs text-accent-bright/90 sm:text-sm">
            {molecule.formula}
          </p>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-foreground-muted transition-colors group-hover:text-accent-bright sm:text-xs">
          <span>Explore in 3D</span>
          <svg
            aria-hidden="true"
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 sm:size-4"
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
      className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-space-900/60"
    >
      <div className="aspect-square w-full bg-space-800/80 motion-safe:animate-pulse" />
      <div className="flex flex-col gap-2 p-3 sm:p-4">
        <div className="h-4 w-3/4 rounded-md bg-space-800 motion-safe:animate-pulse sm:h-5" />
        <div className="h-3.5 w-1/2 rounded-md bg-space-800/70 motion-safe:animate-pulse sm:h-4" />
        <div className="mt-2 h-3 w-20 rounded-md bg-space-800/50 motion-safe:animate-pulse sm:h-3.5" />
      </div>
    </div>
  );
}
