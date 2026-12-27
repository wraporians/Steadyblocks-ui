import { Children, cloneElement, forwardRef, isValidElement, useId, useState } from "react";
import type {
  ChangeEvent, ClipboardEvent, CSSProperties, HTMLAttributes, InputHTMLAttributes,
  ReactElement, ReactNode, SelectHTMLAttributes,
} from "react";
import {
  clampSliderValue, describedByIds, fieldClassName, fieldIds, inputGroupAddonClassName,
  inputGroupClassName, inputOTPActiveIndex, inputOTPClassName, inputOTPComplete,
  inputOTPLength, inputOTPSegmentClassName, inputOTPSegments, nativeSelectClassName,
  nativeSelectPlaceholderOption, sanitiseInputOTP, sliderClassName, sliderPercent,
  sliderRange, sliderValueText,
} from "@wrapcraft/core";
import type {
  FieldOrientation, InputGroupAddonPosition, InputGroupSize, NativeSelectOption,
  NativeSelectSize, SliderSize,
} from "@wrapcraft/core";

function generated(base: string): string {
  return base.replace(/[^a-zA-Z0-9_-]/g, "");
}

interface FieldChrome {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
}

function chrome(
  controlId: string,
  { label, description, error, required }: FieldChrome,
  control: ReactNode,
) {
  const ids = fieldIds(controlId, { description: Boolean(description), error: Boolean(error) });
  return (
    <>
      {label ? (
        <label className="wc-field__label" id={ids.labelId} htmlFor={controlId}>
          {label}
          {required ? (
            <span className="wc-field__required" aria-hidden="true">{" *"}</span>
          ) : null}
        </label>
      ) : null}
      {description ? (
        <p className="wc-field__description" id={ids.descriptionId}>{description}</p>
      ) : null}
      {control}
      {error ? (
        <p className="wc-field__error" id={ids.errorId} role="alert">{error}</p>
      ) : null}
    </>
  );
}

export interface FieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  required?: boolean;
  disabled?: boolean;
}

export interface FieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children">, FieldChrome {
  orientation?: FieldOrientation;
  /** Id of the control inside; defaults to the child's id or a generated id. */
  htmlFor?: string;
  /**
   * Exactly one control. Field clones it with id, aria-describedby,
   * aria-invalid, required and disabled wired from the chrome props —
   * or pass a render function receiving those props to spread yourself.
   */
  children?: ReactNode | ((controlProps: FieldControlProps) => ReactNode);
}

/** Label + description + error chrome around one control, wired for assistive tech. */
export function Field({
  label, description, error, required, disabled, orientation = "vertical",
  htmlFor, className, children, ...props
}: FieldProps) {
  const gen = generated(useId());
  const single = typeof children !== "function" && Children.count(children) === 1
    ? Children.only(children)
    : null;
  const childId = isValidElement(single)
    ? (single.props as { id?: string }).id
    : undefined;
  const controlId = htmlFor ?? childId ?? `wc-field-${gen}`;
  const ids = fieldIds(controlId, {
    description: Boolean(description),
    error: Boolean(error),
    describedBy: isValidElement(single)
      ? (single.props as { "aria-describedby"?: string })["aria-describedby"]
      : undefined,
  });
  const controlProps: FieldControlProps = {
    id: controlId,
    "aria-describedby": ids.describedBy,
    "aria-invalid": error ? true : undefined,
    required: required || undefined,
    disabled: disabled || undefined,
  };
  let control: ReactNode;
  if (typeof children === "function") {
    control = children(controlProps);
  } else if (isValidElement(single)) {
    const childProps = single.props as Record<string, unknown>;
    control = cloneElement(single as ReactElement<Record<string, unknown>>, {
      id: controlId,
      "aria-describedby": ids.describedBy,
      "aria-invalid": childProps["aria-invalid"] ?? controlProps["aria-invalid"],
      required: childProps.required ?? controlProps.required,
      disabled: childProps.disabled ?? controlProps.disabled,
    });
  } else {
    control = children;
  }
  const body = chrome(controlId, { label, description, error, required }, control);
  return (
    <div
      {...props}
      className={fieldClassName(orientation, className)}
      data-orientation={orientation}
      data-disabled={disabled || undefined}
      data-invalid={error ? true : undefined}
    >
      {orientation === "horizontal" && label ? (
        <>
          <label className="wc-field__label" id={ids.labelId} htmlFor={controlId}>
            {label}
            {required ? <span className="wc-field__required" aria-hidden="true">{" *"}</span> : null}
          </label>
          <div className="wc-field__control">
            {description ? <p className="wc-field__description" id={ids.descriptionId}>{description}</p> : null}
            {control}
            {error ? <p className="wc-field__error" id={ids.errorId} role="alert">{error}</p> : null}
          </div>
        </>
      ) : body}
    </div>
  );
}

