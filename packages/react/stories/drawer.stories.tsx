import { useState } from "react";
import { Button, Drawer, DrawerClose, DrawerContent, DrawerTrigger } from "../src/index.js";
export default { title: "Components/Drawer", component: Drawer };
export const Default = () => (
  <Drawer>
    <DrawerTrigger>Actions</DrawerTrigger>
    <DrawerContent title="Actions" description="The handle is visual only — no swipe-to-dismiss yet."
      footer={<DrawerClose>Cancel</DrawerClose>}>
      <div style={{ display: "grid", gap: 8 }}>
        <Button variant="secondary">Share</Button>
        <Button variant="secondary">Duplicate</Button>
        <Button variant="danger">Delete</Button>
      </div>
    </DrawerContent>
  </Drawer>
);
export const Sides = () => {
  const [side, setSide] = useState<"top" | "bottom" | "left" | "right" | null>(null);
  return (
    <div style={{ display: "flex", gap: 12 }}>
      {(["bottom", "top", "left", "right"] as const).map((s) => (
        <Button key={s} variant="secondary" onClick={() => setSide(s)}>{s}</Button>
      ))}
      <Drawer open={side !== null} onOpenChange={(open) => { if (!open) setSide(null); }} side={side ?? "bottom"}>
        <DrawerContent title={`Drawer from the ${side ?? "bottom"}`} footer={<DrawerClose>Close</DrawerClose>}>
          <p>Modal panel; Escape, overlay or close button dismisses.</p>
        </DrawerContent>
      </Drawer>
    </div>
  );
};
