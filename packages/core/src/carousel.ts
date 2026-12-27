import type { ComponentSpec } from "./spec.js";

export interface CarouselItemData {
  id: string;
  title: string;
  description?: string;
}

/** Clamp/wrap a slide index; loop wraps, otherwise stops at both ends. */
export function carouselIndex(index: number, count: number, loop = false): number {
  if (count <= 0) return 0;
  if (loop) return ((index % count) + count) % count;
  return Math.min(count - 1, Math.max(0, index));
}
export function carouselNextIndex(index: number, count: number, loop = false): number {
  return carouselIndex(index + 1, count, loop);
}
export function carouselPreviousIndex(index: number, count: number, loop = false): number {
  return carouselIndex(index - 1, count, loop);
}
export function carouselCanGoNext(index: number, count: number, loop = false): boolean {
  return count > 1 && (loop || index < count - 1);
}
export function carouselCanGoPrevious(index: number, count: number, loop = false): boolean {
  return count > 1 && (loop || index > 0);
}
/** "Slide 2 of 5: <title>" — position plus name, never a bare number. */
export function carouselSlideLabel(index: number, count: number, title?: string): string {
  return `Slide ${index + 1} of ${count}${title ? `: ${title}` : ""}`;
}
/** Sanitised autoplay interval: 0 = off, otherwise clamped to 3000..30000ms. */
export function sanitizeCarouselAutoPlay(ms?: number | null): number {
  if (!ms || !Number.isFinite(ms) || ms <= 0) return 0;
  return Math.min(30000, Math.max(3000, Math.round(ms)));
}

export const carouselSpec: ComponentSpec = {
  name: "carousel",
  states: ["default", "first", "last", "autoplaying", "paused", "focus-visible"],
  aria: {
    role: "region with aria-roledescription=carousel and a label naming the set; each slide is a group with aria-roledescription=slide labelled \"Slide n of m: <title>\"",
    slides: "only the current slide is visible/exposed; inactive slides are hidden so their content leaves the tab order and accessibility tree",
    controls: "previous/next are real buttons labelled Previous slide / Next slide and disable at the ends unless loop; dot buttons are labelled Go to slide n: <title> with aria-current on the current slide",
    status: "a polite live region announces Slide n of m: <title> when the slide changes; focus never moves on change",
    autoplay: "autoplay is off by default; when enabled a Pause/Play button is shown, rotation pauses on hover and while focus is inside, and never runs under prefers-reduced-motion",
  },
  keyboard: [
    "Tab reaches previous, the slide content, next and the dot controls in order",
    "Dot controls use roving tabindex: ArrowLeft/ArrowRight move between dots and select, Home/End jump to first/last slide",
    "ArrowLeft/ArrowRight on the carousel region (outside text inputs) move one slide",
  ],
  agentRules: [
    'Import from the framework package root: import { Carousel } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native").',
    "Pass label naming the set and items=[{ id, title, description }] (renderItem / item slot for richer slide content); index/defaultIndex + onIndexChange (React, React Native) or v-model:index (Vue).",
    "Keep slides short and put essential content outside the carousel too — hidden slides are not read until shown. loop wraps past the ends; without it previous/next disable at the ends.",
    "autoPlay (ms) is opt-in and pausable; never autoplay essential or long-form content.",
    "React Native: current slide View with Slide n of m label, >=44dp previous/next/dot Pressables with selected state; swipe is not implemented — controls are the contract.",
    "Style only through semantic tokens (--sb-surface-raised, --sb-text, --sb-accent, --sb-focus); never hard-code colours.",
  ],
};

export function carouselClassName(extra?: string): string {
  return ["sb-carousel", extra].filter(Boolean).join(" ");
}
export function carouselSlideClassName(extra?: string): string {
  return ["sb-carousel__slide", extra].filter(Boolean).join(" ");
}
