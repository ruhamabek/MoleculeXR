"use client";

import Link from "next/link";
import { useState } from "react";
import ARViewer from "@/components/ar/ARViewer";
import AtomInspector, {
  type InspectorMolecule,
  parseAtomSymbol,
} from "@/components/ui/AtomInspector";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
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
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  function handleAtomSelect(meshName: string) {
    const symbol = parseAtomSymbol(meshName);
    if (!symbol || !getElement(symbol)) {
      return;
    }
    setSelectedAtom(meshName);
  }

  return (
    <>
      <header className="absolute inset-x-3 top-3 z-30 flex h-16 items-center justify-between gap-2 rounded-2xl border border-accent/20 bg-space-950/75 px-2 shadow-2xl shadow-accent/10 backdrop-blur-xl sm:px-4">
        <Link
          href="/"
          className={buttonClasses({
            variant: "ghost",
            size: "md",
          })}
        >
          ← Library
        </Link>
        <div className="flex min-w-0 flex-col items-center sm:flex-row sm:gap-3">
          <h1 className="max-w-full truncate font-semibold text-foreground sm:text-xl">
            {molecule.name}
          </h1>
          <span className="font-mono text-sm text-accent-bright">
            {molecule.formula}
          </span>
        </div>
        <Button
          variant="ghost"
          size="md"
          aria-haspopup="dialog"
          onClick={() => setIsInfoOpen(true)}
        >
          ⓘ Info
        </Button>
      </header>

      <MoleculeCanvas
        fullscreen
        modelUrl={molecule.modelUrl}
        onAtomSelect={handleAtomSelect}
        selectedAtom={selectedAtom}
      />

      <div
        className={`md:absolute md:right-4 md:top-24 md:bottom-28 md:z-20 md:overflow-y-auto md:rounded-2xl md:transition-[opacity,transform] md:duration-200 md:ease-out ${
          selectedAtom
            ? "md:pointer-events-auto md:translate-x-0 md:opacity-100"
            : "md:pointer-events-none md:translate-x-4 md:opacity-0"
        }`}
      >
        <AtomInspector
          selectedAtom={selectedAtom}
          onClear={() => setSelectedAtom(null)}
          hideMobilePlaceholder
          className="md:static!"
        />
      </div>

      {!selectedAtom && (
        <p className="pointer-events-none absolute inset-x-0 bottom-28 text-center text-xs text-foreground-muted sm:text-sm [@media(max-height:520px)]:hidden">
          Drag to rotate · Pinch or scroll to zoom · Tap an atom
        </p>
      )}

      <div
        className={`absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 max-h-[calc(100dvh-7rem)] w-fit max-w-[min(21rem,100%-2rem)] overflow-y-auto rounded-xl border border-border-subtle bg-space-950/80 text-right backdrop-blur-md transition-opacity duration-200 [&_output]:p-3 [&_div]:items-end ${
          selectedAtom ? "hidden md:block md:max-h-20" : ""
        }`}
      >
        <ARViewer modelUrl={molecule.modelUrl} modelName={molecule.name} />
      </div>

      <Modal
        open={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        title={molecule.name}
        headerMeta={
          <Badge variant={molecule.category} size="sm" className="uppercase">
            {molecule.category}
          </Badge>
        }
      >
        <p className="mt-1 font-mono text-sm text-accent-bright">
          {molecule.formula}
        </p>
        {molecule.description && (
          <p className="mt-4 leading-relaxed text-foreground-muted">
            {molecule.description}
          </p>
        )}
        {molecule.labels?.length ? (
          <div className="mt-6 border-t border-border-subtle pt-4">
            <label
              htmlFor="atom-picker"
              className="text-sm font-medium text-foreground-soft"
            >
              Inspect an atom
            </label>
            <select
              id="atom-picker"
              value={selectedAtom ?? ""}
              className="mt-2 w-full rounded-xl border border-border-subtle bg-space-950 p-3 text-foreground transition-colors hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright"
              onChange={(event) => {
                handleAtomSelect(event.target.value);
                setIsInfoOpen(false);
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
      </Modal>
    </>
  );
}
