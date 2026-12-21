import { useState } from "react";
import {
  ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuLabel,
  ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger,
} from "../src/index.js";
export default { title: "Components/ContextMenu", component: ContextMenu };
export const Default = () => {
  const [last, setLast] = useState("none");
  return (
    <div>
      <ContextMenu label="Project actions">
        <ContextMenuTrigger>
          Right-click, long-press, or focus + Shift+F10 on this project card.
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuLabel>Project</ContextMenuLabel>
          <ContextMenuItem onSelect={() => setLast("Rename")}>
            Rename<ContextMenuShortcut>⌘R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onSelect={() => setLast("Duplicate")}>Duplicate</ContextMenuItem>
          <ContextMenuItem disabled>Archive (locked)</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onSelect={() => setLast("Delete")}>
            Delete project
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p>Last action: {last} · Arrows/Home/End/type-ahead work; Escape returns focus.</p>
    </div>
  );
};
export const Controlled = () => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <ContextMenu label="File actions" open={open} onOpenChange={setOpen}>
        <ContextMenuTrigger>File row — right-click for actions</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Open</ContextMenuItem>
          <ContextMenuItem>Download</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p>Open: {String(open)}</p>
    </div>
  );
};
export const Disabled = () => (
  <ContextMenu label="Project actions" disabled>
    <ContextMenuTrigger>Context menu disabled for this region</ContextMenuTrigger>
    <ContextMenuContent><ContextMenuItem>Rename</ContextMenuItem></ContextMenuContent>
  </ContextMenu>
);
