import { useState } from "react";
import { DirectionProvider, Item, ItemGroup, Marker, useDirection } from "../src/index.js";
import type { DirectionValue } from "@steadyblocks/core";
export default { title: "Components/Direction", component: DirectionProvider };
const Readout = () => {
  const { dir, isRTL } = useDirection();
  return <p>useDirection: dir={dir}, isRTL={String(isRTL)}</p>;
};
export const Toggle = () => {
  const [dir, setDir] = useState<DirectionValue>("ltr");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <button type="button" onClick={() => setDir(dir === "ltr" ? "rtl" : "ltr")}>
        Switch to {dir === "ltr" ? "rtl" : "ltr"}
      </button>
      <DirectionProvider dir={dir} lang={dir === "rtl" ? "ar" : "en"}>
        <Readout />
        <ItemGroup label="Projects">
          <Item variant="outline" title="Steadyblocks" description="Logical start/end flip with dir" href="#steadyblocks" />
        </ItemGroup>
        <p>Status <Marker variant="success" label="Saved" /></p>
      </DirectionProvider>
    </div>
  );
};
export const NestedQuote = () => (
  <div>
    <p>Embedded opposite-direction content keeps its own dir and lang:</p>
    <DirectionProvider dir="rtl" lang="ar"><p>مرحبا بالعالم</p></DirectionProvider>
  </div>
);
