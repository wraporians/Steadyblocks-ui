import { Textarea } from "../src/index.js";
export default { title: "Components/Textarea", component: Textarea };
export const Default = () => <Textarea label="Feedback" description="What worked, what did not?" rows={4} />;
export const WithError = () => <Textarea label="Feedback" defaultValue="Too short" error="Tell us a little more (20+ characters)." required />;
export const Sizes = () => (
  <div style={{ display: "grid", gap: 16, maxWidth: 420 }}>
    <Textarea label="Small" size="sm" rows={2} />
    <Textarea label="Medium" rows={3} />
    <Textarea label="Large" size="lg" rows={4} />
  </div>
);
export const Disabled = () => <Textarea label="Feedback" disabled defaultValue="Submissions closed." />;
export const Readonly = () => <Textarea label="Release notes" readOnly defaultValue="Form primitives ship in React, Vue and React Native." />;
