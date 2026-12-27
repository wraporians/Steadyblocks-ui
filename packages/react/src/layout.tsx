import { Fragment, createElement, forwardRef } from "react";
import type { AnchorHTMLAttributes, HTMLAttributes, LiHTMLAttributes, ReactNode } from "react";
import {
  aspectRatioClassName, aspectRatioStyleValue, breadcrumbClassName, breadcrumbEllipsisClassName,
  breadcrumbItemClassName, breadcrumbLinkClassName, breadcrumbListClassName, breadcrumbPageClassName,
  breadcrumbSeparatorClassName, buttonGroupClassName, buttonGroupSeparatorClassName,
  collapseBreadcrumbItems, isBreadcrumbEllipsis, kbdClassName, kbdGroupClassName,
  safeHref, safeTargetRel,
  typographyClassName, typographyElement,
} from "@wrapcraft/core";
import type {
  BreadcrumbItemLike, ButtonGroupOrientation, KbdSize, TypographyElement, TypographyVariant,
} from "@wrapcraft/core";

/* ------------------------------- AspectRatio ------------------------------ */

export interface AspectRatioProps extends HTMLAttributes<HTMLDivElement> {
  /** Width / height, e.g. 16 / 9 (default), 4 / 3, 1. Invalid values fall back to 16/9. */
  ratio?: number;
  children?: ReactNode;
}
/** Reserves the box before media loads; the child fills it (object-fit: cover). */
export const AspectRatio = /*#__PURE__*/ forwardRef<HTMLDivElement, AspectRatioProps>(function AspectRatio(
  { ratio, className, style, children, ...props }, ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      className={aspectRatioClassName(className)}
      style={{ aspectRatio: aspectRatioStyleValue(ratio), ...style }}
      data-ratio={ratio}
    >
      {children}
    </div>
  );
});

/* ------------------------------- Breadcrumb ------------------------------- */

export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Landmark label. Default "Breadcrumb". */
  label?: string;
  /** Convenience trail; the last item (or current: true) renders as the current page. */
  items?: BreadcrumbItemLike[];
  /** Collapse long trails to this many entries (first, ellipsis, tail). Parts mode ignores it. */
  maxItems?: number;
  /** Separator between items in items mode. Default "/". */
  separator?: ReactNode;
  children?: ReactNode;
}
/** nav landmark + ordered list; current page is text with aria-current="page". */
export const Breadcrumb = /*#__PURE__*/ forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { label = "Breadcrumb", items, maxItems, separator = "/", className, children, ...props }, ref,
) {
  const entries = items ? collapseBreadcrumbItems(items, maxItems) : null;
  return (
    <nav {...props} ref={ref} aria-label={label} className={breadcrumbClassName(className)}>
      {entries ? (
        <BreadcrumbList>
          {entries.map((entry, index) => {
            const last = index === entries.length - 1;
            if (isBreadcrumbEllipsis(entry)) {
              return (
                <Fragment key={`ellipsis-${index}`}>
                  <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
                  <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>
                </Fragment>
              );
            }
            const current = entry.current || last;
            return (
              <Fragment key={`${entry.label}-${index}`}>
                <BreadcrumbItem>
                  {current || !entry.href ? (
                    <BreadcrumbPage>{entry.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink href={entry.href}>{entry.label}</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {last ? null : <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>}
              </Fragment>
            );
          })}
        </BreadcrumbList>
      ) : (
        children
      )}
    </nav>
  );
});

export interface BreadcrumbListProps extends HTMLAttributes<HTMLOListElement> { children?: ReactNode }
export const BreadcrumbList = /*#__PURE__*/ forwardRef<HTMLOListElement, BreadcrumbListProps>(function BreadcrumbList(
  { className, ...props }, ref,
) {
  return <ol {...props} ref={ref} className={breadcrumbListClassName(className)} />;
});

export interface BreadcrumbItemProps extends LiHTMLAttributes<HTMLLIElement> { children?: ReactNode }
export const BreadcrumbItem = /*#__PURE__*/ forwardRef<HTMLLIElement, BreadcrumbItemProps>(function BreadcrumbItem(
  { className, ...props }, ref,
) {
  return <li {...props} ref={ref} className={breadcrumbItemClassName(className)} />;
});

export interface BreadcrumbLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> { children?: ReactNode }
export const BreadcrumbLink = /*#__PURE__*/ forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(function BreadcrumbLink(
  { className, href, target, rel, ...props }, ref,
) {
  return (
    <a {...props} ref={ref} href={safeHref(href)} target={target}
      rel={safeTargetRel(target, rel)} className={breadcrumbLinkClassName(className)} />
  );
});

export interface BreadcrumbPageProps extends HTMLAttributes<HTMLSpanElement> { children?: ReactNode }
/** Current page: plain text, aria-current="page", never a link to itself. */
export const BreadcrumbPage = /*#__PURE__*/ forwardRef<HTMLSpanElement, BreadcrumbPageProps>(function BreadcrumbPage(
  { className, ...props }, ref,
) {
  return <span {...props} ref={ref} aria-current="page" className={breadcrumbPageClassName(className)} />;
});

export interface BreadcrumbSeparatorProps extends LiHTMLAttributes<HTMLLIElement> { children?: ReactNode }
/** Decorative separator between items; hidden from assistive tech. */
export const BreadcrumbSeparator = /*#__PURE__*/ forwardRef<HTMLLIElement, BreadcrumbSeparatorProps>(function BreadcrumbSeparator(
  { className, children = "/", ...props }, ref,
) {
  return (
    <li {...props} ref={ref} role="presentation" aria-hidden="true" className={breadcrumbSeparatorClassName(className)}>
      {children}
    </li>
  );
});

export interface BreadcrumbEllipsisProps extends HTMLAttributes<HTMLSpanElement> { children?: ReactNode }
/** Collapsed middle of a long trail; glyph hidden, "More pages" for screen readers. */
export const BreadcrumbEllipsis = /*#__PURE__*/ forwardRef<HTMLSpanElement, BreadcrumbEllipsisProps>(function BreadcrumbEllipsis(
  { className, children = "…", ...props }, ref,
) {
  return (
    <span {...props} ref={ref} className={breadcrumbEllipsisClassName(className)}>
      <span aria-hidden="true">{children}</span>
      <span className="wc-sr-only">More pages</span>
    </span>
  );
});

/* ------------------------------- ButtonGroup ------------------------------ */

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: ButtonGroupOrientation;
  /** Accessible name for the group, e.g. "Text alignment". */
  label?: string;
  children?: ReactNode;
}
/** Attached buttons with shared borders/radius; role=group, natural Tab order. */
export const ButtonGroup = /*#__PURE__*/ forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { orientation = "horizontal", label, className, children, ...props }, ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      role="group"
      aria-label={label ?? props["aria-label"]}
      className={buttonGroupClassName(orientation, className)}
      data-orientation={orientation}
    >
      {children}
    </div>
  );
});

