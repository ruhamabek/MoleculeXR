import { notFound } from "next/navigation";
import MoleculeViewer from "@/components/viewer/MoleculeViewer";
import { getMoleculeById } from "@/data/molecules";

type MoleculeViewerLoaderProps = {
  params: Promise<{ id: string }>;
};

export function MoleculeViewerFallback() {
  return (
    <section aria-busy="true" aria-label="Loading molecule viewer">
      <div className="border-b border-white/10 pb-4 pt-2">
        <div className="flex items-baseline gap-3">
          <div className="h-8 w-40 animate-pulse rounded-lg bg-slate-800 sm:h-9" />
          <div className="h-5 w-16 animate-pulse rounded bg-slate-800/80" />
        </div>
        <div className="mt-2 h-4 w-72 max-w-full animate-pulse rounded bg-slate-800/60" />
      </div>

      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-start">
        <div className="h-[min(65vh,44rem)] min-h-80 min-w-0 flex-1 animate-pulse rounded-2xl bg-slate-900" />
        <div className="h-24 w-full animate-pulse rounded-2xl bg-slate-900 md:h-72 md:w-[280px] md:shrink-0" />
      </div>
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
  };

  return <MoleculeViewer molecule={viewerMolecule} />;
}
