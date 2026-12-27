import { defineComponent, h } from "vue";
import type { PropType } from "vue";
import { cardClassName, cardPartClassNames, cardVariants } from "@wrapcraft/core";
import type { CardVariant } from "@wrapcraft/core";

export const Card = /*#__PURE__*/ defineComponent({
  name: "WcCard",
  inheritAttrs: false,
  props: {
    variant: { type: String as PropType<CardVariant>, default: "elevated", validator: (v: string) => (cardVariants as readonly string[]).includes(v) },
    as: { type: String as PropType<"div" | "article" | "section">, default: "div" },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        props.as,
        {
          ...attrs,
          class: cardClassName(props.variant, typeof attrs.class === "string" ? attrs.class : undefined),
          "data-variant": props.variant,
        },
        slots.default?.(),
      );
  },
});

function part(name: keyof typeof cardPartClassNames, tag = "div") {
  return defineComponent({
    name: `WcCard${name[0].toUpperCase()}${name.slice(1)}`,
    inheritAttrs: false,
    setup(_props, { attrs, slots }) {
      return () =>
        h(
          tag,
          { ...attrs, class: [cardPartClassNames[name], typeof attrs.class === "string" ? attrs.class : undefined].filter(Boolean).join(" ") },
          slots.default?.(),
        );
    },
  });
}

export const CardHeader = part("header");
export const CardContent = part("content");
export const CardFooter = part("footer");
export const CardDescription = part("description", "p");

export const CardTitle = /*#__PURE__*/ defineComponent({
  name: "WcCardTitle",
  inheritAttrs: false,
  props: {
    as: { type: String as PropType<"h2" | "h3" | "h4" | "h5" | "h6">, default: "h3" },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        props.as,
        { ...attrs, class: [cardPartClassNames.title, typeof attrs.class === "string" ? attrs.class : undefined].filter(Boolean).join(" ") },
        slots.default?.(),
      );
  },
});
