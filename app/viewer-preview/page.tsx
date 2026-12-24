"use client";

import Link from "next/link";
import { useState } from "react";
import AtomInspector, { parseAtomSymbol } from "@/components/ui/AtomInspector";
import MoleculeCanvas from "@/components/viewer/MoleculeCanvas";
import { getElement } from "@/data/elements";
import { molecules } from "@/data/molecules";

export default function ViewerPreviewPage() {
  const [selectedId, setSelectedId] = useState(molecules[0].id);
  const [selectedAtom, setSelectedAtom] = useState<string | null>(null);

  const selectedMolecule =
    molecules.find((molecule) => molecule.id === selectedId) ?? molecules[0];

  function handleAtomSelect(meshName: string) {
    const symbol = parseAtomSymbol(meshName);
    if (!symbol || !getElement(symbol)) {
      return;
    }
    setSelectedAtom(meshName);
  }

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-slate-100 sm:p-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 sm:text-sm"
            >
              <span aria-hidden="true">←</span>
              Back to library
            </Link>
            <h1 className="mt-1 text-2xl font-semibold">
              Molecule viewer preview
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Drag to rotate, scroll or pinch to zoom, and click an atom to
              inspect its element properties.
            </p>
          </div>

          <label
            className="flex w-fit flex-col gap-1.5 text-sm"
            htmlFor="preview-model"
          >
            Molecule
            <select
              className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              id="preview-model"
              onChange={(event) => {
                setSelectedId(event.currentTarget.value);
                setSelectedAtom(null);
              }}
              value={selectedMolecule.id}
            >
              {molecules.map((molecule) => (
                <option key={molecule.id} value={molecule.id}>
                  {molecule.name} ({molecule.formula})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-start">
          <div className="h-[min(65vh,42rem)] min-h-80 min-w-0 flex-1">
            <MoleculeCanvas
              modelUrl={selectedMolecule.modelUrl}
              onAtomSelect={handleAtomSelect}
              selectedAtom={selectedAtom}
            />
          </div>

          <AtomInspector
            selectedAtom={selectedAtom}
            molecule={selectedMolecule}
            onClear={() => setSelectedAtom(null)}
          />
        </div>
      </div>
    </main>
  );
}
