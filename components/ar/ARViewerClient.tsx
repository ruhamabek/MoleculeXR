"use client";

import type { ModelViewerElement } from "@google/model-viewer";
import "@google/model-viewer";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

type ARViewerClientProps = {
  modelUrl: string;
  modelName: string;
};

type ARStatus =
  | "not-presenting"
  | "session-started"
  | "object-placed"
  | "failed";

type ARStatusEvent = CustomEvent<{
  status: ARStatus;
}>;

type ARSupportState = {
  modelUrl: string;
  available: boolean;
};

type ARMessageState = {
  modelUrl: string;
  message: string;
};

const AR_HINT_KEY = "mxr_ar_hint_seen";

export default function ARViewerClient({
  modelUrl,
  modelName,
}: ARViewerClientProps) {
  const modelViewerRef = useRef<ModelViewerElement>(null);
  const [arSupport, setArSupport] = useState<ARSupportState | null>(null);
  const [arStatusMessage, setArStatusMessage] = useState<ARMessageState | null>(
    null,
  );
  const [showHowTo, setShowHowTo] = useState(false);
  const isArSupported =
    arSupport?.modelUrl === modelUrl ? arSupport.available : null;
  const arMessage =
    arStatusMessage?.modelUrl === modelUrl ? arStatusMessage.message : "";

  useEffect(() => {
    const modelViewer = modelViewerRef.current;

    if (!modelViewer) {
      return;
    }

    function updateSupport() {
      setArSupport({
        modelUrl,
        available: modelViewerRef.current?.canActivateAR ?? false,
      });
    }

    function handleARStatus(event: Event) {
      const status = (event as ARStatusEvent).detail.status;

      if (status === "failed") {
        setArSupport({ modelUrl, available: false });
        setArStatusMessage({
          modelUrl,
          message:
            "AR could not start on this device. Check device support and try again.",
        });
        return;
      }

      if (status === "session-started") {
        setArStatusMessage({
          modelUrl,
          message:
            "Move your phone to find a surface, then tap to place the molecule.",
        });
      } else if (status === "object-placed") {
        setArStatusMessage({
          modelUrl,
          message:
            "Molecule placed. Move it with one finger or resize it with a pinch.",
        });
      } else {
        setArStatusMessage({ modelUrl, message: "" });
      }
    }

    modelViewer.addEventListener("load", updateSupport);
    modelViewer.addEventListener("ar-status", handleARStatus);

    if (modelViewer.loaded) {
      updateSupport();
    }

    return () => {
      modelViewer.removeEventListener("load", updateSupport);
      modelViewer.removeEventListener("ar-status", handleARStatus);
    };
  }, [modelUrl]);

  useEffect(() => {
    try {
      setShowHowTo(window.localStorage.getItem(AR_HINT_KEY) !== "true");
    } catch {
      setShowHowTo(true);
    }
  }, []);

  function handleViewInAR() {
    const modelViewer = modelViewerRef.current;

    if (!modelViewer?.canActivateAR) {
      setArSupport({ modelUrl, available: false });
      return;
    }

    setArStatusMessage({ modelUrl, message: "" });
    void modelViewer.activateAR().catch(() => {
      setArSupport({ modelUrl, available: false });
      setArStatusMessage({
        modelUrl,
        message:
          "AR could not start on this device. Check device support and try again.",
      });
    });
  }

  function dismissHowTo() {
    try {
      window.localStorage.setItem(AR_HINT_KEY, "true");
    } catch {
      // The tooltip still dismisses for this visit when storage is unavailable.
    }
    setShowHowTo(false);
  }

  return (
    <div className="relative flex flex-col items-start gap-2">
      <model-viewer
        ref={modelViewerRef}
        alt={`${modelName} molecular structure for augmented reality`}
        ar=""
        ar-modes="webxr scene-viewer quick-look"
        camera-controls=""
        auto-rotate=""
        loading="eager"
        scale="0.1 0.1 0.1"
        src={modelUrl}
        className="pointer-events-none absolute left-0 top-0 size-px opacity-0"
        tabIndex={-1}
      />

      {isArSupported === true ? (
        <Button variant="primary" size="lg" onClick={handleViewInAR}>
          View in AR
        </Button>
      ) : isArSupported === false ? (
        <output className="text-sm text-muted">
          AR requires a compatible mobile device and an HTTPS connection.
        </output>
      ) : (
        <Spinner
          label="Checking AR support…"
          size="sm"
          className="text-muted"
        />
      )}

      {isArSupported && showHowTo && (
        <div className="flex max-w-sm items-start gap-3 rounded-xl border border-accent/20 bg-space-900 p-3 text-sm text-foreground-soft transition-opacity duration-200">
          <p className="flex-1">
            Tap “View in AR”, move your phone to find a surface, then tap to
            place the molecule.
          </p>
          <Button
            variant="icon"
            size="sm"
            aria-label="Dismiss AR instructions"
            className="border-transparent bg-transparent"
            onClick={dismissHowTo}
          >
            ×
          </Button>
        </div>
      )}

      {arMessage && (
        <p aria-live="polite" className="text-sm text-foreground-muted">
          {arMessage}
        </p>
      )}
    </div>
  );
}
