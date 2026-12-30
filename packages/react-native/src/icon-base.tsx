import { forwardRef } from "react";
import { View } from "react-native";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import {
  parseIconViewBox, resolveIconSegments, sanitizeIconSize,
  sanitizeStrokeWidth, transformIconSegments,
} from "@steadyblocks/core";
import type { IconConfig, IconDefinition, IconName, IconSize } from "@steadyblocks/core";
import { useSteadyblocksTheme } from "./theme.js";
import { iconSegmentLayout } from "./logic.js";

export interface IconProps extends Omit<ViewProps, "style">, IconConfig {
  style?: StyleProp<ViewStyle>;
}

/**
 * Stroke icon from the 200-icon set, rendered as rotated segment Views
 * (no SVG dependency). Prefer an individual export (HomeIcon) for
 * tree-shaking; Icon with a string name pulls the full set. Configurable:
 * name/paths/segments/definition, size, strokeWidth, color (theme text
 * default), label/decorative, rotate, flips, viewBox, style/testID.
 */
export const BaseIcon = forwardRef<View, IconProps>(function BaseIcon(
  {
    name, paths, segments, definition, size = "md", strokeWidth, color,
    label, decorative, rotate, flipHorizontal, flipVertical, viewBox,
    style, accessibilityLabel, ...props
  },
  ref,
) {
  const { tokens } = useSteadyblocksTheme();
  const px = sanitizeIconSize(size);
  const stroke = sanitizeStrokeWidth(strokeWidth);
  const vb = parseIconViewBox(viewBox ?? definition?.viewBox);
  const isDecorative = decorative ?? !label;
  const drawn = [...new Map(transformIconSegments(
    resolveIconSegments({ name, paths, segments, definition }),
    { rotate, flipHorizontal, flipVertical, viewBox: viewBox ?? definition?.viewBox },
  ).map((segment) => [segment.join(","), segment])).values()];
  return (
    <View
      {...props}
      ref={ref}
      accessible={!isDecorative}
      accessibilityRole={isDecorative ? undefined : "image"}
      accessibilityLabel={isDecorative ? undefined : (accessibilityLabel ?? label)}
      importantForAccessibility={isDecorative ? "no-hide-descendants" : undefined}
      style={[{ width: px, height: px }, style]}
    >
      {drawn.map((segment) => {
        const layout = iconSegmentLayout(segment, px, vb, stroke);
        return (
          <View
            key={`${segment[0]},${segment[1]}-${segment[2]},${segment[3]}`}
            style={{
              position: "absolute",
              left: layout.left,
              top: layout.top,
              width: layout.width,
              height: layout.height,
              borderRadius: layout.height / 2,
              backgroundColor: color ?? tokens.text,
              transform: [{ rotate: `${layout.rotateDeg}deg` }],
            }}
          />
        );
      })}
    </View>
  );
});

export type IndividualIconProps = Omit<
  IconProps, "name" | "paths" | "segments" | "definition"
>;

/** Bind a definition to a component; the tree-shakeable per-icon export. */
export function createIcon(definition: IconDefinition, displayName?: string) {
  const Component = forwardRef<View, IndividualIconProps>(
    function IndividualIcon(props, ref) {
      return <BaseIcon {...props} ref={ref} definition={definition} />;
    },
  );
  Component.displayName = displayName ?? `${definition.name}Icon`;
  return Component;
}

export type { IconDefinition, IconName, IconSize };
