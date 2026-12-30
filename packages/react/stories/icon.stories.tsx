import { useState } from "react";
import { HomeIcon, Icon, Input } from "../src/index.js";
import { iconNames } from "@steadyblocks/core";
export default { title: "Components/Icon", component: Icon };

export const Configurable = () => (
  <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
    <HomeIcon size="sm" />
    <HomeIcon />
    <HomeIcon size="lg" strokeWidth={1.5} />
    <Icon name="settings" size={32} strokeWidth={2.5} color="var(--sb-accent)" />
    <Icon name="arrow-right" rotate={45} />
    <Icon name="arrow-right" flipHorizontal />
    <Icon paths={["M4 18 L12 6 L20 18"]} label="Custom peak" size="lg" />
    <span>Decorative by default; label only when the icon alone carries meaning.</span>
  </div>
);

export const Catalogue = () => {
  const [query, setQuery] = useState("");
  const matches = iconNames.filter((name) =>
    name.includes(query.trim().toLowerCase()));
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Input label="Search 200 icons" value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Try arrow, chart, user…" />
      <p>{matches.length} of 200 icons. Import one as its own component
        (for example HomeIcon) so the rest tree-shake away.</p>
      <div style={{ display: "grid", gap: 4,
        gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))" }}>
        {matches.map((name) => (
          <figure key={name} style={{ margin: 0, display: "grid", gap: 6,
            gridTemplateRows: "32px 30px", justifyItems: "center",
            alignItems: "center", alignContent: "center", height: 84,
            boxSizing: "border-box", padding: 8, textAlign: "center" }}>
            <Icon name={name} size="lg" />
            <figcaption style={{ fontSize: 12, height: 30, lineHeight: 1.25, textAlign: "center", overflowWrap: "anywhere", display: "flex", alignItems: "flex-start", justifyContent: "center" }}>{name}</figcaption>
          </figure>
        ))}
      </div>
      {matches.length === 0 ? <p>No icon matches “{query}”.</p> : null}
    </div>
  );
};
