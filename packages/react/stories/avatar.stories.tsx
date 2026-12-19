import { Avatar } from "../src/index.js";
export default { title: "Components/Avatar", component: Avatar };
export const Sizes = () => (
  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
    <Avatar name="Suraj Sanwal" size="sm" /><Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" size="lg" />
  </div>
);
export const BrokenImageFallsBack = () => <Avatar name="Suraj Sanwal" src="/does-not-exist.png" size="lg" />;
