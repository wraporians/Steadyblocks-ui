import { h, ref } from "vue";
import { Empty } from "../src/index.js";
export default { title: "Components/Empty", component: Empty };
export const NoResults = () => {
  const created = ref(0);
  return () => h("div", { style: "display:grid;gap:12px" }, [
    h(Empty, {
      variant: "outline", title: "No projects yet",
      description: "Create your first project to get started.",
      actionLabel: "Create project",
      onAction: () => { created.value += 1; },
    }, { icon: () => ["○"] }),
    h("p", null, `Created: ${created.value} · role=status announces, focus stays put.`),
  ]);
};
export const SearchMiss = () => h(Empty, {
  headingLevel: 3, title: "No results for “steadyblocks”",
  description: "Check the spelling, or clear the filters.",
  actionLabel: "Clear filters", href: "#clear",
});
