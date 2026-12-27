import { HoverCard, HoverCardContent, HoverCardTrigger } from "../src/index.js";
export default { title: "Components/HoverCard", component: HoverCard };
export const Default = () => (
  <p style={{ padding: 64 }}>
    Built by{" "}
    <HoverCard>
      <HoverCardTrigger href="https://example.com/people/suraj">@suraj</HoverCardTrigger>
      <HoverCardContent>
        <strong>Suraj Sanwal</strong>
        <p>Senior Experience Engineer — React, Next.js, React Native, GenAI. Hover or focus, then Tab into the card; Escape returns focus.</p>
        <a href="https://example.com/people/suraj">View profile</a>
      </HoverCardContent>
    </HoverCard>{" "}
    — the link works without the card.
  </p>
);
export const Sides = () => (
  <div style={{ display: "flex", gap: 48, padding: 96 }}>
    {(["top", "bottom", "left", "right"] as const).map((side) => (
      <HoverCard key={side} side={side} defaultOpen={side === "bottom"} openDelay={0}>
        <HoverCardTrigger href="https://example.com">{side}</HoverCardTrigger>
        <HoverCardContent>Preview anchored {side}.</HoverCardContent>
      </HoverCard>
    ))}
  </div>
);
export const ButtonTrigger = () => (
  <HoverCard openDelay={0}>
    <HoverCardTrigger>Preview repository</HoverCardTrigger>
    <HoverCardContent>Steadyblocks — agent-ready UI components, 30 of 66 implemented.</HoverCardContent>
  </HoverCard>
);
