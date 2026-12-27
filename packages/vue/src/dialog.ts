import { defineComponent, h, onMounted, ref, useId, watch } from "vue";
import type { PropType } from "vue";
import { dialogClassName, dialogSizes, focusableSelector, trapTabTarget } from "@wrapcraft/core";
import type { DialogSize } from "@wrapcraft/core";

export const Dialog = /*#__PURE__*/ defineComponent({
  name: "WcDialog",
  inheritAttrs: false,
  props: {
    open: { type: Boolean, default: false },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    size: { type: String as PropType<DialogSize>, default: "md", validator: (v: string) => (dialogSizes as readonly string[]).includes(v) },
    closeLabel: { type: String, default: "Close dialog" },
  },
  emits: ["close", "update:open"],
  setup(props, { attrs, emit, slots }) {
    const dialogRef = ref<HTMLDialogElement | null>(null);
    let opener: Element | null = null;
    const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const titleId = `wc-dialog-${generatedId}-title`;

    function sync(open: boolean) {
      const dialog = dialogRef.value;
      if (!dialog) return;
      if (open && !dialog.open) {
        opener = document.activeElement;
        dialog.showModal();
        (dialog.querySelector<HTMLElement>(focusableSelector) ?? dialog).focus();
      } else if (!open && dialog.open) {
        dialog.close();
      }
      if (!open && opener instanceof HTMLElement) {
        opener.focus();
        opener = null;
      }
    }

    onMounted(() => sync(props.open));
    watch(() => props.open, sync);

    function close() {
      emit("update:open", false);
      emit("close");
    }

    return () => {
      const descriptionId = props.description || slots.description ? `wc-dialog-${generatedId}-description` : undefined;
      return h(
        "dialog",
        {
          ...attrs,
          ref: dialogRef,
          class: dialogClassName(props.size, typeof attrs.class === "string" ? attrs.class : undefined),
          "data-size": props.size,
          "aria-modal": "true",
          "aria-labelledby": titleId,
          "aria-describedby": descriptionId,
          onCancel: (event: Event) => {
            event.preventDefault();
            close();
          },
          onClose: () => {
            if (props.open) close();
          },
          onKeydown: (event: KeyboardEvent) => {
            if (event.key !== "Tab" || !dialogRef.value) return;
            const focusables = Array.from(dialogRef.value.querySelectorAll<HTMLElement>(focusableSelector));
            const target = trapTabTarget(focusables, document.activeElement as HTMLElement, event.shiftKey);
            if (target) {
              event.preventDefault();
              target.focus();
            }
          },
          onClick: (event: MouseEvent) => {
            if (event.target === dialogRef.value) close();
          },
        },
        [
          h("div", { class: "wc-dialog__header" }, [
            h("div", null, [
              h("h2", { class: "wc-dialog__title", id: titleId }, slots.title?.() ?? props.title),
              descriptionId
                ? h("p", { class: "wc-dialog__description", id: descriptionId }, slots.description?.() ?? props.description)
                : null,
            ]),
            h(
              "button",
              { type: "button", class: "wc-dialog__close", "aria-label": props.closeLabel, onClick: close },
              [h("span", { "aria-hidden": "true" }, "×")],
            ),
          ]),
          slots.default ? h("div", { class: "wc-dialog__body" }, slots.default()) : null,
          slots.footer ? h("div", { class: "wc-dialog__footer" }, slots.footer()) : null,
        ],
      );
    };
  },
});
