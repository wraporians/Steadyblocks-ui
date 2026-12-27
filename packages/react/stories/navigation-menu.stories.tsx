import { useState } from "react";
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink,
  NavigationMenuList, NavigationMenuTrigger,
} from "../src/index.js";
export default { title: "Components/NavigationMenu", component: NavigationMenu };
export const Default = () => (
  <div style={{ minHeight: 220 }}>
    <NavigationMenu label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul>
              <li><NavigationMenuLink href="#steadyblocks" active>Steadyblocks (current)</NavigationMenuLink></li>
              <li><NavigationMenuLink href="#orbit">Orbit Forge</NavigationMenuLink></li>
              <li><NavigationMenuLink href="#threus">Threus</NavigationMenuLink></li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="company">
          <NavigationMenuTrigger>Company</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul>
              <li><NavigationMenuLink href="#about">About</NavigationMenuLink></li>
              <li><NavigationMenuLink href="#contact">Contact</NavigationMenuLink></li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#docs">Docs</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
    <p>Links stay links; Escape closes a panel and returns focus to its trigger.</p>
  </div>
);
export const Vertical = () => (
  <NavigationMenu label="Sidebar" orientation="vertical">
    <NavigationMenuList>
      <NavigationMenuItem value="products">
        <NavigationMenuTrigger>Products</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul><li><NavigationMenuLink href="#steadyblocks" active>Steadyblocks</NavigationMenuLink></li></ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="#docs">Docs</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);
export const Controlled = () => {
  const [open, setOpen] = useState<string | null>("products");
  return (
    <div style={{ minHeight: 200 }}>
      <NavigationMenu label="Main" value={open} onValueChange={setOpen}>
        <NavigationMenuList>
          <NavigationMenuItem value="products">
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul><li><NavigationMenuLink href="#steadyblocks">Steadyblocks</NavigationMenuLink></li></ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <p>Open panel: {open ?? "none"}</p>
    </div>
  );
};
