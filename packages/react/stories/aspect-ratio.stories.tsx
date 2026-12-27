import { AspectRatio } from "../src/index.js";
export default { title: "Components/AspectRatio", component: AspectRatio };
const fill = (label: string) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "var(--sb-surface-raised)", color: "var(--sb-muted)", border: "1px solid var(--sb-border)" }}>{label}</div>
);
export const Default = () => (
  <div style={{ maxWidth: 480 }}><AspectRatio>{fill("16 / 9 — space reserved before media loads")}</AspectRatio></div>
);
export const Ratios = () => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, maxWidth: 720 }}>
    <AspectRatio ratio={16 / 9}>{fill("16/9")}</AspectRatio>
    <AspectRatio ratio={4 / 3}>{fill("4/3")}</AspectRatio>
    <AspectRatio ratio={1}>{fill("1/1")}</AspectRatio>
    <AspectRatio ratio={3 / 4}>{fill("3/4")}</AspectRatio>
    <AspectRatio ratio={21 / 9}>{fill("21/9")}</AspectRatio>
  </div>
);
export const Media = () => (
  <div style={{ maxWidth: 480 }}>
    <AspectRatio ratio={16 / 9}>
      <div role="img" aria-label="Placeholder landscape photograph" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "var(--sb-accent)", color: "var(--sb-on-accent)" }}>
        Media fills the reserved box
      </div>
    </AspectRatio>
  </div>
);
