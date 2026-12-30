import { defineComponent, h } from "vue";
import type { PropType } from "vue";
import { iconDefinitions, isIconName } from "@steadyblocks/core";
import type { IconDefinition, IconName, IconSegment, IconSize } from "@steadyblocks/core";
import { BaseIcon } from "./icon-base.js";

export { createIcon } from "./icon-base.js";

/**
 * Stroke icon from the 200-icon set by dynamic name. Prefer an individual
 * export (HomeIcon) for tree-shaking; Icon with a string name pulls the
 * full set by design. Fully configurable: name/paths/segments/definition,
 * size, strokeWidth, color (currentColor default), label/decorative,
 * rotate, flips, viewBox, class/style/data attributes.
 */
export const Icon = defineComponent({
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
      const definition = props.definition
        ?? (props.name && isIconName(props.name)
          ? iconDefinitions[props.name] : undefined);
      return h(BaseIcon, { ...props, ...attrs, definition });
    };
  },
});
