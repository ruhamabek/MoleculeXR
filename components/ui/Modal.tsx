"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/Button";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  headerMeta?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Modal({
  open,
  onClose,
  title,
  headerMeta,
  children,
  className = "",
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      onKeyDown={(event) => event.stopPropagation()}
      className={`m-auto max-h-[85dvh] w-[min(28rem,92vw)] overflow-y-auto rounded-3xl border border-border-subtle bg-space-900 p-6 text-foreground shadow-2xl transition duration-200 ease-out backdrop:bg-space-950/75 backdrop:backdrop-blur-sm backdrop:transition-opacity backdrop:duration-200 open:opacity-100 open:scale-100 starting:open:opacity-0 starting:open:scale-95 ${className}`.trim()}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {headerMeta}
          <h2
            id={titleId}
            className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground"
          >
            {title}
          </h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          aria-label="Close modal"
        >
          Close
        </Button>
      </div>

      {children}
    </dialog>
  );
}