export type ButtonGroupSeparatorProps = HTMLAttributes<HTMLDivElement>;
/** Decorative divider between attached buttons; hidden from assistive tech. */
export const ButtonGroupSeparator = /*#__PURE__*/ forwardRef<HTMLDivElement, ButtonGroupSeparatorProps>(function ButtonGroupSeparator(
  { className, ...props }, ref,
) {
  return <div {...props} ref={ref} aria-hidden="true" className={buttonGroupSeparatorClassName(className)} />;
});

/* ----------------------------------- Kbd ---------------------------------- */

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  size?: KbdSize;
  children?: ReactNode;
}
/** Semantic <kbd> for a keyboard key. Plain text — never interactive. */
export const Kbd = /*#__PURE__*/ forwardRef<HTMLElement, KbdProps>(function Kbd(
  { size = "md", className, children, ...props }, ref,
) {
  return (
    <kbd {...props} ref={ref as never} className={kbdClassName(size, className)} data-size={size}>
      {children}
    </kbd>
  );
});

export interface KbdGroupProps extends HTMLAttributes<HTMLSpanElement> { children?: ReactNode }
/** Joins keys of one shortcut; put Kbd children inside, "+" separators are added by CSS gap only. */
export const KbdGroup = /*#__PURE__*/ forwardRef<HTMLSpanElement, KbdGroupProps>(function KbdGroup(
  { className, children, ...props }, ref,
) {
  return (
    <span {...props} ref={ref} className={kbdGroupClassName(className)}>
      {children}
    </span>
  );
});

/* ------------------------------- Typography ------------------------------- */

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  /** Override the semantic element without changing the visual variant (outline level). */
  as?: TypographyElement;
  children?: ReactNode;
}
/** Variant picks element + scale; as decouples heading level from visual size. */
export const Typography = /*#__PURE__*/ forwardRef<HTMLElement, TypographyProps>(function Typography(
  { variant = "body", as, className, children, ...props }, ref,
) {
  return createElement(
    typographyElement(variant, as),
    { ...props, ref, className: typographyClassName(variant, className), "data-variant": variant },
    children,
  );
});
