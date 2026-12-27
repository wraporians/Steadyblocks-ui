import { defineComponent, h } from "vue";
import type { PropType, VNodeChild } from "vue";
import {
  aspectRatioClassName, aspectRatioStyleValue, breadcrumbClassName, breadcrumbEllipsisClassName,
  breadcrumbItemClassName, breadcrumbLinkClassName, breadcrumbListClassName, breadcrumbPageClassName,
  breadcrumbSeparatorClassName, buttonGroupClassName, buttonGroupOrientations,
  buttonGroupSeparatorClassName, collapseBreadcrumbItems, isBreadcrumbEllipsis, kbdClassName,
  kbdGroupClassName, kbdSizes, typographyClassName, typographyElement, typographyElements,
  typographyVariants,
  safeHref, safeTargetRel,
} from "@steadyblocks/core";
import type {
  BreadcrumbItemLike, ButtonGroupOrientation, KbdSize, TypographyElement, TypographyVariant,
} from "@steadyblocks/core";

const attrClass = (attrs: Record<string, unknown>) =>
  typeof attrs.class === "string" ? attrs.class : undefined;
const validator = (values: readonly string[]) => (v: string) => values.includes(v);

/* ------------------------------- AspectRatio ------------------------------ */

export const AspectRatio = defineComponent({
  name: "SbAspectRatio",
  inheritAttrs: false,
  props: {
    ratio: { type: Number, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, style, ...rest } = attrs as Record<string, unknown> & { style?: string };
      const ratioStyle = `aspect-ratio:${aspectRatioStyleValue(props.ratio)}`;
      return h(
        "div",
        {
          ...rest,
          class: aspectRatioClassName(attrClass(attrs)),
          style: style ? `${ratioStyle};${style}` : ratioStyle,
          "data-ratio": props.ratio,
        },
        slots.default?.(),
      );
    };
  },
});

/* ------------------------------- Breadcrumb ------------------------------- */

export const BreadcrumbList = defineComponent({
  name: "SbBreadcrumbList",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const { class: _class, ...rest } = attrs;
    return () => h("ol", { ...rest, class: breadcrumbListClassName(attrClass(attrs)) }, slots.default?.());
  },
});

export const BreadcrumbItem = defineComponent({
  name: "SbBreadcrumbItem",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const { class: _class, ...rest } = attrs;
    return () => h("li", { ...rest, class: breadcrumbItemClassName(attrClass(attrs)) }, slots.default?.());
  },
});

export const BreadcrumbLink = defineComponent({
  name: "SbBreadcrumbLink",
  inheritAttrs: false,
  props: {
    href: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const { class: _class, ...rest } = attrs;
    return () =>
      h("a", { ...rest, href: safeHref(props.href), rel: safeTargetRel(attrs.target as string, attrs.rel as string), class: breadcrumbLinkClassName(attrClass(attrs)) }, slots.default?.());
  },
});

export const BreadcrumbPage = defineComponent({
  name: "SbBreadcrumbPage",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const { class: _class, ...rest } = attrs;
    return () =>
      h(
        "span",
        { ...rest, "aria-current": "page", class: breadcrumbPageClassName(attrClass(attrs)) },
        slots.default?.(),
      );
  },
});

export const BreadcrumbSeparator = defineComponent({
  name: "SbBreadcrumbSeparator",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const { class: _class, ...rest } = attrs;
    return () =>
      h(
        "li",
        { ...rest, role: "presentation", "aria-hidden": "true", class: breadcrumbSeparatorClassName(attrClass(attrs)) },
        slots.default?.() ?? "/",
      );
  },
});

export const BreadcrumbEllipsis = defineComponent({
  name: "SbBreadcrumbEllipsis",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const { class: _class, ...rest } = attrs;
    return () =>
      h("span", { ...rest, class: breadcrumbEllipsisClassName(attrClass(attrs)) }, [
        h("span", { "aria-hidden": "true" }, slots.default?.() ?? "…"),
        h("span", { class: "sb-sr-only" }, "More pages"),
      ]);
  },
});

