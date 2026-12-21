import { h, ref } from "vue";
import { Trace } from "../src/index.js";
export default { title: "Components/Trace", component: Trace };
const steps = [
  { id: "search", label: "Search docs", status: "succeeded" as const, durationMs: 800 },
  { id: "write", label: "Write fix", status: "failed" as const, durationMs: 1200,
    description: "Tests failed", detail: "AssertionError: expected registry 50, got 45" },
  { id: "retry", label: "Retry with fix", status: "running" as const },
  { id: "ship", label: "Open PR", status: "pending" as const },
];
export const AgentRun = () => {
  const expanded = ref<string[]>(["write"]);
  return () => h("div", { style: "display:grid;gap:12px" }, [
    h(Trace, {
      label: "Agent trace — fix run", steps, expandedIds: expanded.value,
      "onUpdate:expandedIds": (ids: string[]) => { expanded.value = ids; },
    }),
    h("p", null, `Expanded: ${expanded.value.join(", ") || "none"}`),
  ]);
};
export const Empty = () => h(Trace, { label: "Agent trace", steps: [] });
