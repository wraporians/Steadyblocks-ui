import { h, ref } from "vue";
import { HomeIcon, Icon, Input } from "../src/index.js";
import { iconNames } from "@steadyblocks/core";
export default { title: "Components/Icon", component: Icon };

export const Configurable = () => h("div",
  { style: "display:flex;gap:16px;align-items:center;flex-wrap:wrap" }, [
    h(HomeIcon, { size: "sm" }),
    h(HomeIcon),
    h(HomeIcon, { size: "lg", strokeWidth: 1.5 }),
    h(Icon, { name: "settings", size: 32, strokeWidth: 2.5, color: "var(--sb-accent)" }),
    h(Icon, { name: "arrow-right", rotate: 45 }),
    h(Icon, { name: "arrow-right", flipHorizontal: true }),
    h(Icon, { paths: ["M4 18 L12 6 L20 18"], label: "Custom peak", size: "lg" }),
    h("span", null, "Decorative by default; label only when the icon alone carries meaning."),
  ]);

export const Catalogue = () => {
  const query = ref("");
  return () => {
    const matches = iconNames.filter((name) =>
      name.includes(query.value.trim().toLowerCase()));
    return h("div", { style: "display:grid;gap:16px" }, [
      h(Input, {
        label: "Search 200 icons", modelValue: query.value,
        placeholder: "Try arrow, chart, user…",
        "onUpdate:modelValue": (value: string) => { query.value = value; },
      }),
      h("p", null, `${matches.length} of 200 icons. Import one as its own `
        + "component (for example HomeIcon) so the rest tree-shake away."),
      h("div", {
        style: "display:grid;gap:4px;"
          + "grid-template-columns:repeat(auto-fill,minmax(80px,1fr))",
      }, matches.map((name) => h("figure", {
        key: name,
        style: "margin:0;display:grid;grid-template-rows:32px 30px;gap:6px;justify-items:center;align-items:center;align-content:center;height:84px;box-sizing:border-box;padding:8px;text-align:center",
      }, [
        h(Icon, { name, size: "lg" }),
        h("figcaption", { style: "font-size:12px;height:30px;line-height:1.25;text-align:center;overflow-wrap:anywhere;display:flex;align-items:flex-start;justify-content:center" }, name),
      ]))),
      matches.length === 0 ? h("p", null, `No icon matches “${query.value}”.`) : null,
    ]);
  };
};
