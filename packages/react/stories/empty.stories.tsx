import { useState } from "react";
import { Empty, EmptyAction } from "../src/index.js";
export default { title: "Components/Empty", component: Empty };
export const NoResults = () => {
  const [created, setCreated] = useState(0);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Empty variant="outline" icon="○" title="No projects yet"
        description="Create your first project to get started."
        actionLabel="Create project" onAction={() => setCreated(created + 1)} />
      <p>Created: {created} · role=status announces the empty state, focus stays put.</p>
    </div>
  );
};
export const SearchMiss = () => (
  <Empty headingLevel={3} title="No results for “steadyblocks”"
    description="Check the spelling, or clear the filters to see everything."
    actionLabel="Clear filters" href="#clear" />
);
export const CustomActions = () => (
  <Empty title="Inbox zero" description="Nothing needs your attention.">
    <EmptyAction>
      <button type="button">View archive</button>
      <a href="#settings">Notification settings</a>
    </EmptyAction>
  </Empty>
);
