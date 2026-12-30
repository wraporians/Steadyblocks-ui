import { forwardRef, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import {
  avatarClassName, avatarInitials, badgeClassName, progressClassName, progressPercent,
  separatorClassName, skeletonClassName, skeletonRegionClassName, skeletonRegionRemainingMs,
  SKELETON_HANDOFF_MS, SKELETON_MIN_DISPLAY_MS, spinnerClassName,
} from "@steadyblocks/core";
import type {
  AvatarSize, BadgeVariant, SeparatorOrientation, SkeletonRegionPhase, SkeletonVariant, SpinnerSize,
} from "@steadyblocks/core";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children?: ReactNode;
}
/** Plain text status label — never clickable; meaning must be in the text. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = "default", className, ...props }, ref,
) {
  return <span {...props} ref={ref} className={badgeClassName(variant, className)} data-variant={variant} />;
});

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  src?: string;
  /** Person's name: image alt + initials fallback + accessible label. */
  name?: string;
  /** Override alt; use "" only when the name is adjacent text. */
  alt?: string;
  size?: AvatarSize;
}
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { src, name, alt, size = "md", className, "aria-label": ariaLabel, ...props }, ref,
) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  const fallbackLabel = ariaLabel ?? name;
  return (
    <span
      {...props}
      ref={ref}
      className={avatarClassName(size, className)}
      data-size={size}
      role={showImage || !fallbackLabel ? undefined : "img"}
      aria-label={showImage ? undefined : fallbackLabel}
      aria-hidden={!showImage && !fallbackLabel ? true : undefined}
    >
      <span aria-hidden="true">{avatarInitials(name)}</span>
      {showImage ? (
        <img className="sb-avatar__img" src={src} alt={alt ?? name ?? ""} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : null}
    </span>
  );
});

export interface SeparatorProps extends HTMLAttributes<HTMLElement> {
  orientation?: SeparatorOrientation;
  /** Default true: hidden from assistive tech. Set false for a semantic divider. */
  decorative?: boolean;
}
export const Separator = forwardRef<HTMLElement, SeparatorProps>(function Separator(
  { orientation = "horizontal", decorative = true, className, ...props }, ref,
) {
  const cls = separatorClassName(orientation, className);
  if (orientation === "horizontal" && !decorative) {
    return <hr {...props} ref={ref as never} className={cls} />;
  }
  return (
    <div
      {...props}
      ref={ref as never}
      className={cls}
      role={decorative ? undefined : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      aria-hidden={decorative || undefined}
    />
  );
});

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
}
/** Decorative loading placeholder; announce loading on the region, not here. */
export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { variant = "rectangular", width, height, className, style, ...props }, ref,
) {
  return (
    <span
      {...props}
      ref={ref}
      aria-hidden="true"
      className={skeletonClassName(variant, className)}
      style={{ width, height: height ?? (variant === "text" ? undefined : variant === "circular" ? width : "1rem"), ...style }}
    />
  );
});

export interface SkeletonRegionProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** True while content loads; the fallback shows for at least `minDisplayMs`. */
  loading: boolean;
  /** Status text announced once while loading; name the task. */
  label?: string;
  /** Minimum skeleton display time in ms (anti-flash floor); 0 disables. */
  minDisplayMs?: number;
  /** Reserved geometry: keeps the region at least this tall across the swap. */
  minHeight?: number | string;
  /** Skeleton placeholder(s) matching the content geometry; nothing focusable. */
  fallback?: ReactNode;
  children?: ReactNode;
}
/**
 * Loading handoff region: aria-busy + one status announcement while loading,
 * then an opacity-only crossfade to content (instant under reduced motion /
 * data-sb-motion="none"). Children unmount while loading.
 */
export const SkeletonRegion = forwardRef<HTMLDivElement, SkeletonRegionProps>(function SkeletonRegion(
  { loading, label = "Loading", minDisplayMs = SKELETON_MIN_DISPLAY_MS, minHeight, fallback, children, className, style, ...props }, ref,
) {
  const [phase, setPhase] = useState<SkeletonRegionPhase>(loading ? "loading" : "ready");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const shownAt = useRef(loading ? Date.now() : 0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (loading) {
      shownAt.current = Date.now();
      setPhase("loading");
      return;
    }
    if (phaseRef.current !== "loading") return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = skeletonRegionRemainingMs(shownAt.current, Date.now(), minDisplayMs);
    timers.push(setTimeout(() => {
      const el = rootRef.current;
      const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const token = el && typeof window !== "undefined"
        ? Number.parseFloat(window.getComputedStyle(el).getPropertyValue("--sb-motion-base"))
        : Number.NaN;
      const fadeMs = reduced ? 0 : Number.isFinite(token) ? token : SKELETON_HANDOFF_MS;
      if (fadeMs <= 0) { setPhase("ready"); return; }
      setPhase("handoff");
      timers.push(setTimeout(() => setPhase("ready"), fadeMs));
    }, wait));
    return () => timers.forEach(clearTimeout);
  }, [loading, minDisplayMs]);
  return (
    <div
      {...props}
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      aria-busy={phase === "loading" ? true : undefined}
      className={skeletonRegionClassName(phase, className)}
      style={{ minHeight, ...style }}
    >
      <span role="status" aria-live="polite" className="sb-skeleton-region__status">
        {phase === "loading" ? label : ""}
      </span>
      {phase !== "ready" && (
        <div aria-hidden="true" className="sb-skeleton-region__fallback">{fallback}</div>
      )}
      {phase !== "loading" && <div className="sb-skeleton-region__content">{children}</div>}
    </div>
  );
});

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  /** Accessible status label; name the actual task. */
  label?: string;
}
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = "md", label = "Loading", className, ...props }, ref,
) {
  const decorative = props["aria-hidden"] === true || props["aria-hidden"] === "true";
  return (
    <span
      {...props}
      ref={ref}
      role={decorative ? undefined : "status"}
      aria-label={decorative ? undefined : label}
      className={spinnerClassName(size, className)}
    />
  );
});

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Omit for indeterminate. */
  value?: number | null;
  max?: number;
  /** Required accessible name, e.g. "Upload progress". */
  label: string;
}
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { value, max = 100, label, className, ...props }, ref,
) {
  const percent = progressPercent(value, max);
  const indeterminate = percent === null;
  return (
    <div
      {...props}
      ref={ref}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : Math.min(max, Math.max(0, value as number))}
      aria-valuetext={indeterminate ? undefined : `${Math.round(percent)}%`}
      className={[progressClassName(className), indeterminate ? "sb-progress--indeterminate" : undefined].filter(Boolean).join(" ")}
    >
      <span className="sb-progress__bar" style={indeterminate ? undefined : { transform: `scaleX(${percent / 100})` }} />
    </div>
  );
});
