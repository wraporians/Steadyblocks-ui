import { ScrollArea } from "../src/index.js";
const notes = Array.from({ length: 12 }, (_, i) => `Release note ${i + 1}: component batch progress and fixes.`);
export default { title: "Components/ScrollArea", component: ScrollArea };
export const Default = () => (
  <ScrollArea label="Release notes" maxHeight={220}>
    {notes.map((note) => <p key={note}>{note}</p>)}
  </ScrollArea>
);
export const Horizontal = () => (
  <ScrollArea label="Gallery" orientation="horizontal" maxWidth={420}>
    <div style={{ display: "flex", gap: 12, width: 900 }}>
      {notes.slice(0, 6).map((note) => (
        <div key={note} style={{ flex: "0 0 180px" }}>{note}</div>
      ))}
    </div>
  </ScrollArea>
);
export const Both = () => (
  <ScrollArea label="Wide report" orientation="both" maxHeight={200} maxWidth={420}>
    <div style={{ width: 900 }}>
      {notes.map((note) => <p key={note}>{note} — with a long line that needs horizontal scrolling too.</p>)}
    </div>
  </ScrollArea>
);
export const WithInteractiveChildren = () => (
  <ScrollArea label="Actions list" maxHeight={200}>
    {notes.slice(0, 8).map((note) => (
      <p key={note}>{note} <button type="button">Open</button></p>
    ))}
  </ScrollArea>
);
