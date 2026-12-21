import { Tooltip, TooltipContent, TooltipTrigger } from "../src/index.js";
export default { title: "Components/Tooltip", component: Tooltip };
export const Default = () => (
  <div style={{ padding: 64 }}>
    <Tooltip>
      <TooltipTrigger aria-label="Save">Save</TooltipTrigger>
      <TooltipContent>Save changes (hover or Tab to me, Escape hides)</TooltipContent>
    </Tooltip>
  </div>
);
export const Sides = () => (
  <div style={{ display: "flex", gap: 48, padding: 96 }}>
    {(["top", "bottom", "left", "right"] as const).map((side) => (
      <Tooltip key={side} side={side} defaultOpen={side === "top"} openDelay={0}>
        <TooltipTrigger>{side}</TooltipTrigger>
        <TooltipContent>Hint on the {side}</TooltipContent>
      </Tooltip>
    ))}
  </div>
);
export const NoDelay = () => (
  <Tooltip openDelay={0} closeDelay={200}>
    <TooltipTrigger aria-label="Delete">×</TooltipTrigger>
    <TooltipContent>Delete — icon-only triggers still need aria-label</TooltipContent>
  </Tooltip>
);
export const Disabled = () => (
  <Tooltip disabled>
    <TooltipTrigger>Save (disabled)</TooltipTrigger>
    <TooltipContent>Never shows while disabled.</TooltipContent>
  </Tooltip>
);
