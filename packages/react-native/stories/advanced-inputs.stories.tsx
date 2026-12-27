import { useState } from "react";
import { Text, View } from "react-native";
import {
  Calendar, Carousel, Combobox, Command, Resizable, SteadyblocksProvider,
} from "../src/index.js";

// Storybook React Native (on-device / Expo) stories; see docs/react-native.md.
export default { title: "Components/AdvancedInputs" };

export const AdvancedInputs = () => {
  const [date, setDate] = useState("2026-12-21");
  const [framework, setFramework] = useState("");
  const [last, setLast] = useState("(none)");
  return (
    <SteadyblocksProvider>
      <View style={{ padding: 16, gap: 16 }}>
        <Calendar label="Choose a delivery date" value={date}
          onValueChange={setDate} disabledDates={["2026-12-25"]} />
        <Text>Date: {date}</Text>
        <Carousel label="Featured projects" items={[
          { id: "alpha", title: "Alpha", description: "First project." },
          { id: "beta", title: "Beta", description: "Second project." },
        ]} />
        <Combobox label="Framework" value={framework} onValueChange={setFramework}
          emptyText="No frameworks match" options={[
            { value: "react", label: "React" },
            { value: "vue", label: "Vue" },
            { value: "rn", label: "React Native" },
          ]} />
        <Command title="Command palette" triggerLabel="Open command palette"
          onSelect={(item) => setLast(item.label)} items={[
            { id: "new", label: "Create project", group: "Actions" },
            { id: "theme", label: "Toggle theme", group: "View" },
          ]} />
        <Text>Last command: {last}</Text>
        <Resizable label="Editor layout" panels={[
          { id: "side", label: "Sidebar", description: "Navigation.", defaultSize: 30, minSize: 15 },
          { id: "main", label: "Editor", description: "Main content.", defaultSize: 70 },
        ]} />
        <Text>
          Handles are adjustable Pressables: VoiceOver/TalkBack increment and
          decrement actions resize; drag also works.
        </Text>
      </View>
    </SteadyblocksProvider>
  );
};
