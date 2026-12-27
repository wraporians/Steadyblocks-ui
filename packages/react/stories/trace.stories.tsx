import { useState } from "react";
import { Trace } from "../src/index.js";
import type { TraceStepData } from "@steadyblocks/core";
export default { title: "Components/Trace", component: Trace };
const steps: TraceStepData[] = [
  { id: "search", label: "Search docs", status: "succeeded", durationMs: 800,
    description: "Found 3 relevant pages" },
  { id: "write", label: "Write fix", status: "failed", durationMs: 1200,
    description: "Tests failed", detail: "AssertionError: expected registry 50, got 45" },
  { id: "retry", label: "Retry with fix", status: "running" },
  { id: "ship", label: "Open PR", status: "pending" },
  { id: "deploy", label: "Deploy", status: "skipped" },
];
export const AgentRun = () => {
  const [expanded, setExpanded] = useState<string[]>(["write"]);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Trace label="Agent trace — fix run" steps={steps}
        expandedIds={expanded} onExpandedChange={setExpanded} />
      <p>Expanded: {expanded.join(", ") || "none"} · summary is a polite live region.</p>
    </div>
  );
};
export const Empty = () => <Trace label="Agent trace" steps={[]} />;
