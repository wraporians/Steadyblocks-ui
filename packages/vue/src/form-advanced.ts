import { cloneVNode, computed, defineComponent, h, ref, useId } from "vue";
import type { PropType, VNode, VNodeChild } from "vue";
import {
  clampSliderValue, describedByIds, fieldClassName, fieldIds, fieldOrientations,
  inputGroupAddonClassName, inputGroupClassName, inputGroupSizes, inputOTPActiveIndex,
  inputOTPClassName, inputOTPComplete, inputOTPLength, inputOTPSegmentClassName,
  inputOTPSegments, nativeSelectClassName, nativeSelectPlaceholderOption, nativeSelectSizes,
  sanitiseInputOTP, sliderClassName, sliderPercent, sliderRange, sliderSizes, sliderValueText,
} from "@wrapcraft/core";
import type {
  FieldOrientation, InputGroupAddonPosition, InputGroupSize, NativeSelectOption,
  NativeSelectSize, SliderSize,
} from "@wrapcraft/core";

type Slots = Record<string, ((props?: Record<string, unknown>) => VNodeChild[]) | undefined>;

function chrome(
  controlId: string,
  label: string | undefined,
  description: string | undefined,
  error: string | undefined,
  required: boolean,
  slots: Slots,
  control: VNodeChild,
): VNodeChild[] {
  const ids = fieldIds(controlId, {
    description: Boolean(description || slots.description),
    error: Boolean(error || slots.error),
  });
  return [
    label || slots.label
      ? h("label", { class: "wc-field__label", id: ids.labelId, for: controlId }, [
          ...(slots.label?.() ?? [label]),
          required ? h("span", { class: "wc-field__required", "aria-hidden": "true" }, " *") : null,
        ])
      : null,
    description || slots.description
      ? h("p", { class: "wc-field__description", id: ids.descriptionId }, slots.description?.() ?? description)
      : null,
    control,
    error || slots.error
      ? h("p", { class: "wc-field__error", id: ids.errorId, role: "alert" }, slots.error?.() ?? error)
      : null,
  ];
}

const chromeProps = {
  label: { type: String, default: undefined },
  description: { type: String, default: undefined },
  error: { type: String, default: undefined },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  id: { type: String, default: undefined },
};

export const Field = /*#__PURE__*/ defineComponent({
  name: "WcField",
  inheritAttrs: false,
  props: {
    ...chromeProps,
    orientation: {
      type: String as PropType<FieldOrientation>, default: "vertical",
      validator: (v: string) => (fieldOrientations as readonly string[]).includes(v),
    },
    htmlFor: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return () => {
      const hasDescription = Boolean(props.description || slots.description);
      const hasError = Boolean(props.error || slots.error);
      // Probe the slot once for a child id; slot props are passed on the real call.
      const probe = slots.default?.({}) ?? [];
      const single = probe.length === 1 ? (probe[0] as VNode) : null;
      const childId = single?.props?.id as string | undefined;
      const controlId = props.htmlFor ?? props.id ?? childId ?? `wc-field-${generatedId}`;
      const ids = fieldIds(controlId, {
        description: hasDescription,
        error: hasError,
        describedBy: single?.props?.["aria-describedby"] as string | undefined,
      });
      const controlProps = {
        id: controlId,
        "aria-describedby": ids.describedBy,
        "aria-invalid": hasError ? "true" : undefined,
        required: props.required || undefined,
        disabled: props.disabled || undefined,
      };
      const rendered = slots.default?.(controlProps) ?? [];
      let control: VNodeChild = rendered;
      if (rendered.length === 1 && rendered[0] && typeof rendered[0] === "object") {
        const child = rendered[0] as VNode;
        control = cloneVNode(child, {
          id: controlId,
          "aria-describedby": ids.describedBy,
          "aria-invalid": child.props?.["aria-invalid"] ?? controlProps["aria-invalid"],
          required: child.props?.required ?? controlProps.required,
          disabled: child.props?.disabled ?? controlProps.disabled,
        });
      }
      const { class: attrClass, ...rest } = attrs;
      const labelNode = props.label || slots.label
        ? h("label", { class: "wc-field__label", id: ids.labelId, for: controlId }, [
            ...(slots.label?.() ?? [props.label]),
            props.required ? h("span", { class: "wc-field__required", "aria-hidden": "true" }, " *") : null,
          ])
        : null;
      const descriptionNode = hasDescription
        ? h("p", { class: "wc-field__description", id: ids.descriptionId }, slots.description?.() ?? props.description)
        : null;
      const errorNode = hasError
        ? h("p", { class: "wc-field__error", id: ids.errorId, role: "alert" }, slots.error?.() ?? props.error)
        : null;
      return h(
        "div",
        {
          ...rest,
          class: fieldClassName(props.orientation, typeof attrClass === "string" ? attrClass : undefined),
          "data-orientation": props.orientation,
          "data-disabled": props.disabled || undefined,
          "data-invalid": hasError || undefined,
        },
        props.orientation === "horizontal" && labelNode
          ? [labelNode, h("div", { class: "wc-field__control" }, [descriptionNode, control, errorNode])]
          : [labelNode, descriptionNode, control, errorNode],
      );
    };
  },
});

