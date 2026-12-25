"use client";

import dynamic from "next/dynamic";

type ARViewerProps = {
  modelUrl: string;
  modelName: string;
};

const ARViewerClient = dynamic(() => import("@/components/ar/ARViewerClient"), {
  ssr: false,
  loading: () => (
    <output className="text-sm text-slate-400">Preparing AR support…</output>
  ),
});

export default function ARViewer(props: ARViewerProps) {
  return <ARViewerClient {...props} />;
}
