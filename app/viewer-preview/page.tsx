"use client";

import Link from "next/link";
import { useState } from "react";
import AtomInspector, { parseAtomSymbol } from "@/components/ui/AtomInspector";
import { buttonClasses } from "@/components/ui/Button";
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
    <main className="mxr-route-transition mxr-space-backdrop min-h-screen p-4 text-foreground sm:p-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className={buttonClasses({
                variant: "ghost",
                size: "sm",
                className: "-ml-2.5",
              })}
            >
              <span aria-hidden="true">←</span>
              Back to library
            </Link>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
              Molecule viewer preview
            </h1>
            <p className="mt-1 text-sm text-muted">
              Drag to rotate, scroll or pinch to zoom, and click an atom to
              inspect its element properties.
            </p>
          </div>

          <label
            className="flex w-fit flex-col gap-1.5 text-sm text-foreground-soft"
            htmlFor="preview-model"
          >
            Molecule
            <select
              className="rounded-xl border border-border-subtle bg-space-900 px-3 py-2 text-foreground transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright"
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
