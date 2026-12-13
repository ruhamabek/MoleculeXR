export type AtomProperties = {
  atomicNumber: number;
  atomicMass: number;
  electronConfiguration: string;
  description: string;
  cpkColor: string;
};

export type Atom = {
  element: string;
  label: string;
  position: [number, number, number];
  color: string;
  radius: number;
  properties: AtomProperties;
};

export type MoleculeCategory = "organic" | "inorganic" | "biological";

export type Molecule = {
  id: string;
  name: string;
  formula: string;
  category: MoleculeCategory;
  description: string;
  funFact: string;
  modelUrl: string;
  thumbnailUrl: string;
  atoms: Atom[];
};
