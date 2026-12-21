import { useState } from "react";
import { Button, Sheet, SheetClose, SheetContent, SheetTrigger } from "../src/index.js";
export default { title: "Components/Sheet", component: Sheet };
export const Default = () => (
  <Sheet>
    <SheetTrigger>Open filters</SheetTrigger>
    <SheetContent
      title="Filters"
      description="Tab cycles inside; Escape or the overlay closes and focus returns."
      footer={<SheetClose>Apply filters</SheetClose>}>
      <p>Filter controls live here.</p>
    </SheetContent>
  </Sheet>
);
export const Sides = () => {
  const [side, setSide] = useState<"top" | "bottom" | "left" | "right" | null>(null);
  return (
    <div style={{ display: "flex", gap: 12 }}>
      {(["top", "bottom", "left", "right"] as const).map((s) => (
        <Button key={s} variant="secondary" onClick={() => setSide(s)}>{s}</Button>
      ))}
      <Sheet open={side !== null} onOpenChange={(open) => { if (!open) setSide(null); }} side={side ?? "right"}>
        <SheetContent title={`Sheet from the ${side ?? "right"}`} footer={<SheetClose>Close</SheetClose>}>
          <p>Modal edge panel.</p>
        </SheetContent>
      </Sheet>
    </div>
  );
};
export const Controlled = () => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Edit profile</Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent title="Edit profile" description="Controlled sheet, no trigger part."
          footer={<><SheetClose>Cancel</SheetClose><Button onClick={() => setOpen(false)}>Save</Button></>}>
          <p>Form fields live here.</p>
        </SheetContent>
      </Sheet>
    </div>
  );
};
