import { notFound } from "next/navigation";
import MoleculeViewer from "@/components/viewer/MoleculeViewer";
import { getMoleculeById } from "@/data/molecules";

type MoleculeViewerLoaderProps = {
  params: Promise<{ id: string }>;
};

export function MoleculeViewerFallback() {
  return (
    <section aria-busy="true" aria-label="Loading molecule viewer">
      <div className="m-3 h-16 rounded-2xl bg-slate-900 motion-safe:animate-pulse" />
      <div className="absolute inset-0 m-auto size-40 rounded-full bg-slate-900 motion-safe:animate-pulse" />
    </section>
  );
}

export async function MoleculeViewerLoader({
  params,
}: MoleculeViewerLoaderProps) {
  const { id } = await params;
  const molecule = getMoleculeById(id);

  if (!molecule) {
    notFound();
  }

  const viewerMolecule = {
    id: molecule.id,
    name: molecule.name,
    formula: molecule.formula,
    category: molecule.category,
    description: molecule.description,
    modelUrl: molecule.modelUrl,
    atomCount: molecule.atoms?.length,
    labels: molecule.atoms?.flatMap((atom) => (atom.label ? [atom.label] : [])),
  };

  return <MoleculeViewer key={id} molecule={viewerMolecule} />;
}
