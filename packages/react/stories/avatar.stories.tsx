import { Avatar } from "../src/index.js";
export default { title: "Components/Avatar", component: Avatar };
export const Sizes = () => (
  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
    <Avatar name="Alex Rivera" size="sm" /><Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" size="lg" />
  </div>
);
export const BrokenImageFallsBack = () => <Avatar name="Alex Rivera" src="/does-not-exist.png" size="lg" />;
