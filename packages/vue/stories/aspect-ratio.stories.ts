import { h } from "vue";
import { AspectRatio } from "../src/index.js";
export default { title: "Components/AspectRatio", component: AspectRatio };
const fill = (label: string) =>
  h("div", { style: "display:flex;align-items:center;justify-content:center;background:var(--sb-surface-raised);color:var(--sb-muted);border:1px solid var(--sb-border)" }, label);
export const Default = () =>
  h("div", { style: "max-width:480px" }, [h(AspectRatio, null, () => fill("16 / 9 — space reserved before media loads"))]);
export const Ratios = () =>
  h("div", { style: "display:grid;grid-template-columns:repeat(3,1fr);gap:16px;max-width:720px" }, [
    h(AspectRatio, { ratio: 16 / 9 }, () => fill("16/9")),
    h(AspectRatio, { ratio: 4 / 3 }, () => fill("4/3")),
    h(AspectRatio, { ratio: 1 }, () => fill("1/1")),
    h(AspectRatio, { ratio: 3 / 4 }, () => fill("3/4")),
    h(AspectRatio, { ratio: 21 / 9 }, () => fill("21/9")),
  ]);
export const Media = () =>
  h("div", { style: "max-width:480px" }, [
    h(AspectRatio, { ratio: 16 / 9 }, () =>
      h("div", {
        role: "img", "aria-label": "Placeholder landscape photograph",
        style: "display:flex;align-items:center;justify-content:center;background:var(--sb-accent);color:var(--sb-on-accent)",
      }, "Media fills the reserved box"),
    ),
  ]);
