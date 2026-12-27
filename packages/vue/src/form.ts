import { computed, defineComponent, h, inject, provide, useId } from "vue";
import type { ComputedRef, InjectionKey, PropType, VNodeChild } from "vue";
import {
  checkboxClassName, checkboxSizes, describedByIds, labelClassName, radioClassName,
  radioGroupClassName, radioGroupOrientations, switchClassName, switchSizes,
  textareaClassName, textareaSizes,
} from "@wrapcraft/core";
import type { CheckboxSize, RadioGroupOrientation, SwitchSize, TextareaSize } from "@wrapcraft/core";

const cls = (base: string, attrs: Record<string, unknown>) =>
  [base, typeof attrs.class === "string" ? attrs.class : undefined].filter(Boolean).join(" ");

export const Label = /*#__PURE__*/ defineComponent({
  name: "WcLabel",
  inheritAttrs: false,
  props: {
    for: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        "label",
        {
          ...attrs,
          for: props.for,
          class: cls(labelClassName(), attrs),
          "data-disabled": props.disabled || undefined,
        },
        [
          ...(slots.default?.() ?? []),
          props.required ? h("span", { class: "wc-label__required", "aria-hidden": "true" }, " *") : null,
        ],
      );
  },
});

export const Textarea = /*#__PURE__*/ defineComponent({
  name: "WcTextarea",
  inheritAttrs: false,
  props: {
    modelValue: { type: String, default: undefined },
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    size: { type: String as PropType<TextareaSize>, default: "md", validator: (v: string) => (textareaSizes as readonly string[]).includes(v) },
    rows: { type: Number, default: 4 },
    id: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return () => {
      const textareaId = props.id ?? `wc-textarea-${generatedId}`;
      const hasDescription = Boolean(props.description || slots.description);
      const hasError = Boolean(props.error || slots.error);
      const descriptionId = hasDescription ? `${textareaId}-description` : undefined;
      const errorId = hasError ? `${textareaId}-error` : undefined;
      const { class: attrClass, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...rest } = attrs;
      return h("div", { class: "wc-field" }, [
        props.label || slots.label
          ? h("label", { class: "wc-field__label", for: textareaId }, [
              ...(slots.label?.() ?? [props.label]),
              props.required ? h("span", { class: "wc-field__required", "aria-hidden": "true" }, " *") : null,
            ])
          : null,
        hasDescription
          ? h("p", { class: "wc-field__description", id: descriptionId }, slots.description?.() ?? props.description)
          : null,
        h("textarea", {
          ...rest,
          id: textareaId,
          rows: props.rows,
          value: props.modelValue,
          required: props.required || undefined,
          disabled: props.disabled || undefined,
          readonly: props.readonly || undefined,
          class: textareaClassName(props.size, typeof attrClass === "string" ? attrClass : undefined),
          "data-size": props.size,
          "aria-invalid": ariaInvalid ?? (hasError ? "true" : undefined),
          "aria-describedby": describedByIds(
            typeof ariaDescribedBy === "string" ? ariaDescribedBy : undefined,
            descriptionId,
            errorId,
          ),
          onInput: (event: Event) => emit("update:modelValue", (event.target as HTMLTextAreaElement).value),
        }),
        hasError ? h("p", { class: "wc-field__error", id: errorId, role: "alert" }, slots.error?.() ?? props.error) : null,
      ]);
    };
  },
});

function checkText(label: string | undefined, description: string | undefined, descriptionId: string | undefined, required: boolean, slots: Record<string, (() => VNodeChild[]) | undefined>) {
  const labelContent = slots.label?.() ?? (label ? [label] : null);
  const descriptionContent = slots.description?.() ?? (description ? [description] : null);
  if (!labelContent && !descriptionContent) return null;
  return h("span", { class: "wc-check__text" }, [
    labelContent
      ? h("span", { class: "wc-check__label" }, [
          ...labelContent,
          required ? h("span", { class: "wc-field__required", "aria-hidden": "true" }, " *") : null,
        ])
      : null,
    descriptionContent ? h("span", { class: "wc-check__description", id: descriptionId }, descriptionContent) : null,
  ]);
}

export const Checkbox = /*#__PURE__*/ defineComponent({
  name: "WcCheckbox",
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, default: undefined },
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    size: { type: String as PropType<CheckboxSize>, default: "md", validator: (v: string) => (checkboxSizes as readonly string[]).includes(v) },
    indeterminate: { type: Boolean, default: false },
    id: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return () => {
      const checkboxId = props.id ?? `wc-checkbox-${generatedId}`;
      const hasDescription = Boolean(props.description || slots.description);
      const hasError = Boolean(props.error || slots.error);
      const descriptionId = hasDescription ? `${checkboxId}-description` : undefined;
      const errorId = hasError ? `${checkboxId}-error` : undefined;
      const { class: attrClass, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...rest } = attrs;
      return h("div", { class: "wc-field" }, [
        h("label", { class: "wc-check", for: checkboxId, "data-disabled": props.disabled || undefined }, [
          h("input", {
            ...rest,
            ref: (node: unknown) => {
              if (node instanceof HTMLInputElement) node.indeterminate = props.indeterminate;
            },
            type: "checkbox",
            id: checkboxId,
            checked: props.modelValue,
            disabled: props.disabled || undefined,
            required: props.required || undefined,
            class: checkboxClassName(props.size, typeof attrClass === "string" ? attrClass : undefined),
            "data-size": props.size,
            "aria-checked": props.indeterminate ? "mixed" : undefined,
            "aria-invalid": ariaInvalid ?? (hasError ? "true" : undefined),
            "aria-describedby": describedByIds(
              typeof ariaDescribedBy === "string" ? ariaDescribedBy : undefined,
              descriptionId,
              errorId,
            ),
            onChange: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).checked),
          }),
          checkText(props.label, props.description, descriptionId, props.required, slots),
        ]),
        hasError ? h("p", { class: "wc-field__error", id: errorId, role: "alert" }, slots.error?.() ?? props.error) : null,
      ]);
    };
  },
});

