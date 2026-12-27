import { createContext, forwardRef, useContext, useEffect, useId, useRef, useState } from "react";
import type { InputHTMLAttributes, LabelHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import {
  checkboxClassName, describedByIds, labelClassName, radioClassName, radioGroupClassName,
  switchClassName, textareaClassName,
} from "@steadyblocks/core";
import type { CheckboxSize, RadioGroupOrientation, SwitchSize, TextareaSize } from "@steadyblocks/core";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Shows a visual * (aria-hidden); set required on the control itself too. */
  required?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}
/** Visible label for a form control. Associate with htmlFor or by wrapping. */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { required, disabled, className, children, ...props }, ref,
) {
  return (
    <label {...props} ref={ref} className={labelClassName(className)} data-disabled={disabled || undefined}>
      {children}
      {required ? (
        <span className="sb-label__required" aria-hidden="true">
          {" *"}
        </span>
      ) : null}
    </label>
  );
});

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  /** Visible label. Required for accessibility unless aria-label is passed instead. */
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  size?: TextareaSize;
}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, description, error, size = "md", rows = 4, id, className, required, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...props },
  ref,
) {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const textareaId = id ?? `sb-textarea-${generatedId}`;
  const descriptionId = description ? `${textareaId}-description` : undefined;
  const errorId = error ? `${textareaId}-error` : undefined;
  const invalid = ariaInvalid ?? (error ? true : undefined);
  return (
    <div className="sb-field">
      {label ? (
        <label className="sb-field__label" htmlFor={textareaId}>
          {label}
          {required ? (
            <span className="sb-field__required" aria-hidden="true">
              {" *"}
            </span>
          ) : null}
        </label>
      ) : null}
      {description ? (
        <p className="sb-field__description" id={descriptionId}>
          {description}
        </p>
      ) : null}
      <textarea
        {...props}
        ref={ref}
        id={textareaId}
        rows={rows}
        required={required}
        className={textareaClassName(size, className)}
        data-size={size}
        aria-invalid={invalid}
        aria-describedby={describedByIds(ariaDescribedBy, descriptionId, errorId)}
      />
      {error ? (
        <p className="sb-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
});

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Visible label naming what is selected. Required unless aria-label is passed. */
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  size?: CheckboxSize;
  /** Mixed state for a parent checkbox with some children checked (aria-checked="mixed"). */
  indeterminate?: boolean;
}
/** Native checkbox: Space toggles, checked state is implicit, label row is the target. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, error, size = "md", indeterminate, id, className, disabled, required, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...props },
  ref,
) {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const checkboxId = id ?? `sb-checkbox-${generatedId}`;
  const descriptionId = description ? `${checkboxId}-description` : undefined;
  const errorId = error ? `${checkboxId}-error` : undefined;
  const innerRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);
  const setRef = (node: HTMLInputElement | null) => {
    innerRef.current = node;
    if (node) node.indeterminate = Boolean(indeterminate);
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as { current: HTMLInputElement | null }).current = node;
  };
  return (
    <div className="sb-field">
      <label className="sb-check" htmlFor={checkboxId} data-disabled={disabled || undefined}>
        <input
          {...props}
          ref={setRef}
          type="checkbox"
          id={checkboxId}
          disabled={disabled}
          required={required}
          className={checkboxClassName(size, className)}
          data-size={size}
          aria-checked={indeterminate ? "mixed" : undefined}
          aria-invalid={ariaInvalid ?? (error ? true : undefined)}
          aria-describedby={describedByIds(ariaDescribedBy, descriptionId, errorId)}
        />
        {label || description ? (
          <span className="sb-check__text">
            {label ? (
              <span className="sb-check__label">
                {label}
                {required ? (
                  <span className="sb-field__required" aria-hidden="true">
                    {" *"}
                  </span>
                ) : null}
              </span>
            ) : null}
            {description ? (
              <span className="sb-check__description" id={descriptionId} aria-hidden="true">
                {description}
              </span>
            ) : null}
          </span>
        ) : null}
      </label>
      {error ? (
        <p className="sb-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
});

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "role"> {
  /** Visible label naming the setting. Required unless aria-label is passed. */
  label?: ReactNode;
  description?: ReactNode;
  size?: SwitchSize;
}
/** Native checkbox with role="switch": Space toggles, announced as on/off, applies immediately. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, description, size = "md", id, className, disabled, checked, "aria-describedby": ariaDescribedBy, ...props },
  ref,
) {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const switchId = id ?? `sb-switch-${generatedId}`;
  const descriptionId = description ? `${switchId}-description` : undefined;
  return (
    <label className="sb-check" htmlFor={switchId} data-disabled={disabled || undefined}>
      <input
        {...props}
        ref={ref}
        type="checkbox"
        role="switch"
        id={switchId}
        disabled={disabled}
        checked={checked}
        className={switchClassName(size, className)}
        data-size={size}
        aria-checked={checked === undefined ? undefined : checked}
        aria-describedby={describedByIds(ariaDescribedBy, descriptionId)}
      />
      {label || description ? (
        <span className="sb-check__text">
          {label ? <span className="sb-check__label">{label}</span> : null}
          {description ? (
            <span className="sb-check__description" id={descriptionId} aria-hidden="true">
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </label>
  );
});

interface RadioGroupContextValue {
  name: string;
  value?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  errorId?: string;
  onSelect: (value: string) => void;
}
const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps {
  /** Group label, rendered as the fieldset legend. Required for accessibility. */
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: RadioGroupOrientation;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  children?: ReactNode;
}
/** Native fieldset/legend + radios sharing one name: arrows move and select. */
export function RadioGroup({
  label, description, error, name, value, defaultValue, onValueChange,
  orientation = "vertical", disabled, required, className, children,
}: RadioGroupProps) {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const groupName = name ?? `sb-radio-${generatedId}`;
  const descriptionId = description ? `${groupName}-description` : undefined;
  const errorId = error ? `${groupName}-error` : undefined;
  const [internal, setInternal] = useState(defaultValue);
  const selected = value ?? internal;
  const onSelect = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  return (
    <RadioGroupContext.Provider value={{ name: groupName, value: selected, disabled, required, invalid: Boolean(error), errorId, onSelect }}>
      <fieldset
        className={radioGroupClassName(orientation, className)}
        data-orientation={orientation}
        disabled={disabled}
        aria-describedby={describedByIds(descriptionId, errorId)}
      >
        <legend className="sb-radio-group__legend">
          {label}
          {required ? (
            <span className="sb-field__required" aria-hidden="true">
              {" *"}
            </span>
          ) : null}
        </legend>
        {description ? (
          <p className="sb-field__description" id={descriptionId}>
            {description}
          </p>
        ) : null}
        <div className="sb-radio-group__options">{children}</div>
        {error ? (
          <p className="sb-field__error" id={errorId} role="alert">
            {error}
          </p>
        ) : null}
      </fieldset>
    </RadioGroupContext.Provider>
  );
}