export const InputGroup = /*#__PURE__*/ defineComponent({
  name: "WcInputGroup",
  inheritAttrs: false,
  props: {
    ...chromeProps,
    modelValue: { type: [String, Number], default: undefined },
    size: {
      type: String as PropType<InputGroupSize>, default: "md",
      validator: (v: string) => (inputGroupSizes as readonly string[]).includes(v),
    },
    prefix: { type: String, default: undefined },
    suffix: { type: String, default: undefined },
    prefixLabel: { type: String, default: undefined },
    suffixLabel: { type: String, default: undefined },
    groupLabel: { type: String, default: undefined },
    type: { type: String, default: "text" },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return () => {
      const inputId = props.id ?? `wc-input-group-${generatedId}`;
      const hasDescription = Boolean(props.description || slots.description);
      const hasError = Boolean(props.error || slots.error);
      const prefixContent = slots.prefix?.() ?? (props.prefix ? [props.prefix] : null);
      const suffixContent = slots.suffix?.() ?? (props.suffix ? [props.suffix] : null);
      const prefixLabelId = prefixContent && props.prefixLabel ? `${inputId}-prefix` : undefined;
      const suffixLabelId = suffixContent && props.suffixLabel ? `${inputId}-suffix` : undefined;
      const ids = fieldIds(inputId, { description: hasDescription, error: hasError });
      const { class: attrClass, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...rest } = attrs;
      const describedBy = describedByIds(
        typeof ariaDescribedBy === "string" ? ariaDescribedBy : undefined,
        ids.descriptionId, ids.errorId, prefixLabelId, suffixLabelId,
      );
      const addon = (
        content: VNodeChild[] | null, position: InputGroupAddonPosition,
        addonLabel?: string, addonId?: string,
      ) => content
        ? h("span", {
            class: inputGroupAddonClassName(position),
            "aria-hidden": addonLabel ? undefined : "true",
          }, [
            h("span", { "aria-hidden": addonLabel ? "true" : undefined }, content),
            addonLabel ? h("span", { class: "wc-sr-only", id: addonId }, addonLabel) : null,
          ])
        : null;
      let control: VNodeChild;
      const rendered = slots.default?.() ?? [];
      if (rendered.length === 1 && rendered[0] && typeof rendered[0] === "object") {
        const child = rendered[0] as VNode;
        control = cloneVNode(child, {
          id: inputId,
          class: ["wc-input-group__input", child.props?.class as string | undefined].filter(Boolean).join(" "),
          "aria-describedby": describedByIds(child.props?.["aria-describedby"] as string | undefined, describedBy),
          "aria-invalid": child.props?.["aria-invalid"] ?? ariaInvalid ?? (hasError ? "true" : undefined),
          required: child.props?.required ?? (props.required || undefined),
          disabled: child.props?.disabled ?? (props.disabled || undefined),
        });
      } else if (rendered.length) {
        control = rendered;
      } else {
        control = h("input", {
          ...rest,
          id: inputId,
          type: props.type,
          value: props.modelValue,
          required: props.required || undefined,
          disabled: props.disabled || undefined,
          class: "wc-input-group__input",
          "aria-invalid": ariaInvalid ?? (hasError ? "true" : undefined),
          "aria-describedby": describedBy,
          onInput: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).value),
        });
      }
      return h("div", { class: "wc-field" }, chrome(
        inputId, props.label, props.description, props.error, props.required, slots,
        h("div", {
          class: inputGroupClassName(props.size, typeof attrClass === "string" ? attrClass : undefined),
          role: "group",
          "aria-labelledby": props.label || slots.label ? ids.labelId : undefined,
          "aria-label": !(props.label || slots.label) ? props.groupLabel : undefined,
          "data-size": props.size,
          "data-disabled": props.disabled || undefined,
          "data-invalid": hasError || undefined,
        }, [
          addon(prefixContent, "start", props.prefixLabel, prefixLabelId),
          control,
          addon(suffixContent, "end", props.suffixLabel, suffixLabelId),
        ]),
      ));
    };
  },
});