export const Breadcrumb = defineComponent({
  name: "SbBreadcrumb",
  inheritAttrs: false,
  props: {
    label: { type: String, default: "Breadcrumb" },
    items: { type: Array as PropType<BreadcrumbItemLike[]>, default: undefined },
    maxItems: { type: Number, default: undefined },
    separator: { type: String, default: "/" },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      let content: VNodeChild[];
      if (props.items) {
        const entries = collapseBreadcrumbItems(props.items, props.maxItems);
        content = [
          h(BreadcrumbList, null, () =>
            entries.flatMap((entry, index) => {
              const last = index === entries.length - 1;
              if (isBreadcrumbEllipsis(entry)) {
                return [
                  h(BreadcrumbItem, { key: `ellipsis-${index}` }, () => h(BreadcrumbEllipsis)),
                  h(BreadcrumbSeparator, { key: `sep-${index}` }, () => props.separator),
                ];
              }
              const current = entry.current || last;
              return [
                h(BreadcrumbItem, { key: `${entry.label}-${index}` }, () =>
                  current || !entry.href
                    ? h(BreadcrumbPage, null, () => entry.label)
                    : h(BreadcrumbLink, { href: entry.href }, () => entry.label),
                ),
                ...(last ? [] : [h(BreadcrumbSeparator, { key: `sep-${index}` }, () => props.separator)]),
              ];
            }),
          ),
        ];
      } else {
        content = slots.default?.() ?? [];
      }
      return h(
        "nav",
        { ...rest, "aria-label": props.label, class: breadcrumbClassName(attrClass(attrs)) },
        content,
      );
    };
  },
});

/* ------------------------------- ButtonGroup ------------------------------ */

export const ButtonGroup = defineComponent({
  name: "SbButtonGroup",
  inheritAttrs: false,
  props: {
    orientation: {
      type: String as PropType<ButtonGroupOrientation>,
      default: "horizontal",
      validator: validator(buttonGroupOrientations),
    },
    label: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs as Record<string, unknown>;
      return h(
        "div",
        {
          ...rest,
          role: "group",
          "aria-label": props.label ?? (rest["aria-label"] as string | undefined),
          "aria-orientation": props.orientation,
          class: buttonGroupClassName(props.orientation, attrClass(attrs)),
          "data-orientation": props.orientation,
        },
        slots.default?.(),
      );
    };
  },
});

export const ButtonGroupSeparator = defineComponent({
  name: "SbButtonGroupSeparator",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    const { class: _class, ...rest } = attrs;
    return () =>
      h("div", { ...rest, "aria-hidden": "true", class: buttonGroupSeparatorClassName(attrClass(attrs)) });
  },
});

/* ----------------------------------- Kbd ---------------------------------- */

export const Kbd = defineComponent({
  name: "SbKbd",
  inheritAttrs: false,
  props: {
    size: { type: String as PropType<KbdSize>, default: "md", validator: validator(kbdSizes) },
  },
  setup(props, { attrs, slots }) {
    const { class: _class, ...rest } = attrs;
    return () =>
      h(
        "kbd",
        { ...rest, class: kbdClassName(props.size, attrClass(attrs)), "data-size": props.size },
        slots.default?.(),
      );
  },
});

export const KbdGroup = defineComponent({
  name: "SbKbdGroup",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const { class: _class, ...rest } = attrs;
    return () => h("span", { ...rest, class: kbdGroupClassName(attrClass(attrs)) }, slots.default?.());
  },
});

/* ------------------------------- Typography ------------------------------- */

export const Typography = defineComponent({
  name: "SbTypography",
  inheritAttrs: false,
  props: {
    variant: {
      type: String as PropType<TypographyVariant>,
      default: "body",
      validator: validator(typographyVariants),
    },
    as: {
      type: String as PropType<TypographyElement>,
      default: undefined,
      validator: validator(typographyElements),
    },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const { class: _class, ...rest } = attrs;
      return h(
        typographyElement(props.variant, props.as),
        { ...rest, class: typographyClassName(props.variant, attrClass(attrs)), "data-variant": props.variant },
        slots.default?.(),
      );
    };
  },
});
