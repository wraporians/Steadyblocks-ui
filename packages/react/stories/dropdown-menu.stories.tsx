import { useState } from "react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
} from "../src/index.js";
export default { title: "Components/DropdownMenu", component: DropdownMenu };
export const Default = () => (
  <DropdownMenu>
    <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuLabel>Project</DropdownMenuLabel>
      <DropdownMenuItem onSelect={() => undefined}>Rename<DropdownMenuShortcut>⌘R</DropdownMenuShortcut></DropdownMenuItem>
      <DropdownMenuItem>Duplicate</DropdownMenuItem>
      <DropdownMenuItem disabled>Archive (locked)</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive">Delete project</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
export const AlignEnd = () => (
  <div style={{ display: "flex", justifyContent: "flex-end" }}>
    <DropdownMenu align="end">
      <DropdownMenuTrigger>Account</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem>Settings</DropdownMenuItem>
        <DropdownMenuItem>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);
export const Disabled = () => (
  <DropdownMenu disabled>
    <DropdownMenuTrigger>Actions (disabled)</DropdownMenuTrigger>
    <DropdownMenuContent><DropdownMenuItem>Rename</DropdownMenuItem></DropdownMenuContent>
  </DropdownMenu>
);
export const Controlled = () => {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("none");
  return (
    <div>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => setLast("Rename")}>Rename</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setLast("Duplicate")}>Duplicate</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p>Open: {String(open)} · Last action: {last}</p>
    </div>
  );
};
