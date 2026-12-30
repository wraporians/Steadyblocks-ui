import { forwardRef } from "react";
import { iconDefinitions, isIconName } from "@steadyblocks/core";
import { BaseIcon } from "./icon-base.js";
import type { IconProps } from "./icon-base.js";

export type { IconProps, IndividualIconProps } from "./icon-base.js";
export { createIcon } from "./icon-base.js";

/**
 * Stroke icon from the 200-icon set by dynamic name. Prefer an individual
 * export (HomeIcon) for tree-shaking; Icon with a string name pulls the
 * full set by design. Fully configurable: name/paths/segments/definition,
 * size, strokeWidth, color (currentColor default), label/decorative,
 * rotate, flips, viewBox, className/style/data attributes.
 */
export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
  { name, definition, ...props }, ref,
) {
  const resolved = definition
    ?? (name && isIconName(name) ? iconDefinitions[name] : undefined);
  return <BaseIcon {...props} ref={ref} name={name} definition={resolved} />;
});
