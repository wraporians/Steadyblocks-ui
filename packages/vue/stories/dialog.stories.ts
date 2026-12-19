import { h, ref } from "vue";
import { Button, Dialog } from "../src/index.js";
export default { title: "Components/Dialog", component: Dialog };
export const Default = () => {
  const open = ref(false);
  return () =>
    h("div", null, [
      h(Button, { onClick: () => (open.value = true) }, () => "Open dialog"),
      h(
        Dialog,
        {
          open: open.value,
          title: "Delete project?",
          description: "This removes the project and its data. This cannot be undone.",
          "onUpdate:open": (v: boolean) => (open.value = v),
        },
        {
          default: () => h("p", null, "Try Tab / Shift+Tab — focus stays inside. Escape closes and returns focus."),
          footer: () => [
            h(Button, { variant: "secondary", onClick: () => (open.value = false) }, () => "Cancel"),
            h(Button, { variant: "danger", onClick: () => (open.value = false) }, () => "Delete project"),
          ],
        },
      ),
    ]);
};
