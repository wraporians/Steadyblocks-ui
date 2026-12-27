import { defineComponent, h } from "vue";
import type { PropType } from "vue";
import { buttonClassName, buttonSizes, buttonVariants } from "@wrapcraft/core";
import type { ButtonSize, ButtonVariant } from "@wrapcraft/core";

export const Button = /*#__PURE__*/ defineComponent({
  name: "WcButton",
  inheritAttrs: false,
  props: {
    variant: { type: String as PropType<ButtonVariant>, default: "primary", validator: (v: string) => (buttonVariants as readonly string[]).includes(v) },
    size: { type: String as PropType<ButtonSize>, default: "md", validator: (v: string) => (buttonSizes as readonly string[]).includes(v) },
    loading: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    type: { type: String as PropType<"button" | "submit" | "reset">, default: "button" },
  },
  setup(props, { slots, attrs }) {
    return () =>
      h(
        "button",
        {
          ...attrs,
          type: props.type,
          class: buttonClassName(props.variant, props.size, typeof attrs.class === "string" ? attrs.class : undefined),
          "data-variant": props.variant,
          "data-size": props.size,
          "data-loading": props.loading || undefined,
          disabled: props.disabled || props.loading,
          "aria-busy": props.loading || undefined,
        },
        [props.loading ? h("span", { class: "wc-button__spinner", "aria-hidden": "true" }) : null, ...(slots.default?.() ?? [])],
      );
  },
});
