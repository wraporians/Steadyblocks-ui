import { forwardRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import {
  avatarClassName, avatarInitials, badgeClassName, progressClassName, progressPercent,
  separatorClassName, skeletonClassName, spinnerClassName,
} from "@wrapcraft/core";
import type {
  AvatarSize, BadgeVariant, SeparatorOrientation, SkeletonVariant, SpinnerSize,
} from "@wrapcraft/core";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children?: ReactNode;
}
/** Plain text status label — never clickable; meaning must be in the text. */
export const Badge = /*#__PURE__*/ forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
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
export const Avatar = /*#__PURE__*/ forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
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
        <img className="wc-avatar__img" src={src} alt={alt ?? name ?? ""}
          referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : null}
    </span>
  );
});

export interface SeparatorProps extends HTMLAttributes<HTMLElement> {
  orientation?: SeparatorOrientation;
  /** Default true: hidden from assistive tech. Set false for a semantic divider. */
  decorative?: boolean;
}
export const Separator = /*#__PURE__*/ forwardRef<HTMLElement, SeparatorProps>(function Separator(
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
export const Skeleton = /*#__PURE__*/ forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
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

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  /** Accessible status label; name the actual task. */
  label?: string;
}
export const Spinner = /*#__PURE__*/ forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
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
export const Progress = /*#__PURE__*/ forwardRef<HTMLDivElement, ProgressProps>(function Progress(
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
      className={[progressClassName(className), indeterminate ? "wc-progress--indeterminate" : undefined].filter(Boolean).join(" ")}
    >
      <span className="wc-progress__bar" style={indeterminate ? undefined : { width: `${percent}%` }} />
    </div>
  );
});