export const InputOTP = /*#__PURE__*/ defineComponent({
  name: "WcInputOTP",
  inheritAttrs: false,
  props: {
    ...chromeProps,
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: "" },
    length: { type: Number, default: 6 },
    name: { type: String, default: undefined },
    autocomplete: { type: String, default: "one-time-code" },
  },
  emits: ["update:modelValue", "complete"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const length = computed(() => inputOTPLength(props.length));
    const internal = ref(sanitiseInputOTP(props.defaultValue, length.value));
    const focused = ref(false);
    const current = computed(() => sanitiseInputOTP(props.modelValue ?? internal.value, length.value));
    const commit = (raw: string) => {
      const next = sanitiseInputOTP(raw, length.value);
      const wasComplete = inputOTPComplete(current.value, length.value);
      if (props.modelValue === undefined) internal.value = next;
      emit("update:modelValue", next);
      if (inputOTPComplete(next, length.value) && !wasComplete) emit("complete", next);
    };
    return () => {
      const inputId = props.id ?? `wc-input-otp-${generatedId}`;
      const hasDescription = Boolean(props.description || slots.description);
      const hasError = Boolean(props.error || slots.error);
      const ids = fieldIds(inputId, { description: hasDescription, error: hasError });
      const { class: attrClass, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, "aria-label": ariaLabel, ...rest } = attrs;
      return h("div", { class: "wc-field" }, chrome(
        inputId, props.label, props.description, props.error, props.required, slots,
        h("div", {
          class: inputOTPClassName(typeof attrClass === "string" ? attrClass : undefined),
          "data-length": length.value,
          "data-disabled": props.disabled || undefined,
          "data-invalid": hasError || undefined,
          "data-complete": inputOTPComplete(current.value, length.value) || undefined,
        }, [
          h("div", { class: "wc-input-otp__segments", "aria-hidden": "true" },
            inputOTPSegments(current.value, length.value).map((segment, index) =>
              h("span", {
                class: inputOTPSegmentClassName({
                  filled: Boolean(segment),
                  active: focused.value && index === inputOTPActiveIndex(current.value, length.value),
                }),
              }, segment))),
          h("input", {
            ...rest,
            id: inputId,
            name: props.name,
            type: "text",
            class: "wc-input-otp__input",
            value: current.value,
            maxlength: length.value,
            required: props.required || undefined,
            disabled: props.disabled || undefined,
            autocomplete: props.autocomplete,
            inputmode: "numeric",
            pattern: "[0-9]*",
            autocapitalize: "off",
            autocorrect: "off",
            spellcheck: "false",
            "aria-label": (ariaLabel as string | undefined) ?? (props.label || slots.label ? undefined : "Verification code"),
            "aria-invalid": ariaInvalid ?? (hasError ? "true" : undefined),
            "aria-describedby": describedByIds(
              typeof ariaDescribedBy === "string" ? ariaDescribedBy : undefined,
              ids.descriptionId, ids.errorId,
            ),
            onInput: (event: Event) => commit((event.target as HTMLInputElement).value),
            onPaste: (event: ClipboardEvent) => {
              const text = event.clipboardData?.getData("text");
              if (text) { event.preventDefault(); commit(text); }
            },
            onFocus: () => { focused.value = true; },
            onBlur: () => { focused.value = false; },
          }),
        ]),
      ));
    };
  },
});

export const NativeSelect = /*#__PURE__*/ defineComponent({
  name: "WcNativeSelect",
  inheritAttrs: false,
  props: {
    ...chromeProps,
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    size: {
      type: String as PropType<NativeSelectSize>, default: "md",
      validator: (v: string) => (nativeSelectSizes as readonly string[]).includes(v),
    },
    options: { type: Array as PropType<NativeSelectOption[]>, default: undefined },
    placeholder: { type: String, default: undefined },
    name: { type: String, default: undefined },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const internal = ref(props.defaultValue ?? (props.placeholder !== undefined ? "" : undefined));
    return () => {
      const selectId = props.id ?? `wc-native-select-${generatedId}`;
      const hasDescription = Boolean(props.description || slots.description);
      const hasError = Boolean(props.error || slots.error);
      const ids = fieldIds(selectId, { description: hasDescription, error: hasError });
      const { class: attrClass, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...rest } = attrs;
      return h("div", { class: "wc-field" }, chrome(
        selectId, props.label, props.description, props.error, props.required, slots,
        h("span", { class: "wc-native-select-wrap" }, [
          h("select", {
            ...rest,
            id: selectId,
            name: props.name,
            value: props.modelValue ?? internal.value,
            required: props.required || undefined,
            disabled: props.disabled || undefined,
            class: nativeSelectClassName(props.size, typeof attrClass === "string" ? attrClass : undefined),
            "data-size": props.size,
            "aria-invalid": ariaInvalid ?? (hasError ? "true" : undefined),
            "aria-describedby": describedByIds(
              typeof ariaDescribedBy === "string" ? ariaDescribedBy : undefined,
              ids.descriptionId, ids.errorId,
            ),
            onChange: (event: Event) => {
              const next = (event.target as HTMLSelectElement).value;
              if (props.modelValue === undefined) internal.value = next;
              emit("update:modelValue", next);
            },
          }, [
            props.placeholder !== undefined
              ? h("option", {
                  value: "",
                  selected: (props.modelValue ?? internal.value) === "" || undefined,
                  disabled: nativeSelectPlaceholderOption(props.placeholder, props.required).disabled || undefined,
                }, props.placeholder)
              : null,
            ...(props.options ?? []).map((option) =>
              h("option", {
                value: option.value,
                selected: (props.modelValue ?? internal.value) === option.value || undefined,
                disabled: option.disabled || undefined,
              }, option.label)),
            ...(slots.default?.() ?? []),
          ]),
        ]),
      ));
    };
  },
});

