import type { ComponentSpec } from "./spec.js";

export const kbdSizes = ["sm", "md", "lg"] as const;
export type KbdSize = (typeof kbdSizes)[number];

export const kbdSpec: ComponentSpec = {
  name: "kbd",
  states: ["default"],
  aria: {
    element: "semantic <kbd> element naming a keyboard key; plain text, never a button or link",
    symbols: "symbol-only keys (⌘, ⌥, ⇧) need the spelled-out name in surrounding text or an aria-label/accessibilityLabel",
    group: "KbdGroup joins a shortcut (Ctrl + K); the + between keys is aria-hidden decoration",
  },
  keyboard: ["Kbd is not focusable and has no keyboard behaviour; it only documents a shortcut"],
  agentRules: [
    'Import from the framework package root: import { Kbd, KbdGroup } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Use Kbd only for actual keyboard keys/shortcuts in instructions — never as a clickable chip, badge or button.",
    "Spell out symbol keys for screen readers (\"Command\" next to ⌘, or aria-label/accessibilityLabel); do not rely on the glyph alone.",
    "Sizes sm/md/lg match the surrounding text; keep the shortcut next to the action it triggers.",
    "Style only through semantic tokens (--sb-surface, --sb-border, --sb-text); never hard-code colours.",
  ],
};

export function kbdClassName(size: KbdSize = "md", extra?: string): string {
  return ["sb-kbd", `sb-kbd--${size}`, extra].filter(Boolean).join(" ");
}
export function kbdGroupClassName(extra?: string): string {
  return ["sb-kbd-group", extra].filter(Boolean).join(" ");
}
