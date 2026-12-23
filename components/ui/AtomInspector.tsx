"use client";

import { useCallback, useEffect, useState } from "react";
import { getElement } from "@/data/elements";
import type { ElementInfo, Molecule, MoleculeCategory } from "@/types/molecule";

const ATOM_SYMBOL_REGEX = /^([A-Z][a-z]?)/;

/**
 * Fallback 1-2 sentence educational descriptions used until Issue #11
 * populates `description` directly inside `data/elements.ts`.
 */
const ELEMENT_DESCRIPTIONS: Record<string, string> = {
  H: "Hydrogen is the lightest and most abundant element in the universe. With a single valence electron, it readily forms covalent and hydrogen bonds that shape water and organic molecules.",
  C: "Carbon is the chemical backbone of organic life, capable of forming four stable covalent bonds. It links into chains, branches, and aromatic rings across fuels, medicines, and biomolecules.",
  N: "Nitrogen commonly forms three covalent bonds and carries a lone electron pair that makes it vital to amines, amino acids, and nucleic acids. In rings like caffeine and DNA bases, it tunes polarity and hydrogen bonding.",
  O: "Oxygen is a highly electronegative element that strongly attracts shared electrons in covalent bonds. That pull creates polar regions in water, sugars, and alcohols, driving how molecules interact.",
  P: "Phosphorus acts as a key structural and energy-transfer element in biology. In phosphate groups within ATP and DNA, it forms high-energy bonds and links the sugar-phosphate backbone.",
  S: "Sulfur belongs to the oxygen group and forms versatile bonds in amino acids and cofactors. Its ability to bridge atoms helps stabilize three-dimensional protein structures.",
  Na: "Sodium is a reactive alkali metal that readily donates its outer 3s electron to form a positively charged Na+ ion. In ionic crystals like table salt, it packs in a repeating lattice with chloride ions.",
  Cl: "Chlorine is a halogen with seven valence electrons that strongly attracts an extra electron to complete its shell. As a Cl- ion, it balances positive metal ions in salts and biological fluids.",
  Ca: "Calcium is an alkaline earth metal essential for cell signaling, enzyme activation, and mineralized bone structure. It loses two valence electrons to form a doubly charged Ca2+ ion.",
};

const CATEGORY_LABELS: Record<MoleculeCategory, string> = {
  organic: "Organic",
  inorganic: "Inorganic",
  biological: "Biological",
};

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

function formatElectronConfiguration(config: string): string {
  return config.replace(
    /([spdf])(\d+)/g,
    (_, subshell: string, count: string) =>
      `${subshell}${count.replace(/\d/g, (digit) => SUPERSCRIPT_DIGITS[digit] ?? digit)}`,
  );
}

/**
 * Extracts the leading element symbol (e.g. "O_1" -> "O", "Na.002" -> "Na")
 * from a 3D mesh name emitted by `MoleculeCanvas`'s `onAtomSelect`.
 */
export function parseAtomSymbol(meshName: string | null): string | null {
  if (!meshName) {
    return null;
  }

  const match = meshName.trim().match(ATOM_SYMBOL_REGEX);
  return match ? match[1] : null;
}

export type InspectorMolecule = Pick<
  Molecule,
  "id" | "name" | "formula" | "category" | "description" | "atoms"
> & {
  atomCount?: number;
};

export type AtomInspectorProps = {
  selectedAtom: string | null;
  molecule?: InspectorMolecule;
  onClear?: () => void;
  onClose?: () => void;
  className?: string;
};

function resolveSelectedElement(
  selectedAtom: string | null,
): ElementInfo | undefined {
  const symbol = parseAtomSymbol(selectedAtom);
  if (!symbol) {
    return undefined;
  }
  return getElement(symbol);
}

