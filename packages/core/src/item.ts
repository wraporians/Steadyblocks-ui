import type { ComponentSpec } from "./spec.js";

export const itemVariants = ["default", "outline", "muted"] as const;
export type ItemVariant = (typeof itemVariants)[number];
export const itemSizes = ["sm", "md", "lg"] as const;
export type ItemSize = (typeof itemSizes)[number];

/** How an Item behaves: a link, a button, or plain static list content. */
export type ItemKind = "link" | "button" | "static";
export function itemKind(href?: string, interactive?: boolean): ItemKind {
  if (href) return "link";
  return interactive ? "button" : "static";
}

export const itemSpec: ComponentSpec = {
  name: "item",
  states: ["default", "interactive", "selected", "disabled", "focus-visible"],
  aria: {
    list: "ItemGroup is a real list (ul) with an optional label naming the collection; each Item is an li, so count and position announce natively",
    static: "a static Item (no href/onClick) is plain list content — never focusable, never a click target",
    interactive: "href renders the main content as a real link, onClick/@click/onPress as a real button; secondary actions stay outside that control, never nested inside it",
    title: "title text names the item (the link/button accessible name); description and meta are supporting text, never colour or icon alone",
    selected: "selected is fill + weight + a \"Selected\" text cue (aria-current on links, aria-pressed on buttons, selected state on React Native) — never colour alone",
    disabled: "disabled interactive items use the native disabled button (or aria-disabled link without href) and say why in description/meta text",
  },
  keyboard: [
    "Tab reaches each interactive Item (and its secondary actions) in list order; Enter activates links, Enter/Space activates buttons",
    "Static items add no Tab stops; long lists keep natural Tab order — use Table/Select patterns when arrow-key navigation is required",
  ],
  agentRules: [
    'Import from the framework package root: import { Item, ItemGroup } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Wrap items in ItemGroup (label naming the collection when the context is not obvious); title is required unless composing ItemTitle children.",
    "Static by default: pass href for navigation (real link) or onClick/@click/onPress for an action (real button) — never both, never a clickable li/div.",
    "Parts ItemMedia/ItemContent/ItemTitle/ItemDescription/ItemActions compose custom rows; secondary action buttons live in ItemActions, outside the main link/button.",
    "Variants default/outline/muted, sizes sm/md/lg; selected needs the text cue it renders automatically, disabled needs a reason in text.",
    "React Native: ItemGroup is a labelled View, interactive items are >=44dp Pressables (link/button role, selected/disabled state), static items are plain Views.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-border, --sb-muted, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function itemGroupClassName(extra?: string): string {
  return ["sb-item-group", extra].filter(Boolean).join(" ");
}
export function itemClassName(
  variant: ItemVariant = "default", size: ItemSize = "md", extra?: string,
): string {
  return ["sb-item", `sb-item--${variant}`, `sb-item--${size}`, extra]
    .filter(Boolean).join(" ");
}
export function itemMainClassName(kind: ItemKind, extra?: string): string {
  return ["sb-item__main", `sb-item__main--${kind}`, extra].filter(Boolean).join(" ");
}
