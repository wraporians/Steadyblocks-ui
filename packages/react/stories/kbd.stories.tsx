import { Kbd, KbdGroup, Typography } from "../src/index.js";
export default { title: "Components/Kbd", component: Kbd };
export const Default = () => <Typography>Press <Kbd>Esc</Kbd> to close the dialog.</Typography>;
export const Shortcut = () => (
  <Typography>
    Open the command palette with{" "}
    <KbdGroup><Kbd aria-label="Command">⌘</Kbd><span aria-hidden="true">+</span><Kbd>K</Kbd></KbdGroup>
    {" "}or <KbdGroup><Kbd>Ctrl</Kbd><span aria-hidden="true">+</span><Kbd>K</Kbd></KbdGroup>.
  </Typography>
);
export const Sizes = () => (
  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
    <Kbd size="sm">Small</Kbd><Kbd>Medium</Kbd><Kbd size="lg">Large</Kbd>
  </div>
);
export const Keys = () => (
  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
    {["Enter", "Tab", "Shift", "Alt", "Space", "↑", "↓", "←", "→"].map((key) => <Kbd key={key}>{key}</Kbd>)}
  </div>
);