export interface InputGroupProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix">, FieldChrome {
  size?: InputGroupSize;
  /** Decorative start addon (aria-hidden unless prefixLabel is passed). */
  prefix?: ReactNode;
  /** Decorative end addon (aria-hidden unless suffixLabel is passed). */
  suffix?: ReactNode;
  /** Meaning of the prefix addon, wired via aria-describedby (e.g. "US dollars"). */
  prefixLabel?: string;
  suffixLabel?: string;
  /** Group name when there is no visible label text to point at. */
  groupLabel?: string;
  /** Custom input element instead of the built-in native input. */
  children?: ReactNode;
}

/** Input with start/end addons as one labelled group; the input keeps its name. */
export const InputGroup = /*#__PURE__*/ forwardRef<HTMLInputElement, InputGroupProps>(function InputGroup(
  {
    label, description, error, required, disabled, size = "md", prefix, suffix,
    prefixLabel, suffixLabel, groupLabel, id, className, children,
    "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...props
  },
  ref,
) {
  const gen = generated(useId());
  const single = Children.count(children) === 1 ? Children.only(children) : null;
  const childId = isValidElement(single) ? (single.props as { id?: string }).id : undefined;
  const inputId = id ?? childId ?? `wc-input-group-${gen}`;
  const prefixLabelId = prefix && prefixLabel ? `${inputId}-prefix` : undefined;
  const suffixLabelId = suffix && suffixLabel ? `${inputId}-suffix` : undefined;
  const ids = fieldIds(inputId, { description: Boolean(description), error: Boolean(error) });
  const describedBy = describedByIds(ariaDescribedBy, ids.descriptionId, ids.errorId, prefixLabelId, suffixLabelId);

  const addon = (content: ReactNode, position: InputGroupAddonPosition, addonLabel?: string, addonId?: string) =>
    content ? (
      <span
        className={inputGroupAddonClassName(position)}
        aria-hidden={addonLabel ? undefined : true}
        onMouseDown={(event) => {
          // Clicking a decorative addon focuses the input, like clicking the label.
          const input = (event.currentTarget.parentElement?.querySelector("input")) as HTMLInputElement | null;
          if (input && document.activeElement !== input) { event.preventDefault(); input.focus(); }
        }}
      >
        <span aria-hidden={addonLabel ? true : undefined}>{content}</span>
        {addonLabel ? <span className="wc-sr-only" id={addonId}>{addonLabel}</span> : null}
      </span>
    ) : null;

  let control: ReactNode;
  if (isValidElement(single)) {
    const childProps = single.props as Record<string, unknown>;
    control = cloneElement(single as ReactElement<Record<string, unknown>>, {
      id: inputId,
      className: ["wc-input-group__input", childProps.className as string | undefined].filter(Boolean).join(" "),
      "aria-describedby": describedByIds(childProps["aria-describedby"] as string | undefined, describedBy),
      "aria-invalid": childProps["aria-invalid"] ?? ariaInvalid ?? (error ? true : undefined),
      required: childProps.required ?? (required || undefined),
      disabled: childProps.disabled ?? (disabled || undefined),
    });
  } else if (children) {
    control = children;
  } else {
    control = (
      <input
        {...props}
        ref={ref}
        id={inputId}
        required={required}
        disabled={disabled}
        className="wc-input-group__input"
        aria-invalid={ariaInvalid ?? (error ? true : undefined)}
        aria-describedby={describedBy}
      />
    );
  }

  return (
    <div className="wc-field">
      {chrome(inputId, { label, description, error, required }, (
        <div
          className={inputGroupClassName(size, className)}
          role="group"
          aria-labelledby={label ? ids.labelId : undefined}
          aria-label={!label ? groupLabel : undefined}
          data-size={size}
          data-disabled={disabled || undefined}
          data-invalid={error ? true : undefined}
        >
          {addon(prefix, "start", prefixLabel, prefixLabelId)}
          {control}
          {addon(suffix, "end", suffixLabel, suffixLabelId)}
        </div>
      ))}
    </div>
  );
});

