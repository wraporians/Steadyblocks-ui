import { defineComponent, h, onBeforeUnmount, ref, watch } from "vue";
import type { PropType } from "vue";
import {
  avatarClassName, avatarInitials, avatarSizes, badgeClassName, badgeVariants, progressClassName,
  progressPercent, separatorClassName, separatorOrientations, skeletonClassName, skeletonRegionClassName,
  skeletonRegionRemainingMs, skeletonVariants, SKELETON_HANDOFF_MS, SKELETON_MIN_DISPLAY_MS,
  spinnerClassName, spinnerSizes,
} from "@steadyblocks/core";
import type {
  AvatarSize, BadgeVariant, SeparatorOrientation, SkeletonRegionPhase, SkeletonVariant, SpinnerSize,
} from "@steadyblocks/core";

const cls = (base: string, attrs: Record<string, unknown>) =>
  [base, typeof attrs.class === "string" ? attrs.class : undefined].filter(Boolean).join(" ");

export const Badge = defineComponent({
  name: "SbBadge",
  inheritAttrs: false,
  props: {
    variant: { type: String as PropType<BadgeVariant>, default: "default", validator: (v: string) => (badgeVariants as readonly string[]).includes(v) },
  },
  setup(props, { attrs, slots }) {
    return () => h("span", { ...attrs, class: cls(badgeClassName(props.variant), attrs), "data-variant": props.variant }, slots.default?.());
  },
});

export const Avatar = defineComponent({
  name: "SbAvatar",
  inheritAttrs: false,
  props: {
    src: { type: String, default: undefined },
    name: { type: String, default: undefined },
    alt: { type: String, default: undefined },
    size: { type: String as PropType<AvatarSize>, default: "md", validator: (v: string) => (avatarSizes as readonly string[]).includes(v) },
  },
  setup(props, { attrs }) {
    const failed = ref(false);
    return () => {
      const showImage = Boolean(props.src) && !failed.value;
      return h(
        "span",
        {
          ...attrs,
          class: cls(avatarClassName(props.size), attrs),
          "data-size": props.size,
          role: showImage ? undefined : "img",
          "aria-label": showImage ? undefined : props.name,
        },
        [
          h("span", { "aria-hidden": "true" }, avatarInitials(props.name)),
          showImage
            ? h("img", {
                class: "sb-avatar__img",
                src: props.src,
                alt: props.alt ?? props.name ?? "",
                referrerpolicy: "no-referrer",
                onError: () => { failed.value = true; },
              })
            : null,
        ],
      );
    };
  },
});

export const Separator = defineComponent({
  name: "SbSeparator",
  inheritAttrs: false,
  props: {
    orientation: { type: String as PropType<SeparatorOrientation>, default: "horizontal", validator: (v: string) => (separatorOrientations as readonly string[]).includes(v) },
    decorative: { type: Boolean, default: true },
  },
  setup(props, { attrs }) {
    return () => {
      const className = cls(separatorClassName(props.orientation), attrs);
      if (props.orientation === "horizontal" && !props.decorative) {
        return h("hr", { ...attrs, class: className });
      }
      return h("div", {
        ...attrs,
        class: className,
        role: props.decorative ? undefined : "separator",
        "aria-orientation": props.decorative ? undefined : props.orientation,
        "aria-hidden": props.decorative || undefined,
      });
    };
  },
});

export const Skeleton = defineComponent({
  name: "SbSkeleton",
  inheritAttrs: false,
  props: {
    variant: { type: String as PropType<SkeletonVariant>, default: "rectangular", validator: (v: string) => (skeletonVariants as readonly string[]).includes(v) },
    width: { type: [Number, String] as PropType<number | string>, default: undefined },
    height: { type: [Number, String] as PropType<number | string>, default: undefined },
  },
  setup(props, { attrs }) {
    return () =>
      h("span", {
        ...attrs,
        "aria-hidden": "true",
        class: cls(skeletonClassName(props.variant), attrs),
        style: {
          width: props.width,
          height: props.height ?? (props.variant === "text" ? undefined : props.variant === "circular" ? props.width : "1rem"),
        },
      });
  },
});

