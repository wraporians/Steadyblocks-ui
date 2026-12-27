import { defineComponent, h, useId } from "vue";
import type { PropType } from "vue";
import { describedByIds, inputClassName, inputSizes } from "@steadyblocks/core";
import type { InputSize } from "@steadyblocks/core";

export const Input = defineComponent({
  name: "SbInput",
  inheritAttrs: false,
  props: {
    modelValue: { type: [String, Number], default: undefined },
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    size: { type: String as PropType<InputSize>, default: "md", validator: (v: string) => (inputSizes as readonly string[]).includes(v) },
    id: { type: String, default: undefined },
    type: { type: String, default: "text" },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return () => {
      const inputId = props.id ?? `sb-input-${generatedId}`;
      const hasDescription = Boolean(props.description || slots.description);
      const hasError = Boolean(props.error || slots.error);
      const descriptionId = hasDescription ? `${inputId}-description` : undefined;
      const errorId = hasError ? `${inputId}-error` : undefined;
      const { class: attrClass, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...rest } = attrs;
      return h("div", { class: "sb-field" }, [
        props.label || slots.label
          ? h("label", { class: "sb-field__label", for: inputId }, [
              ...(slots.label?.() ?? [props.label]),
              props.required ? h("span", { class: "sb-field__required", "aria-hidden": "true" }, " *") : null,
            ])
          : null,
        hasDescription
          ? h("p", { class: "sb-field__description", id: descriptionId }, slots.description?.() ?? props.description)
          : null,
        h("input", {
          ...rest,
          id: inputId,
          type: props.type,
          value: props.modelValue,
          required: props.required || undefined,
          disabled: props.disabled || undefined,
          readonly: props.readonly || undefined,
          class: inputClassName(props.size, typeof attrClass === "string" ? attrClass : undefined),
          "data-size": props.size,
          "aria-invalid": ariaInvalid ?? (hasError ? "true" : undefined),
          "aria-describedby": describedByIds(
            typeof ariaDescribedBy === "string" ? ariaDescribedBy : undefined,
            descriptionId,
            errorId,
          ),
          onInput: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).value),
        }),
        hasError ? h("p", { class: "sb-field__error", id: errorId, role: "alert" }, slots.error?.() ?? props.error) : null,
      ]);
    };
  },
});
