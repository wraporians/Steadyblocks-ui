import { Marker } from "../src/index.js";
export default { title: "Components/Marker", component: Marker };
export const States = () => (
  <div style={{ display: "grid", gap: 8 }}>
    <p>Invoice 1042 <Marker variant="warning" label="Overdue" /></p>
    <p>Sync <Marker variant="success" label="Saved" /></p>
    <p>Build <Marker variant="danger" label="3 errors" /></p>
    <p>Release <Marker variant="info" label="New" /></p>
    <p>Draft <Marker label="Not published" /></p>
    <p>Small: <Marker size="sm" variant="success" label="Live" /></p>
  </div>
);
