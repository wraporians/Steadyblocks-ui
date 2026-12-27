import type { ComponentSpec } from "./spec.js";

export const avatarSizes = ["sm", "md", "lg"] as const;
export type AvatarSize = (typeof avatarSizes)[number];

export const avatarSpec: ComponentSpec = {
  name: "avatar",
  states: ["image", "fallback (initials when no image or the image fails to load)"],
  aria: {
    alt: "image alt is the person's name; use alt=\"\" only when the name is already adjacent text",
    fallback: "initials fallback carries the full name as its accessible label; initials themselves are decorative",
  },
  keyboard: ["Avatar is not focusable; wrap in a real link/button if it navigates"],
  agentRules: [
    'Import from the framework package root: import { Avatar } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Always pass name so the initials fallback and accessible label work when the image is missing or fails.",
    "Do not rely on the image loading; the fallback is part of the contract.",
    "Style only through semantic tokens; never hard-code colours.",
  ],
};

/** Up to two initials from a display name: "Suraj Sanwal" -> "SS", "Ada" -> "A". */
export function avatarInitials(name?: string): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join("");
}

export function avatarClassName(size: AvatarSize = "md", extra?: string): string {
  return ["sb-avatar", `sb-avatar--${size}`, extra].filter(Boolean).join(" ");
}
