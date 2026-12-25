import type { ModelViewerElement } from "@google/model-viewer";
import type { DetailedHTMLProps, HTMLAttributes } from "react";

type ModelViewerAttributes = DetailedHTMLProps<
  HTMLAttributes<ModelViewerElement>,
  ModelViewerElement
> & {
  // Core
  src?: string;
  alt?: string;
  poster?: string;

  // AR
  ar?: boolean | "";
  "ar-modes"?: string;
  "ar-scale"?: "auto" | "fixed";
  "ar-placement"?: "floor" | "wall";
  "ios-src"?: string;

  // Camera
  "camera-controls"?: boolean | "";
  "auto-rotate"?: boolean | "";
  "auto-rotate-delay"?: number;
  "rotation-per-second"?: string;
  "field-of-view"?: string;
  "min-field-of-view"?: string;
  "max-field-of-view"?: string;
  "camera-orbit"?: string;
  "camera-target"?: string;
  "min-camera-orbit"?: string;
  "max-camera-orbit"?: string;

  // Rendering
  "shadow-intensity"?: number;
  "shadow-softness"?: number;
  exposure?: number;
  "environment-image"?: string;
  "skybox-image"?: string;
  scale?: string;

  // Loading
  loading?: "auto" | "lazy" | "eager";
  reveal?: "auto" | "interaction" | "manual";

  // Events
  onLoad?: (event: Event) => void;
  onError?: (event: Event) => void;
  "onAr-status"?: (event: CustomEvent) => void;
  "onAr-tracking"?: (event: CustomEvent) => void;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerAttributes;
    }
  }
}
