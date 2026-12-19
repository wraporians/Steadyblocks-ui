import { Progress } from "../src/index.js";
export default { title: "Components/Progress", component: Progress };
export const Determinate = () => (
  <div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
    <Progress label="Upload progress" value={40} />
    <Progress label="Almost done" value={92} />
    <Progress label="Complete" value={100} />
  </div>
);
export const Indeterminate = () => <div style={{ maxWidth: 360 }}><Progress label="Loading projects" /></div>;
