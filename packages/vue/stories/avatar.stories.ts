import { h } from "vue";
import { Avatar } from "../src/index.js";
export default { title: "Components/Avatar", component: Avatar };
export const Sizes = () => h("div", { style: "display:flex;gap:12px;align-items:center" }, [
  h(Avatar, { name: "Suraj Sanwal", size: "sm" }), h(Avatar, { name: "Ada Lovelace" }), h(Avatar, { name: "Grace Hopper", size: "lg" }),
]);
export const BrokenImageFallsBack = () => h(Avatar, { name: "Suraj Sanwal", src: "/does-not-exist.png", size: "lg" });
