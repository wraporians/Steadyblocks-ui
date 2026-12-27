import { Input, Label } from "../src/index.js";
export default { title: "Components/Label", component: Label };
export const Default = () => (
  <div style={{ display: "grid", gap: 6, maxWidth: 360 }}>
    <Label htmlFor="story-email">Email</Label>
    <input id="story-email" className="sb-input sb-input--md" type="email" autoComplete="email" />
  </div>
);
export const Required = () => <Label htmlFor="story-name" required>Full name</Label>;
export const Disabled = () => <Label htmlFor="story-coupon" disabled>Coupon (disabled)</Label>;
export const WithInput = () => <Input label="Email" type="email" autoComplete="email" required description="Work email only." />;
