import type { ElementInfo } from "@/types/molecule";

/**
 * Single source of truth for element property data.
 * Keyed by element symbol. Consumed by the Atom Inspector (Issue #5)
 * and referenced by educational content (Issue #11).
 *
 * Structure owner: Ruhama. Content owner: Eden (Issue #11 fills descriptions).
 * Values below are correct stubs — verify against NIST before final merge.
 */
export const ELEMENTS: Record<string, ElementInfo> = {
  H: {
    symbol: "H",
    name: "Hydrogen",
    atomicNumber: 1,
    atomicMass: 1.008,
    electronConfiguration: "1s1",
    cpkColor: "#FFFFFF",
    description: "",
  },
  C: {
    symbol: "C",
    name: "Carbon",
    atomicNumber: 6,
    atomicMass: 12.011,
    electronConfiguration: "[He] 2s2 2p2",
    cpkColor: "#909090",
    description: "",
  },
  N: {
    symbol: "N",
    name: "Nitrogen",
    atomicNumber: 7,
    atomicMass: 14.007,
    electronConfiguration: "[He] 2s2 2p3",
    cpkColor: "#3050F8",
    description: "",
  },
  O: {
    symbol: "O",
    name: "Oxygen",
    atomicNumber: 8,
    atomicMass: 15.999,
    electronConfiguration: "[He] 2s2 2p4",
    cpkColor: "#FF0D0D",
    description: "",
  },
  P: {
    symbol: "P",
    name: "Phosphorus",
    atomicNumber: 15,
    atomicMass: 30.974,
    electronConfiguration: "[Ne] 3s2 3p3",
    cpkColor: "#FF8000",
    description: "",
  },
  S: {
    symbol: "S",
    name: "Sulfur",
    atomicNumber: 16,
    atomicMass: 32.06,
    electronConfiguration: "[Ne] 3s2 3p4",
    cpkColor: "#FFFF30",
    description: "",
  },
  Na: {
    symbol: "Na",
    name: "Sodium",
    atomicNumber: 11,
    atomicMass: 22.99,
    electronConfiguration: "[Ne] 3s1",
    cpkColor: "#AB5CF2",
    description: "",
  },
  Cl: {
    symbol: "Cl",
    name: "Chlorine",
    atomicNumber: 17,
    atomicMass: 35.45,
    electronConfiguration: "[Ne] 3s2 3p5",
    cpkColor: "#1FF01F",
    description: "",
  },
  Ca: {
    symbol: "Ca",
    name: "Calcium",
    atomicNumber: 20,
    atomicMass: 40.078,
    electronConfiguration: "[Ar] 4s2",
    cpkColor: "#3DFF00",
    description: "",
  },
};

export function getElement(symbol: string): ElementInfo | undefined {
  return ELEMENTS[symbol];
}