export default function AtomInspector({
  selectedAtom,
  molecule,
  onClear,
  onClose,
  className = "",
}: AtomInspectorProps) {
  const [prevSelectedAtom, setPrevSelectedAtom] = useState<string | null>(
    selectedAtom,
  );
  const [dismissedAtom, setDismissedAtom] = useState<string | null>(null);

  if (selectedAtom !== prevSelectedAtom) {
    setPrevSelectedAtom(selectedAtom);
    setDismissedAtom(null);
  }

  const effectiveAtom =
    selectedAtom && selectedAtom !== dismissedAtom ? selectedAtom : null;
  const element = resolveSelectedElement(effectiveAtom);
  const isSheetOpen = Boolean(element);

  const handleDismiss = useCallback(() => {
    if (onClear) {
      onClear();
    } else if (onClose) {
      onClose();
    } else {
      setDismissedAtom(selectedAtom);
    }
  }, [onClear, onClose, selectedAtom]);

  useEffect(() => {
    if (!isSheetOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleDismiss();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleDismiss, isSheetOpen]);

  const educationalDescription = element
    ? element.description.trim() ||
      ELEMENT_DESCRIPTIONS[element.symbol] ||
      `${element.name} (${element.symbol}) has atomic number ${element.atomicNumber} and an atomic mass of ${element.atomicMass} u.`
    : null;

  return (
    <>
      {/* Mobile placeholder shown below the canvas before an atom is selected */}
      {!isSheetOpen && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/75 px-4 py-3 text-slate-200 md:hidden">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-100">
              Select an atom to inspect
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              Tap any atom sphere in the 3D viewer to open its details.
            </p>
          </div>
          {molecule && (
            <span className="shrink-0 rounded-full border border-white/10 bg-slate-800 px-2.5 py-1 font-mono text-xs text-cyan-300">
              {molecule.formula}
            </span>
          )}
        </div>
      )}

      {/* Mobile backdrop while bottom sheet is open */}
      <button
        type="button"
        aria-label="Dismiss atom inspector"
        onClick={handleDismiss}
        tabIndex={isSheetOpen ? 0 : -1}
        className={`fixed inset-0 z-20 bg-slate-950/60 backdrop-blur-[2px] transition-opacity duration-300 md:hidden ${
          isSheetOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        aria-label="Atom inspector"
        aria-live="polite"
        className={`fixed inset-x-0 bottom-0 z-30 max-h-[80vh] w-full overflow-y-auto rounded-t-2xl border border-white/15 bg-slate-900/95 p-4 pb-6 text-slate-100 shadow-2xl backdrop-blur transition-transform duration-300 ease-out md:sticky md:inset-auto md:top-6 md:z-auto md:max-h-none md:w-[280px] md:shrink-0 md:translate-y-0 md:pointer-events-auto md:overflow-visible md:rounded-2xl md:border-white/10 md:bg-slate-900/85 md:p-4 md:shadow-xl ${
          isSheetOpen
            ? "pointer-events-auto translate-y-0"
            : "pointer-events-none translate-y-full"
        } ${className}`.trim()}
      >
        {/* Mobile bottom sheet drag handle */}
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 md:hidden"
        />

        {molecule && (
          <div className="mb-4 border-b border-white/10 pb-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Molecule
                </p>
                <h2 className="mt-0.5 truncate text-base font-semibold text-slate-100">
                  {molecule.name}
                </h2>
              </div>
              <span className="shrink-0 rounded-full border border-white/10 bg-slate-800/90 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                {CATEGORY_LABELS[molecule.category]}
              </span>
            </div>

            <div className="mt-1.5 flex items-center gap-2 text-xs">
              <span className="font-mono font-medium text-cyan-300">
                {molecule.formula}
              </span>
              {(() => {
                const count = molecule.atomCount ?? molecule.atoms?.length ?? 0;
                return count > 0 ? (
                  <span className="text-slate-400 tabular-nums">
                    · {count} atoms
                  </span>
                ) : null;
              })()}
            </div>

            {molecule.description && (
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {molecule.description}
              </p>
            )}
          </div>
        )}

        {element ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-950 font-mono text-xl font-bold text-cyan-200">
                  {element.symbol}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-cyan-300">
                    Selected Atom
                  </p>
                  <h3 className="truncate text-lg font-semibold text-slate-100">
                    {element.name}
                  </h3>
                  {effectiveAtom && effectiveAtom !== element.symbol && (
                    <p className="truncate font-mono text-xs text-slate-400">
                      Node: {effectiveAtom}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close atom inspector"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <svg
                  aria-hidden="true"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-white/10 bg-slate-950/70 p-2.5">
                <dt className="text-slate-400">Atomic number</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                  {element.atomicNumber}
                </dd>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/70 p-2.5">
                <dt className="text-slate-400">Atomic mass</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                  {element.atomicMass} u
                </dd>
              </div>

              <div className="col-span-2 rounded-xl border border-white/10 bg-slate-950/70 p-2.5">
                <dt className="text-slate-400">Electron configuration</dt>
                <dd className="mt-1 font-mono text-sm font-medium text-slate-100">
                  {formatElectronConfiguration(element.electronConfiguration)}
                </dd>
              </div>

              <div className="col-span-2 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/70 p-2.5">
                <div>
                  <dt className="text-slate-400">CPK color</dt>
                  <dd className="mt-0.5 font-mono text-xs uppercase text-slate-200">
                    {element.cpkColor}
                  </dd>
                </div>
                <span
                  role="img"
                  aria-label={`CPK color swatch ${element.cpkColor}`}
                  className="size-7 shrink-0 rounded-lg border border-white/25 shadow-inner"
                  style={{ backgroundColor: element.cpkColor }}
                />
              </div>
            </dl>

            {educationalDescription && (
              <div className="rounded-xl border border-cyan-400/15 bg-cyan-500/5 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-cyan-300">
                  About {element.name}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {educationalDescription}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-slate-950/40 px-4 py-8 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-full border border-white/10 bg-slate-800/80 text-cyan-300">
              <svg
                aria-hidden="true"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.75"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="2.5" />
                <ellipse
                  cx="12"
                  cy="12"
                  rx="9"
                  ry="4"
                  transform="rotate(35 12 12)"
                />
                <ellipse
                  cx="12"
                  cy="12"
                  rx="9"
                  ry="4"
                  transform="rotate(-35 12 12)"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-100">
              Select an atom to inspect
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Click any atom sphere in the 3D molecule to view its element
              properties, CPK color, and chemical role.
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
