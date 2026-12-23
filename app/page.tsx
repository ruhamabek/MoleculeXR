import type { Metadata } from "next";
import { Suspense } from "react";
import {
  MoleculeLibrary,
  MoleculeLibrarySkeleton,
} from "@/components/library/MoleculeLibrary";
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
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <header className="mb-8 border-b border-white/10 pb-6 sm:mb-10 sm:pb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-cyan-300"
            />
            Interactive 3D &amp; AR Chemistry
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
            MoleculeXR
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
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
