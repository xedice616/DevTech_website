"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Modal dialog on the native <dialog> element (UX-WIREFRAMES §7): showModal() makes the page inert and traps
 * focus, Esc closes it, focus returns to the element that opened it. Full screen on mobile, centred
 * (max ~720px) from `sm` up. Clicking the backdrop also closes it.
 */
export function Dialog({ open, onClose, title, closeLabel, children, className }: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** Accessible label of the close button, e.g. t("a11y.close"). */
  closeLabel: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocusTo = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocusTo.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => {
        returnFocusTo.current?.focus();
        if (open) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault(); // let React state drive closing
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose(); // click on the ::backdrop area
      }}
      className={cn(
        "surface-light m-0 h-dvh max-h-none w-full max-w-none bg-surface p-0 text-fg",
        "dialog overflow-hidden open:flex sm:m-auto sm:h-fit sm:max-h-[min(88dvh,56rem)] sm:w-[92vw] sm:max-w-(--container-prose)",
        "backdrop:bg-forest-950/75",
        className,
      )}
    >
      <div className="flex min-h-0 w-full flex-1 flex-col">
        <div className="flex items-start justify-between gap-6 px-6 pb-1 pt-6 sm:px-10 sm:pt-9">
          <h2 id={titleId} className="wide text-h2">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="-mr-2 grid size-11 shrink-0 place-items-center text-fg-muted hover:text-fg"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-10 sm:pb-10">{children}</div>
      </div>
    </dialog>
  );
}
