"use client";

import { useState } from "react";
import ARViewer from "@/components/ar/ARViewer";
import AtomInspector, {
  type InspectorMolecule,
  parseAtomSymbol,
} from "@/components/ui/AtomInspector";
import MoleculeCanvas from "@/components/viewer/MoleculeCanvas";
import { getElement } from "@/data/elements";

export type ViewerMolecule = InspectorMolecule & {
  modelUrl: string;
};

type MoleculeViewerProps = {
  molecule: ViewerMolecule;
};

export default function MoleculeViewer({ molecule }: MoleculeViewerProps) {
  const [selectedAtom, setSelectedAtom] = useState<string | null>(null);

  function handleAtomSelect(meshName: string) {
    const symbol = parseAtomSymbol(meshName);
    if (!symbol || !getElement(symbol)) {
      return;
    }
    setSelectedAtom(meshName);
  }

  return (
    <>
      <div className="border-b border-white/10 pb-4 pt-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
            {molecule.name}
          </h1>
          <span className="font-mono text-sm font-medium text-cyan-300 sm:text-base">
            {molecule.formula}
          </span>
        </div>

        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          Drag to rotate, scroll or pinch to zoom, and click an atom to inspect
          its element properties.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-start">
        <div className="h-[min(65vh,44rem)] min-h-80 min-w-0 flex-1">
          <MoleculeCanvas
            modelUrl={molecule.modelUrl}
            onAtomSelect={handleAtomSelect}
            selectedAtom={selectedAtom}
          />
        </div>

        <AtomInspector
          selectedAtom={selectedAtom}
          molecule={molecule}
          onClear={() => setSelectedAtom(null)}
        />
      </div>

      <div className="mt-4">
        <ARViewer modelUrl={molecule.modelUrl} modelName={molecule.name} />
      </div>
    </>
  );
}
