import { forwardRef } from "react";
import type { View } from "react-native";
import { iconDefinitions, isIconName } from "@steadyblocks/core";
import { BaseIcon } from "./icon-base.js";
import type { IconProps } from "./icon-base.js";

export type { IconProps, IndividualIconProps } from "./icon-base.js";
export { createIcon } from "./icon-base.js";

/**
 * Stroke icon from the 200-icon set by dynamic name, rendered as rotated
 * segment Views (no SVG dependency). Prefer an individual export
 * (HomeIcon) for tree-shaking; Icon with a string name pulls the full set.
 */
export const Icon = forwardRef<View, IconProps>(function Icon(
  { name, definition, ...props }, ref,
) {
  const resolved = definition
    ?? (name && isIconName(name) ? iconDefinitions[name] : undefined);
  return <BaseIcon {...props} ref={ref} name={name} definition={resolved} />;
});
