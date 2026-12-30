import { forwardRef } from "react";
import type { SVGProps } from "react";
import {
  iconClassName, iconTransformCss, resolveIconSegments, sanitizeIconSize,
  sanitizeStrokeWidth,
} from "@steadyblocks/core";
import type { IconConfig, IconDefinition, IconName, IconSize } from "@steadyblocks/core";

export interface IconProps
  extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "rotate" | "strokeWidth" | "viewBox">, IconConfig {
  /** Accessible name; omit for decorative (the default). */
  label?: string;
}

/**
 * Stroke icon renderer without the name registry: individual exports bind
 * a definition here so bundlers tree-shake the other 199. The dynamic
 * Icon (icon.tsx) adds string-name lookup on top.
 */
export const BaseIcon = forwardRef<SVGSVGElement, IconProps>(function BaseIcon(
  {
    name, paths, segments, definition, size = "md", strokeWidth, color,
    label, decorative, rotate, flipHorizontal, flipVertical, viewBox,
    className, style, ...props
  },
  ref,
) {
  const px = sanitizeIconSize(size);
  const isDecorative = decorative ?? !label;
  const transform = iconTransformCss({ rotate, flipHorizontal, flipVertical });
  const drawn = [...new Map(resolveIconSegments({ name, paths, segments, definition })
    .map((segment) => [segment.join(","), segment])).values()];
  return (
    <svg
      {...props}
      ref={ref}
      viewBox={viewBox ?? definition?.viewBox ?? "0 0 24 24"}
      width={px}
      height={px}
      fill="none"
      stroke={color ?? "currentColor"}
      strokeWidth={sanitizeStrokeWidth(strokeWidth)}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={isDecorative ? undefined : "img"}
      aria-label={isDecorative ? undefined : label}
      aria-hidden={isDecorative || undefined}
      focusable="false"
      data-icon={name ?? definition?.name}
      className={iconClassName(size as IconSize | number, className)}
      style={{ ...(transform ? { transform } : null), ...style }}
    >
      {drawn.map(
        ([x1, y1, x2, y2]) => (
          <line key={`${x1},${y1}-${x2},${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} />
        ),
      )}
    </svg>
  );
});

export type IndividualIconProps = Omit<IconProps, "name" | "paths" | "segments" | "definition">;

/** Bind a definition to a component; the tree-shakeable per-icon export. */
export function createIcon(definition: IconDefinition, displayName?: string) {
  const Component = forwardRef<SVGSVGElement, IndividualIconProps>(
    function IndividualIcon(props, ref) {
      return <BaseIcon {...props} ref={ref} definition={definition} />;
    },
  );
  Component.displayName = displayName ?? `${definition.name}Icon`;
  return Component;
}

export type { IconDefinition, IconName, IconSize };
