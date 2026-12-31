"use client";

import dynamic from "next/dynamic";
import { Spinner } from "@/components/ui/Spinner";

type ARViewerProps = {
  modelUrl: string;
  modelName: string;
};

const ARViewerClient = dynamic(() => import("@/components/ar/ARViewerClient"), {
  ssr: false,
  loading: () => (
    <Spinner label="Preparing AR support…" size="sm" className="text-muted" />
  ),
});

export default function ARViewer(props: ARViewerProps) {
  return <ARViewerClient {...props} />;
}
