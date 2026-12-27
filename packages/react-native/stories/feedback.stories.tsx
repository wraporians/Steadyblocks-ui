import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
  DirectionProvider, Empty, Item, ItemGroup, Marker, ToastProvider,
  SteadyblocksProvider, useDirection, useToast,
} from "../src/index.js";
import type { DirectionValue } from "@steadyblocks/core";

// Storybook React Native (on-device / Expo) stories; see docs/react-native.md.
export default { title: "Components/Feedback" };

const DirectionReadout = () => {
  const { dir, isRTL } = useDirection();
  return <Text>useDirection: dir={dir}, isRTL={String(isRTL)}</Text>;
};

const ToastControls = () => {
  const { toast, queuedCount } = useToast();
  return (
    <View style={{ gap: 8 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Show success toast"
        onPress={() => toast({ title: "Project saved", variant: "success" })}
        style={{ minHeight: 44, justifyContent: "center" }}>
        <Text>Success toast</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Show burst of toasts"
        onPress={() => {
          for (let i = 1; i <= 6; i += 1) toast({ title: `Burst ${i} of 6` });
        }}
        style={{ minHeight: 44, justifyContent: "center" }}>
        <Text>Burst of 6 (queue)</Text>
      </Pressable>
      <Text>Queued: {queuedCount} · dismiss/action are ≥44dp Pressables.</Text>
    </View>
  );
};

export const Feedback = () => {
  const [dir, setDir] = useState<DirectionValue>("ltr");
  const [created, setCreated] = useState(0);
  return (
    <SteadyblocksProvider>
      <ToastProvider position="bottom-end" maxToasts={3}>
        <View style={{ padding: 16, gap: 16 }}>
          <Empty variant="outline" icon="○" title="No projects yet"
            description="Create your first project to get started."
            actionLabel="Create project" onAction={() => setCreated(created + 1)} />
          <Text>Created: {created}</Text>
          <ItemGroup label="Projects">
            <Item variant="outline" media="W" title="Steadyblocks"
              description="Agent-ready components" meta="Updated today"
              href="#steadyblocks" selected onPress={() => {}} />
            <Item variant="muted" title="Archived import"
              description="Read-only static row" />
          </ItemGroup>
          <Text>Invoice 1042 <Marker variant="warning" label="Overdue" /></Text>
          <Pressable accessibilityRole="button"
            accessibilityLabel={`Switch direction to ${dir === "ltr" ? "rtl" : "ltr"}`}
            onPress={() => setDir(dir === "ltr" ? "rtl" : "ltr")}
            style={{ minHeight: 44, justifyContent: "center" }}>
            <Text>Switch to {dir === "ltr" ? "rtl" : "ltr"}</Text>
          </Pressable>
          <DirectionProvider dir={dir}>
            <DirectionReadout />
            <ItemGroup label="Direction demo">
              <Item variant="outline" title="Steadyblocks"
                description="Start/end flip with direction" href="#steadyblocks"
                onPress={() => {}} />
            </ItemGroup>
          </DirectionProvider>
          <ToastControls />
          <Text>
            DirectionProvider never calls I18nManager.forceRTL — app startup owns that.
          </Text>
        </View>
      </ToastProvider>
    </SteadyblocksProvider>
  );
};
