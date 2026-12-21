import { defineComponent, h, ref } from "vue";
import { Toast, ToastProvider, ToastViewport, useToast } from "../src/index.js";
export default { title: "Components/Toast", component: Toast };
const Controls = defineComponent({
  setup() {
    const { toast, queuedCount } = useToast();
    const undone = ref(0);
    return () => h("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, [
      h("button", {
        type: "button",
        onClick: () => toast({ title: "Project saved", variant: "success" }),
      }, "Success toast"),
      h("button", {
        type: "button",
        onClick: () => toast({
          title: "Message deleted", actionLabel: "Undo", duration: 8000,
          onAction: () => { undone.value += 1; },
        }),
      }, "Undo toast"),
      h("button", {
        type: "button",
        onClick: () => toast({
          title: "Upload failed", description: "Check your connection and retry.",
          variant: "danger", duration: 0,
        }),
      }, "Persistent danger"),
      h("button", {
        type: "button",
        onClick: () => {
          for (let i = 1; i <= 6; i += 1) toast({ title: `Burst ${i} of 6` });
        },
      }, "Burst of 6 (queue)"),
      h("span", null, `Queued: ${queuedCount.value} · Undone: ${undone.value}`),
    ]);
  },
});
export const ProviderQueue = () => h(ToastProvider,
  { position: "bottom-end", maxToasts: 3 }, () => [h(Controls)]);
export const ManualStack = () => {
  const visible = ref(true);
  return () => h(ToastViewport, { label: "Notifications", position: "top-end" },
    () => visible.value
      ? [h(Toast, {
        title: "Export ready", description: "report.pdf is ready to download.",
        variant: "info", duration: 0,
        onDismiss: () => { visible.value = false; },
      })]
      : [h("p", null, "Dismissed.")]);
};
