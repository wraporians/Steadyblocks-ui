import { useState } from "react";
import { Text, View } from "react-native";
import {
  AlertDialog, AlertDialogContent, AlertDialogTrigger,
  ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuLabel,
  ContextMenuSeparator, ContextMenuTrigger,
  Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger,
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink,
  NavigationMenuList, NavigationMenuTrigger,
  ToggleGroup, ToggleGroupItem, SteadyblocksProvider,
} from "../src/index.js";

export default { title: "Components/Navigation" };
export const All = () => {
  const [last, setLast] = useState("none");
  const [align, setAlign] = useState("center");
  const [format, setFormat] = useState<string[]>(["bold"]);
  return (
    <SteadyblocksProvider>
      <View style={{ padding: 16, gap: 16 }}>
        <AlertDialog>
          <AlertDialogTrigger>Delete project</AlertDialogTrigger>
          <AlertDialogContent
            title="Delete this project?"
            description="This permanently deletes the project and cannot be undone."
            confirmLabel="Delete project" variant="destructive"
            onConfirm={() => setLast("deleted")} onCancel={() => setLast("cancelled")} />
        </AlertDialog>
        <ContextMenu label="Project actions">
          <ContextMenuTrigger>Long-press this project card for actions</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuLabel>Project</ContextMenuLabel>
            <ContextMenuItem onSelect={() => setLast("Rename")}>Rename</ContextMenuItem>
            <ContextMenuItem disabled>Archive (locked)</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive" onSelect={() => setLast("Delete")}>
              Delete project
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <Menubar label="Project commands">
          <MenubarMenu value="file">
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent title="File">
              <MenubarItem onSelect={() => setLast("New")}>New</MenubarItem>
              <MenubarItem variant="destructive" onSelect={() => setLast("Delete")}>
                Delete project
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="edit">
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent title="Edit">
              <MenubarItem onSelect={() => setLast("Undo")}>Undo</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <NavigationMenu label="Main">
          <NavigationMenuList>
            <NavigationMenuItem value="products">
              <NavigationMenuTrigger>Products</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink active onPress={() => setLast("Steadyblocks")}>
                  Steadyblocks (current)
                </NavigationMenuLink>
                <NavigationMenuLink onPress={() => setLast("Orbit")}>
                  Orbit Forge
                </NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink onPress={() => setLast("Docs")}>Docs</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <ToggleGroup label="Text alignment" value={align} onValueChange={setAlign}>
          <ToggleGroupItem value="left">Left</ToggleGroupItem>
          <ToggleGroupItem value="center">Center</ToggleGroupItem>
          <ToggleGroupItem value="right">Right</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup label="Formatting" type="multiple" value={format}
          onValueChange={setFormat} variant="outline">
          <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
          <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
          <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
        </ToggleGroup>
        <Text>Last: {last} · Align: {align || "none"} · Format: {format.join(", ") || "none"}</Text>
      </View>
    </SteadyblocksProvider>
  );
};
