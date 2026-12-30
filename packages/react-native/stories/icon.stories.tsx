import { ScrollView, Text, View } from "react-native";
import { HomeIcon, Icon, Sidebar, SteadyblocksProvider } from "../src/index.js";
import { iconNames } from "@steadyblocks/core";

// Storybook React Native (on-device / Expo) stories; see docs/react-native.md.
export default { title: "Components/Icon" };

export const IconCatalogue = () => (
  <SteadyblocksProvider>
    <ScrollView>
      <View style={{ padding: 16, gap: 16 }}>
        <Text>
          Icon: 200 stroke icons as rotated segment Views (no SVG
          dependency). Import HomeIcon-style individual exports to
          tree-shake; decorative by default, label for meaning.
        </Text>
        <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
          <HomeIcon size="sm" />
          <HomeIcon />
          <HomeIcon size="lg" strokeWidth={1.5} />
          <Icon name="settings" size={32} strokeWidth={2.5} />
          <Icon name="arrow-right" rotate={45} />
          <Icon name="arrow-right" flipHorizontal />
          <Icon paths={["M4 18 L12 6 L20 18"]} label="Custom peak" size="lg" />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
          {iconNames.slice(0, 40).map((name) => (
            <View key={name} style={{ alignItems: "center", justifyContent: "center", gap: 6, width: 80, height: 84, padding: 8 }}>
              <Icon name={name} size="lg" />
              <Text style={{ fontSize: 11, lineHeight: 14, height: 28, textAlign: "center" }}>{name}</Text>
            </View>
          ))}
        </View>
        <Text>First 40 of 200 shown on device; full searchable catalogue is in web Storybook.</Text>
        <Sidebar label="Primary" title="Steadyblocks" groups={[
          { id: "main", label: "Main", items: [
            { id: "home", label: "Home", current: true, icon: "home" },
            { id: "inbox", label: "Inbox", badge: "3", icon: "inbox" },
            { id: "settings", label: "Settings", icon: "settings" },
          ] },
        ]} />
      </View>
    </ScrollView>
  </SteadyblocksProvider>
);
