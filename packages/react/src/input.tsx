import { forwardRef, useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { describedByIds, inputClassName } from "@wrapcraft/core";
import type { InputSize } from "@wrapcraft/core";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Visible label. Required for accessibility unless aria-label is passed instead. */
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  size?: InputSize;
}

export const Input = /*#__PURE__*/ forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, description, error, size = "md", id, className, required, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...props },
  ref,
) {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const inputId = id ?? `wc-input-${generatedId}`;
  const descriptionId = description ? `${inputId}-description` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const invalid = ariaInvalid ?? (error ? true : undefined);
  return (
    <div className="wc-field">
      {label ? (
        <label className="wc-field__label" htmlFor={inputId}>
          {label}
          {required ? (
            <span className="wc-field__required" aria-hidden="true">
              {" *"}
            </span>
          ) : null}
        </label>
      ) : null}
      {description ? (
        <p className="wc-field__description" id={descriptionId}>
          {description}
        </p>
      ) : null}
      <input
        {...props}
        ref={ref}
        id={inputId}
        required={required}
        className={inputClassName(size, className)}
        data-size={size}
        aria-invalid={invalid}
        aria-describedby={describedByIds(ariaDescribedBy, descriptionId, errorId)}
      />
      {error ? (
        <p className="wc-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
});
