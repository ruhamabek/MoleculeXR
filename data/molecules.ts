import { MOLECULE_ATOMS } from "@/data/molecule-atoms";
import type { Molecule } from "@/types/molecule";

export const molecules: Molecule[] = [
  {
    id: "water",
    name: "Water",
    formula: "H₂O",
    category: "inorganic",
    description:
      "A polar bent molecule formed by one oxygen atom covalently bonded to two hydrogen atoms.",
    modelUrl: "/models/water.glb",
    thumbnailUrl: "/thumbnails/water.png",
    atoms: MOLECULE_ATOMS.water,
  },
  {
    id: "caffeine",
    name: "Caffeine",
    formula: "C₈H₁₀N₄O₂",
    category: "organic",
    description:
      "A methylxanthine alkaloid stimulant containing fused pyrimidinedione and imidazole rings.",
    modelUrl: "/models/caffeine.glb",
    thumbnailUrl: "/thumbnails/caffeine.png",
    atoms: MOLECULE_ATOMS.caffeine,
  },
  {
    id: "aspirin",
    name: "Aspirin",
    formula: "C₉H₈O₄",
    category: "organic",
    description:
      "Acetylsalicylic acid, an aromatic ester and carboxylic acid derivative used as an analgesic and anti-inflammatory drug.",
    modelUrl: "/models/aspirin.glb",
    thumbnailUrl: "/thumbnails/aspirin.png",
    atoms: MOLECULE_ATOMS.aspirin,
  },
  {
    id: "glucose",
    name: "Glucose",
    formula: "C₆H₁₂O₆",
    category: "organic",
    description:
      "A six-carbon monosaccharide shown in its cyclic β-D-glucopyranose chair conformation.",
    modelUrl: "/models/glucose.glb",
    thumbnailUrl: "/thumbnails/glucose.png",
    atoms: MOLECULE_ATOMS.glucose,
  },
  {
    id: "dna",
    name: "DNA Segment",
    formula: "6-bp B-DNA",
    category: "biological",
    description:
      "A contiguous 6-base-pair B-DNA double-helix segment (5'-GAATTC-3' duplex) from the Dickerson-Drew dodecamer crystal structure.",
    modelUrl: "/models/dna.glb",
    thumbnailUrl: "/thumbnails/dna.png",
    atoms: MOLECULE_ATOMS.dna,
  },
  {
    id: "ethanol",
    name: "Ethanol",
    formula: "C₂H₅OH",
    category: "organic",
    description:
      "A simple two-carbon primary alcohol featuring a polar hydroxyl group attached to an ethyl chain.",
    modelUrl: "/models/ethanol.glb",
    thumbnailUrl: "/thumbnails/ethanol.png",
    atoms: MOLECULE_ATOMS.ethanol,
  },
  {
    id: "co2",
    name: "Carbon Dioxide",
    formula: "CO₂",
    category: "inorganic",
    description:
      "A linear triatomic molecule with a central carbon atom joined by double covalent bonds to two oxygen atoms.",
    modelUrl: "/models/co2.glb",
    thumbnailUrl: "/thumbnails/co2.png",
    atoms: MOLECULE_ATOMS.co2,
  },
  {
    id: "nacl",
    name: "Sodium Chloride",
    formula: "NaCl",
    category: "inorganic",
    description:
      "Halite rock-salt crystal lattice (Fm-3m) with alternating Na⁺ and Cl⁻ ions in octahedral coordination.",
    modelUrl: "/models/nacl.glb",
    thumbnailUrl: "/thumbnails/nacl.png",
    atoms: MOLECULE_ATOMS.nacl,
  },
  {
    id: "benzene",
    name: "Benzene",
    formula: "C₆H₆",
    category: "organic",
    description:
      "A planar six-carbon aromatic ring with conjugated bonds and one hydrogen atom bonded to each carbon.",
    modelUrl: "/models/benzene.glb",
    thumbnailUrl: "/thumbnails/benzene.png",
    atoms: MOLECULE_ATOMS.benzene,
  },
  {
    id: "atp",
    name: "ATP",
    formula: "C₁₀H₁₆N₅O₁₃P₃",
    category: "biological",
    description:
      "Adenosine triphosphate, the primary cellular energy carrier composed of adenine, ribose, and a triphosphate chain.",
    modelUrl: "/models/atp.glb",
    thumbnailUrl: "/thumbnails/atp.png",
    atoms: MOLECULE_ATOMS.atp,
  },
];

export function getMoleculeById(id: string): Molecule | undefined {
  return molecules.find((molecule) => molecule.id === id);
}