export const SkeletonRegion = defineComponent({
  name: "SbSkeletonRegion",
  inheritAttrs: false,
  props: {
    loading: { type: Boolean, required: true },
    label: { type: String, default: "Loading" },
    minDisplayMs: { type: Number, default: SKELETON_MIN_DISPLAY_MS },
    minHeight: { type: [Number, String] as PropType<number | string>, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const phase = ref<SkeletonRegionPhase>(props.loading ? "loading" : "ready");
    const root = ref<HTMLElement | null>(null);
    let shownAt = props.loading ? Date.now() : 0;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    watch(() => props.loading, (loading) => {
      clear();
      if (loading) { shownAt = Date.now(); phase.value = "loading"; return; }
      if (phase.value !== "loading") return;
      const wait = skeletonRegionRemainingMs(shownAt, Date.now(), props.minDisplayMs);
      timers.push(setTimeout(() => {
        const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const token = root.value && typeof window !== "undefined"
          ? Number.parseFloat(window.getComputedStyle(root.value).getPropertyValue("--sb-motion-base"))
          : Number.NaN;
        const fadeMs = reduced ? 0 : Number.isFinite(token) ? token : SKELETON_HANDOFF_MS;
        if (fadeMs <= 0) { phase.value = "ready"; return; }
        phase.value = "handoff";
        timers.push(setTimeout(() => { phase.value = "ready"; }, fadeMs));
      }, wait));
    });
    onBeforeUnmount(clear);
    return () => h("div", {
      ...attrs,
      ref: root,
      "aria-busy": phase.value === "loading" ? "true" : undefined,
      class: cls(skeletonRegionClassName(phase.value), attrs),
      style: { minHeight: props.minHeight },
    }, [
      h("span", { role: "status", "aria-live": "polite", class: "sb-skeleton-region__status" },
        phase.value === "loading" ? props.label : ""),
      phase.value !== "ready"
        ? h("div", { "aria-hidden": "true", class: "sb-skeleton-region__fallback" }, slots.fallback?.())
        : null,
      phase.value !== "loading"
        ? h("div", { class: "sb-skeleton-region__content" }, slots.default?.())
        : null,
    ]);
  },
});

export const Spinner = defineComponent({
  name: "SbSpinner",
  inheritAttrs: false,
  props: {
    size: { type: String as PropType<SpinnerSize>, default: "md", validator: (v: string) => (spinnerSizes as readonly string[]).includes(v) },
    label: { type: String, default: "Loading" },
  },
  setup(props, { attrs }) {
    return () => {
      const decorative = attrs["aria-hidden"] === true || attrs["aria-hidden"] === "true";
      return h("span", {
        ...attrs,
        role: decorative ? undefined : "status",
        "aria-label": decorative ? undefined : props.label,
        class: cls(spinnerClassName(props.size), attrs),
      });
    };
  },
});

export const Progress = defineComponent({
  name: "SbProgress",
  inheritAttrs: false,
  props: {
    value: { type: Number as PropType<number | null>, default: undefined },
    max: { type: Number, default: 100 },
    label: { type: String, required: true },
  },
  setup(props, { attrs }) {
    return () => {
      const percent = progressPercent(props.value, props.max);
      const indeterminate = percent === null;
      return h(
        "div",
        {
          ...attrs,
          role: "progressbar",
          "aria-label": props.label,
          "aria-valuemin": 0,
          "aria-valuemax": props.max,
          "aria-valuenow": indeterminate ? undefined : Math.min(props.max, Math.max(0, props.value as number)),
          "aria-valuetext": indeterminate ? undefined : `${Math.round(percent)}%`,
          class: [cls(progressClassName(), attrs), indeterminate ? "sb-progress--indeterminate" : undefined].filter(Boolean).join(" "),
        },
        [h("span", { class: "sb-progress__bar", style: indeterminate ? undefined : { transform: `scaleX(${percent / 100})` } })],
      );
    };
  },
});
