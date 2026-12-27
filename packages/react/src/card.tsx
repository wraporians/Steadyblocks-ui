import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cardClassName, cardPartClassNames } from "@wrapcraft/core";
import type { CardVariant } from "@wrapcraft/core";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant;
  as?: "div" | "article" | "section";
  children?: ReactNode;
}

export const Card = /*#__PURE__*/ forwardRef<HTMLElement, CardProps>(function Card(
  { variant = "elevated", as: Tag = "div", className, children, ...props },
  ref,
) {
  return (
    <Tag {...props} ref={ref as never} className={cardClassName(variant, className)} data-variant={variant}>
      {children}
    </Tag>
  );
});

function part(name: keyof typeof cardPartClassNames) {
  return forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardPart({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={[cardPartClassNames[name], className].filter(Boolean).join(" ")} />;
  });
}

export const CardHeader = part("header");
export const CardContent = part("content");
export const CardFooter = part("footer");

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: "h2" | "h3" | "h4" | "h5" | "h6";
  children?: ReactNode;
}

export const CardTitle = /*#__PURE__*/ forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { as: Tag = "h3", className, children, ...props },
  ref,
) {
  return (
    <Tag {...props} ref={ref} className={[cardPartClassNames.title, className].filter(Boolean).join(" ")}>
      {children}
    </Tag>
  );
});

export const CardDescription = /*#__PURE__*/ forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  function CardDescription({ className, ...props }, ref) {
    return <p {...props} ref={ref} className={[cardPartClassNames.description, className].filter(Boolean).join(" ")} />;
  },
);