export interface InputOTPProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "value" | "defaultValue" | "onChange" | "type" | "maxLength">,
    FieldChrome {
  /** Code length, clamped 4-10. Default 6. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Fires when the code first reaches full length. */
  onComplete?: (value: string) => void;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

/**
 * One-time code as ONE native input (autocomplete=one-time-code, numeric
 * keyboard, paste fills all) over aria-hidden segment boxes. Never traps.
 */
export const InputOTP = /*#__PURE__*/ forwardRef<HTMLInputElement, InputOTPProps>(function InputOTP(
  {
    label, description, error, required, disabled, length: lengthProp = 6,
    value, defaultValue, onValueChange, onComplete, onChange, onPaste, onFocus, onBlur,
    id, className, name, autoComplete = "one-time-code", inputMode = "numeric",
    "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid,
    "aria-label": ariaLabel, ...props
  },
  ref,
) {
  const gen = generated(useId());
  const inputId = id ?? `wc-input-otp-${gen}`;
  const length = inputOTPLength(lengthProp);
  const [internal, setInternal] = useState(() => sanitiseInputOTP(defaultValue ?? "", length));
  const [focused, setFocused] = useState(false);
  const current = sanitiseInputOTP(value ?? internal, length);
  const ids = fieldIds(inputId, { description: Boolean(description), error: Boolean(error) });

  const commit = (raw: string) => {
    const next = sanitiseInputOTP(raw, length);
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    if (inputOTPComplete(next, length) && !inputOTPComplete(current, length)) onComplete?.(next);
    return next;
  };

  return (
    <div className="wc-field">
      {chrome(inputId, { label, description, error, required }, (
        <div
          className={inputOTPClassName(className)}
          data-length={length}
          data-disabled={disabled || undefined}
          data-invalid={error ? true : undefined}
          data-complete={inputOTPComplete(current, length) || undefined}
        >
          <div className="wc-input-otp__segments" aria-hidden="true">
            {inputOTPSegments(current, length).map((segment, index) => (
              <span
                key={index}
                className={inputOTPSegmentClassName({
                  filled: Boolean(segment),
                  active: focused && index === inputOTPActiveIndex(current, length),
                })}
              >
                {segment}
              </span>
            ))}
          </div>
          <input
            {...props}
            ref={ref}
            id={inputId}
            name={name}
            type="text"
            className="wc-input-otp__input"
            value={current}
            maxLength={length}
            required={required}
            disabled={disabled}
            autoComplete={autoComplete}
            inputMode={inputMode}
            pattern="[0-9]*"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label={ariaLabel ?? (label ? undefined : "Verification code")}
            aria-invalid={ariaInvalid ?? (error ? true : undefined)}
            aria-describedby={describedByIds(ariaDescribedBy, ids.descriptionId, ids.errorId)}
            onChange={(event) => { commit(event.target.value); onChange?.(event); }}
            onPaste={(event: ClipboardEvent<HTMLInputElement>) => {
              const text = event.clipboardData?.getData("text");
              if (text) { event.preventDefault(); commit(text); }
              onPaste?.(event);
            }}
            onFocus={(event) => { setFocused(true); onFocus?.(event); }}
            onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          />
        </div>
      ))}
    </div>
  );
});

export interface NativeSelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size" | "value" | "defaultValue" | "onChange">,
    FieldChrome {
  size?: NativeSelectSize;
  options?: NativeSelectOption[];
  /** Empty first option text (e.g. "Choose a country"); never the label. */
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  children?: ReactNode;
}

/** Real native <select>: platform picker, type-ahead and keyboard behaviour. */
export const NativeSelect = /*#__PURE__*/ forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect(
  {
    label, description, error, required, disabled, size = "md", options, placeholder,
    value, defaultValue, onValueChange, onChange, id, className, children,
    "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...props
  },
  ref,
) {
  const gen = generated(useId());
  const selectId = id ?? `wc-native-select-${gen}`;
  const [internal, setInternal] = useState(defaultValue ?? (placeholder !== undefined ? "" : undefined));
  const current = value ?? internal;
  const ids = fieldIds(selectId, { description: Boolean(description), error: Boolean(error) });
  return (
    <div className="wc-field">
      {chrome(selectId, { label, description, error, required }, (
        <span className="wc-native-select-wrap">
          <select
            {...props}
            ref={ref}
            id={selectId}
            value={current}
            required={required}
            disabled={disabled}
            className={nativeSelectClassName(size, className)}
            data-size={size}
            aria-invalid={ariaInvalid ?? (error ? true : undefined)}
            aria-describedby={describedByIds(ariaDescribedBy, ids.descriptionId, ids.errorId)}
            onChange={(event) => {
              if (value === undefined) setInternal(event.target.value);
              onValueChange?.(event.target.value);
              onChange?.(event);
            }}
          >
            {placeholder !== undefined ? (
              <option
                value=""
                disabled={nativeSelectPlaceholderOption(placeholder, required).disabled}
              >
                {placeholder}
              </option>
            ) : null}
            {options?.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
            {children}
          </select>
        </span>
      ))}
    </div>
  );
});

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step"> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  size?: SliderSize;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Unit appended to the shown/announced value, e.g. "%". */
  unit?: string;
  /** Formatted value text for aria-valuetext and the visible readout. */
  valueText?: string | ((value: number) => string);
  showValue?: boolean;
  disabled?: boolean;
}

