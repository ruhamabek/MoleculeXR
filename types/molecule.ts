export type ElementInfo = {
  symbol: string;
  name: string;
  atomicNumber: number;
  atomicMass: number;
  electronConfiguration: string;
  cpkColor: string;
  description: string;
};

export type Atom = {
  /** Element symbol, e.g. "H", "C", "O" — used to look up ElementInfo in data/elements.ts */
  element: string;
  label?: string;
  position?: [number, number, number];
  color?: string;
  radius?: number;
};

export type MoleculeCategory = "organic" | "inorganic" | "biological";

export type Molecule = {
  id: string;
  name: string;
  formula: string;
  category: MoleculeCategory;
  /** Filled in by Issue #11 (Eden) — optional so the initial registry builds */
  description?: string;
  /** Filled in by Issue #11 (Eden) — optional so the initial registry builds */
  funFact?: string;
  modelUrl: string;
  thumbnailUrl: string;
  /** Populated by Issue #2/#3 when atom-level data is available */
  atoms?: Atom[];
};