export const Switch = /*#__PURE__*/ defineComponent({
  name: "WcSwitch",
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, default: undefined },
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    size: { type: String as PropType<SwitchSize>, default: "md", validator: (v: string) => (switchSizes as readonly string[]).includes(v) },
    id: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return () => {
      const switchId = props.id ?? `wc-switch-${generatedId}`;
      const hasDescription = Boolean(props.description || slots.description);
      const descriptionId = hasDescription ? `${switchId}-description` : undefined;
      const { class: attrClass, "aria-describedby": ariaDescribedBy, ...rest } = attrs;
      return h("label", { class: "wc-check", for: switchId, "data-disabled": props.disabled || undefined }, [
        h("input", {
          ...rest,
          type: "checkbox",
          role: "switch",
          id: switchId,
          checked: props.modelValue,
          disabled: props.disabled || undefined,
          class: switchClassName(props.size, typeof attrClass === "string" ? attrClass : undefined),
          "data-size": props.size,
          "aria-checked": props.modelValue === undefined ? undefined : String(props.modelValue),
          "aria-describedby": describedByIds(
            typeof ariaDescribedBy === "string" ? ariaDescribedBy : undefined,
            descriptionId,
          ),
          onChange: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).checked),
        }),
        checkText(props.label, props.description, descriptionId, false, slots),
      ]);
    };
  },
});

interface RadioGroupContextValue {
  name: string;
  value?: string;
  disabled?: boolean;
  required?: boolean;
  onSelect: (value: string) => void;
}
const radioGroupKey: InjectionKey<ComputedRef<RadioGroupContextValue>> = Symbol("wc-radio-group");

export const RadioGroup = /*#__PURE__*/ defineComponent({
  name: "WcRadioGroup",
  inheritAttrs: false,
  props: {
    modelValue: { type: String, default: undefined },
    label: { type: String, required: true },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    name: { type: String, default: undefined },
    orientation: { type: String as PropType<RadioGroupOrientation>, default: "vertical", validator: (v: string) => (radioGroupOrientations as readonly string[]).includes(v) },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const groupName = computed(() => props.name ?? `wc-radio-${generatedId}`);
    provide(
      radioGroupKey,
      computed<RadioGroupContextValue>(() => ({
        name: groupName.value,
        value: props.modelValue,
        disabled: props.disabled,
        required: props.required,
        onSelect: (value: string) => emit("update:modelValue", value),
      })),
    );
    return () => {
      const hasDescription = Boolean(props.description || slots.description);
      const hasError = Boolean(props.error || slots.error);
      const descriptionId = hasDescription ? `${groupName.value}-description` : undefined;
      const errorId = hasError ? `${groupName.value}-error` : undefined;
      const { class: attrClass, ...rest } = attrs;
      return h(
        "fieldset",
        {
          ...rest,
          class: radioGroupClassName(props.orientation, typeof attrClass === "string" ? attrClass : undefined),
          "data-orientation": props.orientation,
          disabled: props.disabled || undefined,
          "aria-invalid": hasError ? "true" : undefined,
          "aria-describedby": describedByIds(descriptionId, errorId),
        },
        [
          h("legend", { class: "wc-radio-group__legend" }, [
            props.label,
            props.required ? h("span", { class: "wc-field__required", "aria-hidden": "true" }, " *") : null,
          ]),
          hasDescription
            ? h("p", { class: "wc-field__description", id: descriptionId }, slots.description?.() ?? props.description)
            : null,
          h("div", { class: "wc-radio-group__options" }, slots.default?.()),
          hasError ? h("p", { class: "wc-field__error", id: errorId, role: "alert" }, slots.error?.() ?? props.error) : null,
        ],
      );
    };
  },
});

export const RadioGroupItem = /*#__PURE__*/ defineComponent({
  name: "WcRadioGroupItem",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    id: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    const group = inject(radioGroupKey, undefined);
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return () => {
      const itemId = props.id ?? `wc-radio-item-${generatedId}`;
      const hasDescription = Boolean(props.description || slots.description);
      const descriptionId = hasDescription ? `${itemId}-description` : undefined;
      const itemDisabled = props.disabled || group?.value.disabled;
      const { class: attrClass, ...rest } = attrs;
      const labelSlots = { label: slots.label ?? slots.default, description: slots.description };
      return h("label", { class: "wc-radio-option", for: itemId, "data-disabled": itemDisabled || undefined }, [
        h("input", {
          ...rest,
          type: "radio",
          id: itemId,
          name: group?.value.name,
          value: props.value,
          checked: group ? group.value.value === props.value : undefined,
          disabled: itemDisabled || undefined,
          required: group?.value.required || undefined,
          class: radioClassName(typeof attrClass === "string" ? attrClass : undefined),
          "aria-describedby": describedByIds(descriptionId),
          onChange: () => group?.value.onSelect(props.value),
        }),
        checkText(props.label, props.description, descriptionId, false, labelSlots),
      ]);
    };
  },
});
