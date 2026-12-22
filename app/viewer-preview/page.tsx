"use client";

import { useState } from "react";
import MoleculeCanvas from "@/components/viewer/MoleculeCanvas";

const previewModels = [
  { name: "Water", url: "/models/water.glb" },
  { name: "Caffeine", url: "/models/caffeine.glb" },
];

export default function ViewerPreviewPage() {
  const [modelUrl, setModelUrl] = useState(previewModels[0].url);
  const [selectedAtom, setSelectedAtom] = useState<string | null>(null);

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-slate-100 sm:p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-semibold">Molecule viewer preview</h1>
        <p className="mt-2 text-sm text-slate-400">
          Drag to rotate, scroll or pinch to zoom, and click a mesh to see its
          name.
        </p>

        <label
          className="mt-5 flex w-fit flex-col gap-2 text-sm"
          htmlFor="preview-model"
        >
          Molecule
          <select
            className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            id="preview-model"
            onChange={(event) => {
              setModelUrl(event.currentTarget.value);
              setSelectedAtom(null);
            }}
            value={modelUrl}
          >
            {previewModels.map((model) => (
              <option key={model.url} value={model.url}>
                {model.name}
              </option>
            ))}
          </select>
        </label>

        <div className="mt-5 h-[min(70vh,48rem)] min-h-80">
          <MoleculeCanvas modelUrl={modelUrl} onAtomSelect={setSelectedAtom} />
        </div>

        <p aria-live="polite" className="mt-4 text-sm text-slate-300">
          {selectedAtom
            ? `Selected mesh: ${selectedAtom}`
            : "No mesh selected yet."}
        </p>
      </div>
    </main>
  );
}
