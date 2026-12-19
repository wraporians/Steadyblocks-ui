import { Badge } from "../src/index.js";
export default { title: "Components/Badge", component: Badge };
export const Variants = () => (
  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
    <Badge>Default</Badge><Badge variant="secondary">Secondary</Badge><Badge variant="outline">Outline</Badge>
    <Badge variant="success">Passed</Badge><Badge variant="warning">Pending</Badge><Badge variant="danger">Failed</Badge>
  </div>
);
