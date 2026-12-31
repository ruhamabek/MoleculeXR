import type { Metadata } from "next";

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
    <main className="mxr-route-transition relative isolate h-dvh overflow-hidden bg-space-950 font-sans text-foreground">
      <Suspense fallback={<MoleculeViewerFallback />}>
        <MoleculeViewerLoader params={params} />
      </Suspense>
    </main>
  );
}
