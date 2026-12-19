import { Input } from "../src/index.js";
export default { title: "Components/Input", component: Input };
export const Default = () => <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" />;
export const WithDescription = () => <Input label="Username" description="Lowercase letters and numbers only." />;
export const WithError = () => <Input label="Email" type="email" defaultValue="not-an-email" error="Enter a valid email address." />;
export const Required = () => <Input label="Full name" required autoComplete="name" />;
export const Sizes = () => (
  <div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
    <Input label="Small" size="sm" />
    <Input label="Medium" />
    <Input label="Large" size="lg" />
  </div>
);
export const Disabled = () => <Input label="Email" disabled defaultValue="you@example.com" />;
export const Readonly = () => <Input label="Account ID" readOnly defaultValue="wc-12345" />;
