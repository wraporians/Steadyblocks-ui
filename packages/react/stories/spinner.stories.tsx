import { Spinner } from "../src/index.js";
export default { title: "Components/Spinner", component: Spinner };
export const Sizes = () => (
  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
    <Spinner size="sm" label="Loading small" /><Spinner label="Loading" /><Spinner size="lg" label="Loading large" />
  </div>
);
