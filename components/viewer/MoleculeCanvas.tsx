"use client";

import { OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import { Canvas, type ThreeEvent, useFrame } from "@react-three/fiber";
import type { ComponentRef, ReactNode } from "react";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";

type MoleculeCanvasProps = {
  modelUrl: string;
  onAtomSelect: (atomName: string) => void;
  fullscreen?: boolean;
  selectedAtom?: string | null;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

type ErrorBoundaryProps = {
  children: ReactNode;
};

type OriginalMaterialState = {
  emissive: THREE.Color;
  emissiveIntensity: number;
};

type GlowTarget = {
  center: [number, number, number];
  radius: number;
};

const HIGHLIGHT_EMISSIVE = new THREE.Color("#38bdf8");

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

function AtomGlowHalo({ center, radius }: GlowTarget) {
  const haloRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    const pulse = 1 + Math.sin(clock.elapsedTime * 3.5) * 0.06;
    if (haloRef.current) {
      haloRef.current.scale.setScalar(radius * 1.35 * pulse);
    }
    if (materialRef.current) {
      materialRef.current.opacity =
        0.26 + Math.sin(clock.elapsedTime * 3.5) * 0.06;
    }
  });

  return (
    <mesh
      ref={haloRef}
      position={center}
      scale={radius * 1.35}
      raycast={() => null}
    >
      <sphereGeometry args={[1, 24, 16]} />
      <meshBasicMaterial
        ref={materialRef}
        color="#38bdf8"
        transparent
        opacity={0.28}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function MoleculeModel({
  modelUrl,
  onAtomSelect,
  selectedAtom,
}: MoleculeCanvasProps) {
  const { scene } = useGLTF(modelUrl);
  const [glowTarget, setGlowTarget] = useState<GlowTarget | null>(null);

  // Clone the cached GLTF scene and its materials so highlighting one atom
  // never mutates shared element materials across other atoms or renders.
  const { clonedScene, originalStates, clonedMaterials } = useMemo(() => {
    const clone = scene.clone(true);
    const originals = new WeakMap<THREE.Material, OriginalMaterialState>();
    const materials: THREE.Material[] = [];

    clone.traverse((obj: THREE.Object3D) => {
      if (!(obj instanceof THREE.Mesh)) {
        return;
      }

      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map((mat: THREE.Material) => {
          const clonedMat = mat.clone();
          materials.push(clonedMat);
          if (clonedMat instanceof THREE.MeshStandardMaterial) {
            originals.set(clonedMat, {
              emissive: clonedMat.emissive.clone(),
              emissiveIntensity: clonedMat.emissiveIntensity,
            });
          }
          return clonedMat;
        });
      } else if (obj.material) {
        const clonedMat = obj.material.clone();
        materials.push(clonedMat);
        if (clonedMat instanceof THREE.MeshStandardMaterial) {
          originals.set(clonedMat, {
            emissive: clonedMat.emissive.clone(),
            emissiveIntensity: clonedMat.emissiveIntensity,
          });
        }
        obj.material = clonedMat;
      }
    });

    return {
      clonedScene: clone,
      originalStates: originals,
      clonedMaterials: materials,
    };
  }, [scene]);

  useEffect(() => {
    return () => {
      for (const material of clonedMaterials) {
        material.dispose();
      }
    };
  }, [clonedMaterials]);

  useEffect(() => {
    clonedScene.updateMatrixWorld(true);
    let matchedMesh: THREE.Mesh | null = null;

    clonedScene.traverse((obj: THREE.Object3D) => {
      if (!(obj instanceof THREE.Mesh)) {
        return;
      }

      const isSelected = Boolean(selectedAtom && obj.name === selectedAtom);
      if (isSelected) {
        matchedMesh = obj;
      }

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!(mat instanceof THREE.MeshStandardMaterial)) {
          continue;
        }
        const original = originalStates.get(mat);
        if (isSelected) {
          mat.emissive.copy(HIGHLIGHT_EMISSIVE);
          mat.emissiveIntensity = 0.75;
        } else if (original) {
          mat.emissive.copy(original.emissive);
          mat.emissiveIntensity = original.emissiveIntensity;
        }
        mat.needsUpdate = true;
      }
    });

    if (matchedMesh) {
      const box = new THREE.Box3().setFromObject(matchedMesh);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);
      const radius = Math.max(size.x, size.y, size.z, 0.02) * 0.5;
      setGlowTarget({
        center: [center.x, center.y, center.z],
        radius,
      });
    } else {
      setGlowTarget(null);
    }
  }, [clonedScene, originalStates, selectedAtom]);

  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    onAtomSelect(event.object.name);
  }

  return (
    <group>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: React Three Fiber raycasts clicks on 3D scene objects. */}
      <primitive object={clonedScene} onClick={handleClick} dispose={null} />
      {glowTarget && (
        <AtomGlowHalo center={glowTarget.center} radius={glowTarget.radius} />
      )}
    </group>
  );
}

export default function MoleculeCanvas({
  fullscreen,
  modelUrl,
  onAtomSelect,
  selectedAtom,
}: MoleculeCanvasProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const isLoading = useProgress((state) => state.active);
  const hasModelError = useProgress((state) =>
    state.errors.some((item) => item.endsWith(modelUrl)),
  );

  return (
    <div
      className={
        fullscreen
          ? "relative h-full bg-radial from-slate-800 via-slate-900 to-slate-950"
          : "relative h-full min-h-80 w-full overflow-hidden rounded-2xl bg-slate-950"
      }
    >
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
              <MoleculeModel
                modelUrl={modelUrl}
                onAtomSelect={onAtomSelect}
                selectedAtom={selectedAtom}
              />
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
          className={`absolute ${fullscreen ? "left-4 top-24" : "right-4 top-4"} z-10 rounded-lg border border-white/10 bg-slate-900/85 px-3 py-2 text-sm font-medium text-slate-100 shadow-lg backdrop-blur transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300`}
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
