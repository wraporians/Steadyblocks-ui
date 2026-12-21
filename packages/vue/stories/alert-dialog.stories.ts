import { h, ref } from "vue";
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "../src/index.js";
export default { title: "Components/AlertDialog", component: AlertDialog };
export const Destructive = () => {
  const result = ref("none");
  return () => h("div", null, [
    h(AlertDialog, null, () => [
      h(AlertDialogTrigger, null, () => ["Delete project"]),
      h(AlertDialogContent, {
        title: "Delete this project?",
        description: "This permanently deletes the project and cannot be undone.",
        confirmLabel: "Delete project", variant: "destructive",
        onConfirm: () => { result.value = "deleted"; },
        onCancel: () => { result.value = "cancelled"; },
      }),
    ]),
    h("p", null, `Result: ${result.value} · Cancel focused first; Escape cancels.`),
  ]);
};
export const Default = () => h(AlertDialog, null, () => [
  h(AlertDialogTrigger, null, () => ["Publish release"]),
  h(AlertDialogContent, {
    title: "Publish this release?",
    description: "Everyone with the link will see the new version immediately.",
    confirmLabel: "Publish release", cancelLabel: "Not yet",
  }),
]);
export const Controlled = () => {
  const open = ref(false);
  return () => h("div", null, [
    h(AlertDialog, {
      open: open.value,
      "onUpdate:open": (value: boolean) => { open.value = value; },
    }, () => [
      h(AlertDialogTrigger, null, () => ["Discard draft"]),
      h(AlertDialogContent, {
        title: "Discard this draft?", description: "Unsaved changes will be lost.",
        confirmLabel: "Discard draft", variant: "destructive",
      }),
    ]),
    h("p", null, `Open: ${open.value}`),
  ]);
};
export const Disabled = () => h(AlertDialog, { disabled: true }, () => [
  h(AlertDialogTrigger, null, () => ["Delete (disabled)"]),
  h(AlertDialogContent, {
    title: "Delete?", description: "Disabled trigger never opens.",
    confirmLabel: "Delete", variant: "destructive",
  }),
]);
