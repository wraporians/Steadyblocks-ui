import { useState } from "react";
import { Button, Dialog } from "../src/index.js";
export default { title: "Components/Dialog", component: Dialog };
export const Default = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete project?"
        description="This removes the project and its data. This cannot be undone."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => setOpen(false)}>Delete project</Button>
          </>
        }
      >
        <p>Try Tab / Shift+Tab — focus stays inside. Escape closes and returns focus to the opener.</p>
      </Dialog>
    </>
  );
};
export const Sizes = () => {
  const [size, setSize] = useState<"sm" | "md" | "lg" | null>(null);
  return (
    <div style={{ display: "flex", gap: 12 }}>
      {(["sm", "md", "lg"] as const).map((s) => (
        <Button key={s} variant="secondary" onClick={() => setSize(s)}>{s}</Button>
      ))}
      <Dialog open={size !== null} onClose={() => setSize(null)} title={`Size ${size ?? ""}`} size={size ?? "md"}>
        <p>Dialog body.</p>
      </Dialog>
    </div>
  );
};
