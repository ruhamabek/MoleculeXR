import type { Metadata } from "next";
import { Suspense } from "react";
import {
  MoleculeLibrary,
  MoleculeLibrarySkeleton,
} from "@/components/library/MoleculeLibrary";
import { Badge } from "@/components/ui/Badge";
import { molecules } from "@/data/molecules";

export const metadata: Metadata = {
  title: "MoleculeXR — Molecule Library",
  description:
    "Browse interactive 3D molecular structures and open any molecule in the viewer or AR.",
};

export default function HomePage() {
  const libraryMolecules = molecules.map(
    ({ id, name, formula, category, thumbnailUrl }) => ({
      id,
      name,
      formula,
      category,
      thumbnailUrl,
    }),
  );

  return (
    <main className="mxr-route-transition min-h-screen bg-space-950 text-foreground">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <header className="mb-8 border-b border-border-subtle pb-6 sm:mb-10 sm:pb-8">
          <Badge variant="accent" size="md">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent-bright"
            />
            Interactive 3D &amp; AR Chemistry
          </Badge>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            MoleculeXR
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Explore 10 curated molecular structures in interactive 3D. Filter by
            category or search by name and formula, then select any card to
            inspect its atoms.
          </p>
        </header>

        <Suspense fallback={<MoleculeLibrarySkeleton />}>
          <MoleculeLibrary molecules={libraryMolecules} />
        </Suspense>
      </div>
    </main>
  );
}
