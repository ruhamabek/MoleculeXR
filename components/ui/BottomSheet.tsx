"use client";

import { type ReactNode, useEffect } from "react";

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  mobilePlaceholder?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function BottomSheet({
  open,
  onClose,
  ariaLabel,
  mobilePlaceholder,
  children,
  className = "",
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  return (
    <>
      {!open && mobilePlaceholder}

      <aside
        aria-label={ariaLabel}
        aria-live="polite"
        className={`fixed inset-x-0 bottom-0 z-30 max-h-[50vh] w-full overflow-y-auto rounded-t-2xl border border-border-subtle bg-space-900/95 p-4 pb-6 text-foreground shadow-2xl backdrop-blur-md transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none md:sticky md:inset-auto md:top-6 md:z-auto md:max-h-none md:w-[280px] md:shrink-0 md:translate-y-0 md:pointer-events-auto md:overflow-visible md:rounded-2xl md:bg-space-900/85 md:p-4 md:opacity-100 md:shadow-xl ${
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-full opacity-0"
        } ${className}`.trim()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 md:hidden"
        />
        {children}
      </aside>
    </>
  );
}
