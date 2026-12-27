import { View } from "react-native";
import {
  Button, Drawer, DrawerClose, DrawerContent, DrawerTrigger,
  HoverCard, HoverCardContent, HoverCardTrigger,
  Popover, PopoverClose, PopoverContent, PopoverTrigger,
  Sheet, SheetClose, SheetContent, SheetTrigger,
  Tooltip, TooltipContent, TooltipTrigger, SteadyblocksProvider,
} from "../src/index.js";

export default { title: "Components/Overlay" };
export const All = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Popover>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent title="Filters" footer={<PopoverClose>Done</PopoverClose>}>
          Press toggles; backdrop press or Android back closes.
        </PopoverContent>
      </Popover>
      <Tooltip>
        <TooltipTrigger hint="Save changes">Save</TooltipTrigger>
        <TooltipContent>Save changes</TooltipContent>
      </Tooltip>
      <HoverCard>
        <HoverCardTrigger>@suraj</HoverCardTrigger>
        <HoverCardContent title="Suraj Sanwal">
          Senior Experience Engineer — press toggles the preview (no hover on native).
        </HoverCardContent>
      </HoverCard>
      <Sheet side="right">
        <SheetTrigger>Open filters</SheetTrigger>
        <SheetContent title="Filters" description="Modal edge panel."
          footer={<SheetClose>Apply filters</SheetClose>}>
          Filter controls live here.
        </SheetContent>
      </Sheet>
      <Drawer>
        <DrawerTrigger>Actions</DrawerTrigger>
        <DrawerContent title="Actions" description="Handle is visual only — no swipe-to-dismiss yet."
          footer={<DrawerClose>Cancel</DrawerClose>}>
          <View style={{ gap: 8 }}>
            <Button variant="secondary">Share</Button>
            <Button variant="danger">Delete</Button>
          </View>
        </DrawerContent>
      </Drawer>
    </View>
  </SteadyblocksProvider>
);
export const States = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Popover disabled>
        <PopoverTrigger>Filters (disabled)</PopoverTrigger>
        <PopoverContent title="Filters">Never opens while disabled.</PopoverContent>
      </Popover>
      <Sheet side="left">
        <SheetTrigger>Left sheet</SheetTrigger>
        <SheetContent title="Left sheet" footer={<SheetClose>Close</SheetClose>}>Anchored left.</SheetContent>
      </Sheet>
      <Sheet side="bottom">
        <SheetTrigger>Bottom sheet</SheetTrigger>
        <SheetContent title="Bottom sheet" footer={<SheetClose>Close</SheetClose>}>Anchored bottom.</SheetContent>
      </Sheet>
      <Drawer side="top">
        <DrawerTrigger>Top drawer</DrawerTrigger>
        <DrawerContent title="Top drawer" footer={<DrawerClose>Close</DrawerClose>}>Anchored top.</DrawerContent>
      </Drawer>
    </View>
  </SteadyblocksProvider>
);
export const Dark = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark">
    <View style={{ padding: 16, gap: 16 }}>
      <Popover>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent title="Filters" footer={<PopoverClose>Done</PopoverClose>}>Dark panel.</PopoverContent>
      </Popover>
      <Drawer>
        <DrawerTrigger>Actions</DrawerTrigger>
        <DrawerContent title="Actions" footer={<DrawerClose>Cancel</DrawerClose>}>Dark drawer.</DrawerContent>
      </Drawer>
    </View>
  </SteadyblocksProvider>
);
