import { Separator } from "../src/index.js";
export default { title: "Components/Separator", component: Separator };
export const Horizontal = () => (<div style={{ maxWidth: 320 }}><p>Above</p><Separator /><p>Below</p></div>);
export const Vertical = () => (
  <div style={{ display: "flex", gap: 16, height: 40, alignItems: "center" }}><span>Left</span><Separator orientation="vertical" /><span>Right</span></div>
);
export const Semantic = () => (<div style={{ maxWidth: 320 }}><p>Section one</p><Separator decorative={false} /><p>Section two</p></div>);