export interface RadioGroupItemProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "name" | "checked"> {
  value: string;
  /** Visible option label. Required unless aria-label is passed. */
  label?: ReactNode;
  description?: ReactNode;
}
export const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(function RadioGroupItem(
  { value, label, description, id, className, disabled, onChange, children, ...props }, ref,
) {
  const group = useContext(RadioGroupContext);
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const itemId = id ?? `sb-radio-item-${generatedId}`;
  const descriptionId = description ? `${itemId}-description` : undefined;
  const itemDisabled = disabled ?? group?.disabled;
  const optionLabel = label ?? children;
  return (
    <label className="sb-radio-option" htmlFor={itemId} data-disabled={itemDisabled || undefined}>
      <input
        {...props}
        ref={ref}
        type="radio"
        id={itemId}
        name={group?.name}
        value={value}
        checked={group ? group.value === value : undefined}
        disabled={itemDisabled}
        required={group?.required || undefined}
        aria-invalid={group?.invalid || undefined}
        className={radioClassName(className)}
        aria-describedby={describedByIds(descriptionId, group?.errorId)}
        onChange={(event) => {
          group?.onSelect(value);
          onChange?.(event);
        }}
      />
      {optionLabel || description ? (
        <span className="sb-check__text">
          {optionLabel ? <span className="sb-check__label">{optionLabel}</span> : null}
          {description ? (
            <span className="sb-check__description" id={descriptionId} aria-hidden="true">
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </label>
  );
});