/** Native input[type=range]: arrows/Home/End/PageUp/PageDown come from the platform. */
export const Slider = /*#__PURE__*/ forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    label, description, error, size = "md", min, max, step, value, defaultValue,
    onValueChange, onChange, unit, valueText, showValue = true, disabled,
    id, className, style, "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid, "aria-valuetext": ariaValueText, ...props
  },
  ref,
) {
  const gen = generated(useId());
  const sliderId = id ?? `wc-slider-${gen}`;
  const range = sliderRange(min, max, step);
  const [internal, setInternal] = useState(() =>
    clampSliderValue(defaultValue ?? range.min, range.min, range.max, range.step));
  const current = clampSliderValue(value ?? internal, range.min, range.max, range.step);
  const ids = fieldIds(sliderId, { description: Boolean(description), error: Boolean(error) });
  const formatted = typeof valueText === "function"
    ? valueText(current)
    : valueText ?? sliderValueText(current, unit, range.min, range.max, range.step);
  const fillStyle = {
    ...style,
    "--wc-slider-fill": `${sliderPercent(current, range.min, range.max, range.step)}%`,
  } as CSSProperties;
  return (
    <div className={sliderClassName(size, className)} data-size={size} data-disabled={disabled || undefined}>
      {label || showValue ? (
        <div className="wc-slider__header">
          {label ? (
            <label className="wc-field__label" id={ids.labelId} htmlFor={sliderId}>{label}</label>
          ) : <span />}
          {showValue ? (
            <output className="wc-slider__value" htmlFor={sliderId} aria-hidden="true">{formatted}</output>
          ) : null}
        </div>
      ) : null}
      {description ? <p className="wc-field__description" id={ids.descriptionId}>{description}</p> : null}
      <input
        {...props}
        ref={ref}
        id={sliderId}
        type="range"
        className="wc-slider__input"
        style={fillStyle}
        min={range.min}
        max={range.max}
        step={range.step}
        value={current}
        disabled={disabled}
        aria-valuetext={ariaValueText ?? (unit || valueText ? formatted : undefined)}
        aria-invalid={ariaInvalid ?? (error ? true : undefined)}
        aria-describedby={describedByIds(ariaDescribedBy, ids.descriptionId, ids.errorId)}
        onChange={(event) => {
          const next = clampSliderValue(Number(event.target.value), range.min, range.max, range.step);
          if (value === undefined) setInternal(next);
          onValueChange?.(next);
          onChange?.(event);
        }}
      />
      {error ? <p className="wc-field__error" id={ids.errorId} role="alert">{error}</p> : null}
    </div>
  );
});
