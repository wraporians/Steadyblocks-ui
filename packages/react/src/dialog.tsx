import { useEffect, useId, useRef } from "react";
import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { dialogClassName, focusableSelector, trapTabTarget } from "@steadyblocks/core";
import type { DialogSize } from "@steadyblocks/core";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  closeLabel?: string;
  className?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  closeLabel = "Close dialog",
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<Element | null>(null);
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const titleId = `sb-dialog-${generatedId}-title`;
  const descriptionId = description ? `sb-dialog-${generatedId}-description` : undefined;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = document.activeElement;
      dialog.showModal();
      const first = dialog.querySelector<HTMLElement>(focusableSelector);
      (first ?? dialog).focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
    if (!open && openerRef.current instanceof HTMLElement) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [open]);

  // Unmounting while open must not strand focus on <body>.
  useEffect(() => () => {
    if (openerRef.current instanceof HTMLElement && openerRef.current.isConnected) {
      openerRef.current.focus();
    }
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const dialog = ref.current;
    if (!dialog) return;
    const focusables = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
    const target = trapTabTarget(focusables, document.activeElement as HTMLElement, event.shiftKey);
    if (target) {
      event.preventDefault();
      target.focus();
    }
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    // Clicks on the backdrop land on the <dialog> element itself.
    if (event.target === ref.current) onClose();
  }

  return (
    <dialog
      ref={ref}
      className={dialogClassName(size, className)}
      data-size={size}
      aria-modal="true"
      tabIndex={-1}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
    >
      <div className="sb-dialog__header">
        <div>
          <h2 className="sb-dialog__title" id={titleId}>
            {title}
          </h2>
          {description ? (
            <p className="sb-dialog__description" id={descriptionId}>
              {description}
            </p>
          ) : null}
        </div>
        <button type="button" className="sb-dialog__close" aria-label={closeLabel} onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {children ? <div className="sb-dialog__body">{children}</div> : null}
      {footer ? <div className="sb-dialog__footer">{footer}</div> : null}
    </dialog>
  );
}
