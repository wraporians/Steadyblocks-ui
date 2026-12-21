import { useState } from "react";
import {
  Menubar, MenubarContent, MenubarItem, MenubarLabel, MenubarMenu,
  MenubarSeparator, MenubarShortcut, MenubarTrigger,
} from "../src/index.js";
export default { title: "Components/Menubar", component: Menubar };
export const Default = () => {
  const [last, setLast] = useState("none");
  const pick = (name: string) => () => setLast(name);
  return (
    <div>
      <Menubar label="Project commands">
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onSelect={pick("New")}>New<MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
            <MenubarItem onSelect={pick("Open")}>Open…</MenubarItem>
            <MenubarSeparator />
            <MenubarItem variant="destructive" onSelect={pick("Delete")}>Delete project</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="edit">
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarLabel>History</MenubarLabel>
            <MenubarItem onSelect={pick("Undo")}>Undo</MenubarItem>
            <MenubarItem disabled>Redo (nothing to redo)</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="view">
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onSelect={pick("Zoom in")}>Zoom in</MenubarItem>
            <MenubarItem onSelect={pick("Zoom out")}>Zoom out</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <p>Last command: {last} · Tab in once, ArrowLeft/Right between menus, ArrowDown opens.</p>
    </div>
  );
};
export const Sizes = () => (
  <div style={{ display: "grid", gap: 12 }}>
    {(["sm", "md", "lg"] as const).map((size) => (
      <Menubar key={size} label={`Commands ${size}`} size={size}>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent><MenubarItem>New</MenubarItem></MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="edit">
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent><MenubarItem>Undo</MenubarItem></MenubarContent>
        </MenubarMenu>
      </Menubar>
    ))}
  </div>
);
