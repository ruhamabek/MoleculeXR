"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import ARViewer from "@/components/ar/ARViewer";
import AtomInspector, {
  type InspectorMolecule,
  parseAtomSymbol,
} from "@/components/ui/AtomInspector";
import MoleculeCanvas from "@/components/viewer/MoleculeCanvas";
import { getElement } from "@/data/elements";

export type ViewerMolecule = InspectorMolecule & {
  modelUrl: string;
  labels?: string[];
};

type MoleculeViewerProps = {
  molecule: ViewerMolecule;
};

export default function MoleculeViewer({ molecule }: MoleculeViewerProps) {
  const [selectedAtom, setSelectedAtom] = useState<string | null>(null);
  const info = useRef<HTMLDialogElement>(null);

  function handleAtomSelect(meshName: string) {
    const symbol = parseAtomSymbol(meshName);
    if (!symbol || !getElement(symbol)) {
      return;
    }
    setSelectedAtom(meshName);
  }

  const control =
    "rounded-xl px-3 py-3 text-sm font-medium text-cyan-200 hover:bg-cyan-300/10 focus-visible:ring-2 focus-visible:ring-cyan-300";
  return (
    <>
      <header className="absolute inset-x-3 top-3 z-30 flex h-16 items-center justify-between gap-1 rounded-2xl border border-white/10 bg-slate-950/75 px-1 shadow-xl backdrop-blur-lg sm:px-4">
        <Link href="/" className={control}>
          ← Library
        </Link>
        <div className="flex min-w-0 flex-col items-center sm:flex-row sm:gap-3">
          <h1 className="max-w-full truncate font-semibold sm:text-xl">
            {molecule.name}
          </h1>
          <span className="font-mono text-sm text-cyan-300">
            {molecule.formula}
          </span>
        </div>
        <button
          type="button"
          aria-haspopup="dialog"
          className={control}
          onClick={() => info.current?.showModal()}
        >
          ⓘ Info
        </button>
      </header>

      <MoleculeCanvas
        fullscreen
        modelUrl={molecule.modelUrl}
        onAtomSelect={handleAtomSelect}
        selectedAtom={selectedAtom}
      />

      {selectedAtom ? (
        <div className="md:absolute md:right-4 md:top-24 md:bottom-28 md:z-20 md:overflow-y-auto md:rounded-2xl">
          <AtomInspector
            selectedAtom={selectedAtom}
            onClear={() => setSelectedAtom(null)}
            className="md:static!"
          />
        </div>
      ) : (
        <p className="pointer-events-none absolute inset-x-0 bottom-28 text-center text-xs text-slate-300 sm:text-sm [@media(max-height:520px)]:hidden">
          Drag to rotate · Pinch or scroll to zoom · Tap an atom
        </p>
      )}

      <div
        className={`absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 max-h-[calc(100dvh-7rem)] w-fit max-w-[min(21rem,100%-2rem)] overflow-y-auto rounded-xl bg-slate-950/80 text-right backdrop-blur-md [&_output]:block [&_output]:p-3 [&_div]:items-end ${selectedAtom ? "hidden md:block md:max-h-20" : ""}`}
      >
        <ARViewer modelUrl={molecule.modelUrl} modelName={molecule.name} />
      </div>

      <dialog
        ref={info}
        aria-labelledby="info-title"
        onKeyDown={(event) => event.stopPropagation()}
        className="m-auto max-h-[85dvh] w-[min(28rem,92vw)] overflow-y-auto rounded-3xl border border-white/15 bg-slate-900 p-6 text-slate-100 shadow-2xl backdrop:bg-slate-950/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-cyan-300">
              {molecule.category}
            </p>
            <h2 id="info-title" className="mt-1 text-2xl font-semibold">
              {molecule.name}
            </h2>
            <p className="font-mono text-cyan-200">{molecule.formula}</p>
          </div>
          <form method="dialog">
            <button type="submit" className={control}>
              Close
            </button>
          </form>
        </div>
        <p className="mt-4 leading-relaxed text-slate-300">
          {molecule.description}
        </p>
        {molecule.labels?.length ? (
          <div className="mt-6 border-t border-white/10 pt-4">
            <label htmlFor="atom-picker" className="text-sm font-medium">
              Inspect an atom
            </label>
            <select
              id="atom-picker"
              value={selectedAtom ?? ""}
              className="mt-2 w-full rounded-xl border border-white/15 bg-slate-950 p-3 focus-visible:ring-2 focus-visible:ring-cyan-300"
              onChange={(event) => {
                handleAtomSelect(event.target.value);
                info.current?.close();
              }}
            >
              <option value="" disabled>
                Choose from {molecule.labels.length} atoms
              </option>
              {molecule.labels.map((label) => (
                <option key={label} value={label}>
                  {getElement(parseAtomSymbol(label) ?? "")?.name} · {label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
