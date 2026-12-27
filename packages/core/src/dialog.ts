import type { ComponentSpec } from "./spec.js";

export const dialogSizes = ["sm", "md", "lg"] as const;
export type DialogSize = (typeof dialogSizes)[number];

export const dialogSpec: ComponentSpec = {
  name: "dialog",
  states: ["closed", "open", "closing"],
  aria: {
    role: "dialog (native <dialog> with showModal on web; native Modal + accessibilityViewIsModal on React Native)",
    "aria-modal": "true while open",
    "aria-labelledby": "id of the dialog title (required)",
    "aria-describedby": "id of the dialog description, when present",
    "close button": "icon-only, requires an accessible label (default \"Close dialog\")",
  },
  keyboard: [
    "Escape closes the dialog and returns focus to the opener",
    "Tab and Shift+Tab cycle within the dialog while it is open (focus trap)",
    "Focus moves into the dialog on open (first focusable element, or the dialog itself)",
    "Focus returns to the element that opened the dialog on close",
  ],
  agentRules: [
    'Import from the framework package root: import { Dialog } from "@steadyblocks/react" (or "@steadyblocks/vue" / "@steadyblocks/react-native").',
    "Always pass a title; it becomes the accessible name via aria-labelledby.",
    "Dialog is controlled: pass open and handle onClose (React/React Native) / update:open (Vue); never render a second modal over it.",
    "React Native: native Modal, Android back / backdrop press / close button / accessibility-escape close it; accessibility focus moves to the title on open; comfort axes come from SteadyblocksProvider.",
    "Use a modal dialog only for tasks that must interrupt; prefer inline UI for non-blocking content.",
    "Destructive confirmations must name the action in the confirm button, not just \"OK\".",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-border, --sb-focus); never hard-code colours.",
  ],
};

export function dialogClassName(size: DialogSize = "md", extra?: string): string {
  return ["sb-dialog", `sb-dialog--${size}`, extra].filter(Boolean).join(" ");
}

/** Structural minimum of a focusable element, so core stays DOM-lib free. */
export interface FocusableLike {
  focus: () => void;
  disabled?: boolean;
  tabIndex?: number;
  getAttribute?: (name: string) => string | null;
  closest?: (selector: string) => unknown;
}

export const focusableSelector =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])';

export function isFocusable(el: FocusableLike): boolean {
  if (el.disabled) return false;
  if (el.getAttribute?.("type") === "hidden") return false;
  if (el.getAttribute?.("aria-hidden") === "true") return false;
  if (el.getAttribute?.("hidden") !== null && el.getAttribute?.("hidden") !== undefined) return false;
  // Hidden/inert ancestors: focusing them strands keyboard users on invisible UI.
  if (el.closest?.('[hidden], [aria-hidden="true"], [inert]')) return false;
  if (typeof el.tabIndex === "number" && el.tabIndex < 0) return false;
  return true;
}

/**
 * Focus-trap step for a modal dialog. Given the focusable elements inside the
 * dialog and the currently focused one, decide where Tab / Shift+Tab should go.
 * Returns the element to focus, or null to let the browser handle it.
 */
export function trapTabTarget<T extends FocusableLike>(
  focusables: T[],
  active: T | null | undefined,
  shiftKey: boolean,
): T | null {
  const items = focusables.filter(isFocusable);
  if (!items.length) return null;
  const first = items[0];
  const last = items[items.length - 1];
  if (!active || !items.includes(active)) return shiftKey ? last : first;
  if (shiftKey && active === first) return last;
  if (!shiftKey && active === last) return first;
  return null;
}
