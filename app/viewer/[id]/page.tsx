import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  MoleculeViewerFallback,
  MoleculeViewerLoader,
} from "@/components/viewer/MoleculeViewerLoader";
import { getMoleculeById, molecules } from "@/data/molecules";

type ViewerPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return molecules.map((molecule) => ({
    id: molecule.id,
  }));
}

export async function generateMetadata({
  params,
}: ViewerPageProps): Promise<Metadata> {
  const { id } = await params;
  const molecule = getMoleculeById(id);

  if (!molecule) {
    return {
      title: "Molecule not found — MoleculeXR",
    };
  }

  return {
    title: `${molecule.name} (${molecule.formula}) — MoleculeXR`,
    description:
      molecule.description ??
      `Explore ${molecule.name} in interactive 3D and inspect its atoms.`,
  };
}

export default function ViewerPage({ params }: ViewerPageProps) {
  return (
    <main className="min-h-screen bg-slate-950 p-4 text-slate-100 sm:p-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 sm:text-sm"
        >
          <span aria-hidden="true">←</span>
          Back to library
        </Link>

        <Suspense fallback={<MoleculeViewerFallback />}>
          <MoleculeViewerLoader params={params} />
        </Suspense>
      </div>
    </main>
  );
}
