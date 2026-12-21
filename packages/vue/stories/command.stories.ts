import { defineComponent, h, ref } from "vue";
import { Command } from "../src/index.js";
export default { title: "Components/Command", component: Command };
const items = [
  { id: "new", label: "Create project", group: "Actions", shortcut: "⌘N", keywords: ["add"] },
  { id: "open", label: "Open project", group: "Actions" },
  { id: "theme", label: "Toggle theme", group: "View", description: "Light or dark" },
  { id: "delete", label: "Delete project", group: "Danger", disabled: true, description: "Select a project first" },
];
export const Palette = () => defineComponent({
  setup() {
    const last = ref("(none)");
    return () => h("div", null, [
      h(Command, {
        title: "Command palette", items, shortcut: true,
        triggerLabel: "Open command palette",
        onSelect: (item: { label: string }) => { last.value = item.label; },
      }),
      h("p", null, `Last command: ${last.value} — Cmd/Ctrl+K also opens it.`),
    ]);
  },
});
