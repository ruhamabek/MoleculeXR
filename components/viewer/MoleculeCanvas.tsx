"use client";

import { OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import { Canvas, type ThreeEvent } from "@react-three/fiber";
import type { ComponentRef, ReactNode } from "react";
import { Component, Suspense, useRef } from "react";

type MoleculeCanvasProps = {
  modelUrl: string;
  onAtomSelect: (atomName: string) => void;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

type ErrorBoundaryProps = {
  children: ReactNode;
};

class ModelErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }

    return this.props.children;
  }
}

class CanvasErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="absolute inset-0 flex items-center justify-center bg-slate-950 p-6 text-center text-slate-100"
          role="alert"
        >
          <div>
            <p className="font-medium">3D viewer unavailable</p>
            <p className="mt-1 text-sm text-slate-400">
              The molecule viewer could not be started on this device.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function MoleculeModel({ modelUrl, onAtomSelect }: MoleculeCanvasProps) {
  const { scene } = useGLTF(modelUrl);

  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    onAtomSelect(event.object.name);
  }

  // biome-ignore lint/a11y/noStaticElementInteractions: React Three Fiber raycasts clicks on 3D scene objects.
  return <primitive object={scene} onClick={handleClick} dispose={null} />;
}

export default function MoleculeCanvas({
  modelUrl,
  onAtomSelect,
}: MoleculeCanvasProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const isLoading = useProgress((state) => state.active);
  const hasModelError = useProgress((state) =>
    state.errors.some((item) => item.endsWith(modelUrl)),
  );

  return (
    <div className="relative h-full min-h-80 w-full overflow-hidden rounded-2xl bg-slate-950">
      <CanvasErrorBoundary key={modelUrl}>
        <Canvas
          className="touch-none"
          camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 100 }}
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true }}
        >
          <ambientLight intensity={1.2} />
          <directionalLight intensity={2.2} position={[4, 5, 6]} />
          <directionalLight intensity={0.8} position={[-4, -2, -3]} />
          <Suspense fallback={null}>
            <ModelErrorBoundary key={modelUrl}>
              <MoleculeModel modelUrl={modelUrl} onAtomSelect={onAtomSelect} />
            </ModelErrorBoundary>
          </Suspense>
          <OrbitControls
            ref={controls}
            enableDamping
            enablePan
            enableZoom
            minDistance={1.5}
            maxDistance={12}
            autoRotate={false}
          />
        </Canvas>

        <button
          className="absolute right-4 top-4 z-10 rounded-lg border border-white/10 bg-slate-900/85 px-3 py-2 text-sm font-medium text-slate-100 shadow-lg backdrop-blur transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          onClick={() => controls.current?.reset()}
          type="button"
        >
          Reset camera
        </button>

        {isLoading && !hasModelError && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <output className="flex items-center gap-3 rounded-full border border-white/10 bg-slate-950/90 px-4 py-3 text-sm text-slate-200 shadow-lg">
              <span
                aria-hidden="true"
                className="size-5 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-300"
              />
              <span>Loading molecule…</span>
            </output>
          </div>
        )}

        {hasModelError && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/90 p-6 text-center text-slate-100"
            role="alert"
          >
            <div>
              <p className="font-medium">3D model unavailable</p>
              <p className="mt-1 text-sm text-slate-400">
                This molecule could not be loaded.
              </p>
            </div>
          </div>
        )}
      </CanvasErrorBoundary>
    </div>
  );
}
