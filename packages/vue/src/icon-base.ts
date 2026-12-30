import { defineComponent, h } from "vue";
import type { PropType } from "vue";
import {
  iconClassName, iconTransformCss, resolveIconSegments, sanitizeIconSize,
  sanitizeStrokeWidth,
} from "@steadyblocks/core";
import type {
  IconDefinition, IconName, IconSegment, IconSize,
} from "@steadyblocks/core";

const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;

/**
 * Stroke icon from the 200-icon set. Prefer an individual export
 * (HomeIcon) for tree-shaking; Icon with a string name pulls the full set.
 * Fully configurable: name/paths/segments/definition, size, strokeWidth,
 * color (currentColor default), label/decorative, rotate, flips, viewBox,
 * class/style/data attributes.
 */
export const BaseIcon = defineComponent({
  name: "SbIcon",
  inheritAttrs: false,
  props: {
    name: { type: String as PropType<IconName>, default: undefined },
    paths: { type: Array as PropType<readonly string[]>, default: undefined },
    segments: {
      type: Array as PropType<readonly IconSegment[]>, default: undefined,
    },
    definition: { type: Object as PropType<IconDefinition>, default: undefined },
    size: {
      type: [String, Number] as PropType<IconSize | number>, default: "md",
    },
    strokeWidth: { type: Number, default: undefined },
    color: { type: String, default: undefined },
    label: { type: String, default: undefined },
    decorative: { type: Boolean, default: undefined },
    rotate: { type: Number, default: undefined },
    flipHorizontal: { type: Boolean, default: false },
    flipVertical: { type: Boolean, default: false },
    viewBox: { type: String, default: undefined },
  },
  setup(props, { attrs }) {
    return () => {
      const { class: _class, style, ...rest } = attrs;
      const px = sanitizeIconSize(props.size);
      const isDecorative = props.decorative ?? !props.label;
      const transform = iconTransformCss(props);
      const userStyle = typeof style === "object" && style !== null
        ? style as Record<string, string> : {};
      return h("svg", {
        ...rest,
        viewBox: props.viewBox ?? props.definition?.viewBox ?? "0 0 24 24",
        width: px,
        height: px,
        fill: "none",
        stroke: props.color ?? "currentColor",
        "stroke-width": sanitizeStrokeWidth(props.strokeWidth),
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        role: isDecorative ? undefined : "img",
        "aria-label": isDecorative ? undefined : props.label,
        "aria-hidden": isDecorative || undefined,
        focusable: "false",
        "data-icon": props.name ?? props.definition?.name,
        class: iconClassName(props.size, attrClass(attrs)),
        style: { ...(transform ? { transform } : null), ...userStyle },
      }, resolveIconSegments(props).map(([x1, y1, x2, y2]) =>
        h("line", { x1, y1, x2, y2 })));
    };
  },
});

/** Bind a definition to a component; the tree-shakeable per-icon export. */
export function createIcon(definition: IconDefinition, displayName?: string) {
  return defineComponent({
    name: displayName ?? `Sb${definition.name}Icon`,
    inheritAttrs: false,
    props: {
      size: {
        type: [String, Number] as PropType<IconSize | number>, default: "md",
      },
      strokeWidth: { type: Number, default: undefined },
      color: { type: String, default: undefined },
      label: { type: String, default: undefined },
      decorative: { type: Boolean, default: undefined },
      rotate: { type: Number, default: undefined },
      flipHorizontal: { type: Boolean, default: false },
      flipVertical: { type: Boolean, default: false },
      viewBox: { type: String, default: undefined },
    },
    setup(props, { attrs }) {
      return () => h(BaseIcon, { ...props, ...attrs, definition });
    },
  });
}

export type { IconDefinition, IconName, IconSize };
