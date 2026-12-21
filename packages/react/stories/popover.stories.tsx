import { useState } from "react";
import { Button, Popover, PopoverClose, PopoverContent, PopoverTrigger } from "../src/index.js";
export default { title: "Components/Popover", component: Popover };
export const Default = () => (
  <Popover>
    <PopoverTrigger>Filters</PopoverTrigger>
    <PopoverContent>
      <p>Escape or a click outside closes; focus returns to the trigger.</p>
      <PopoverClose>Done</PopoverClose>
    </PopoverContent>
  </Popover>
);
export const Sides = () => (
  <div style={{ display: "flex", gap: 48, padding: 96 }}>
    {(["top", "bottom", "left", "right"] as const).map((side) => (
      <Popover key={side} side={side} defaultOpen={side === "bottom"}>
        <PopoverTrigger>{side}</PopoverTrigger>
        <PopoverContent>Anchored {side}, non-modal.</PopoverContent>
      </Popover>
    ))}
  </div>
);
export const Controlled = () => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Popover open={open} onOpenChange={setOpen} align="start">
        <PopoverTrigger>Share options</PopoverTrigger>
        <PopoverContent>
          <Button variant="secondary" onClick={() => setOpen(false)}>Copy link</Button>
        </PopoverContent>
      </Popover>
      <p>Open: {String(open)}</p>
    </div>
  );
};
export const Disabled = () => (
  <Popover disabled>
    <PopoverTrigger>Filters (disabled)</PopoverTrigger>
    <PopoverContent>Never opens while disabled.</PopoverContent>
  </Popover>
);