export const Slider = /*#__PURE__*/ defineComponent({
  name: "WcSlider",
  inheritAttrs: false,
  props: {
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: undefined },
    modelValue: { type: Number, default: undefined },
    defaultValue: { type: Number, default: undefined },
    size: {
      type: String as PropType<SliderSize>, default: "md",
      validator: (v: string) => (sliderSizes as readonly string[]).includes(v),
    },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: undefined },
    unit: { type: String, default: undefined },
    valueText: { type: [String, Function] as PropType<string | ((value: number) => string)>, default: undefined },
    showValue: { type: Boolean, default: true },
    name: { type: String, default: undefined },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const range = computed(() => sliderRange(props.min, props.max, props.step));
    const internal = ref(clampSliderValue(props.defaultValue ?? range.value.min, range.value.min, range.value.max, range.value.step));
    const current = computed(() =>
      clampSliderValue(props.modelValue ?? internal.value, range.value.min, range.value.max, range.value.step));
    return () => {
      const sliderId = props.id ?? `wc-slider-${generatedId}`;
      const hasDescription = Boolean(props.description || slots.description);
      const hasError = Boolean(props.error || slots.error);
      const ids = fieldIds(sliderId, { description: hasDescription, error: hasError });
      const formatted = typeof props.valueText === "function"
        ? props.valueText(current.value)
        : props.valueText ?? sliderValueText(current.value, props.unit, range.value.min, range.value.max, range.value.step);
      const { class: attrClass, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, "aria-valuetext": ariaValueText, style: attrStyle, ...rest } = attrs;
      return h("div", {
        class: sliderClassName(props.size, typeof attrClass === "string" ? attrClass : undefined),
        "data-size": props.size,
        "data-disabled": props.disabled || undefined,
      }, [
        props.label || slots.label || props.showValue
          ? h("div", { class: "wc-slider__header" }, [
              props.label || slots.label
                ? h("label", { class: "wc-field__label", id: ids.labelId, for: sliderId }, slots.label?.() ?? props.label)
                : h("span"),
              props.showValue
                ? h("output", { class: "wc-slider__value", for: sliderId, "aria-hidden": "true" }, formatted)
                : null,
            ])
          : null,
        hasDescription
          ? h("p", { class: "wc-field__description", id: ids.descriptionId }, slots.description?.() ?? props.description)
          : null,
        h("input", {
          ...rest,
          id: sliderId,
          name: props.name,
          type: "range",
          class: "wc-slider__input",
          style: {
            ...(typeof attrStyle === "object" && attrStyle ? attrStyle as Record<string, string> : {}),
            "--wc-slider-fill": `${sliderPercent(current.value, range.value.min, range.value.max, range.value.step)}%`,
          },
          min: range.value.min,
          max: range.value.max,
          step: range.value.step,
          value: current.value,
          disabled: props.disabled || undefined,
          "aria-valuetext": (ariaValueText as string | undefined) ?? (props.unit || props.valueText ? formatted : undefined),
          "aria-invalid": ariaInvalid ?? (hasError ? "true" : undefined),
          "aria-describedby": describedByIds(
            typeof ariaDescribedBy === "string" ? ariaDescribedBy : undefined,
            ids.descriptionId, ids.errorId,
          ),
          onInput: (event: Event) => {
            const next = clampSliderValue(Number((event.target as HTMLInputElement).value), range.value.min, range.value.max, range.value.step);
            if (props.modelValue === undefined) internal.value = next;
            emit("update:modelValue", next);
          },
        }),
        hasError
          ? h("p", { class: "wc-field__error", id: ids.errorId, role: "alert" }, slots.error?.() ?? props.error)
          : null,
      ]);
    };
  },
});
