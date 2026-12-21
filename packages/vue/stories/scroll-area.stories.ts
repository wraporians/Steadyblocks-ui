import { h } from "vue";
import { ScrollArea } from "../src/index.js";
const notes = Array.from({ length: 12 },
  (_, i) => `Release note ${i + 1}: component batch progress and fixes.`);
export default { title: "Components/ScrollArea", component: ScrollArea };
export const Default = () => h(ScrollArea, { label: "Release notes", maxHeight: 220 },
  () => notes.map((note) => h("p", { key: note }, note)));
export const Horizontal = () => h(ScrollArea,
  { label: "Gallery", orientation: "horizontal", maxWidth: 420 },
  () => [h("div", { style: "display:flex;gap:12px;width:900px" },
    notes.slice(0, 6).map((note) =>
      h("div", { key: note, style: "flex:0 0 180px" }, note)))]);
export const Both = () => h(ScrollArea,
  { label: "Wide report", orientation: "both", maxHeight: 200, maxWidth: 420 },
  () => [h("div", { style: "width:900px" },
    notes.map((note) => h("p", { key: note }, `${note} — long line.`)))]);
