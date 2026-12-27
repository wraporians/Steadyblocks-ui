import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import {
  Chart, CodeBlock, DataTable, DatePicker, Questionnaire, Sidebar,
  SteadyblocksProvider,
} from "../src/index.js";

// Storybook React Native (on-device / Expo) stories; see docs/react-native.md.
export default { title: "Components/FinalComponents" };

export const FinalComponents = () => {
  const [date, setDate] = useState("2026-12-21");
  const [copied, setCopied] = useState("(not copied)");
  const [answers, setAnswers] = useState("(not submitted)");
  return (
    <SteadyblocksProvider>
      <ScrollView>
        <View style={{ padding: 16, gap: 16 }}>
          <Chart title="Signups by week" unit="signups" data={[
            { label: "Week 1", value: 42 },
            { label: "Week 2", value: 67 },
          ]} />
          <CodeBlock title="install.ts" language="ts"
            code={'import { Button } from "@steadyblocks/react-native";'}
            onCopy={() => setCopied("App clipboard callback fired.")} />
          <Text>{copied}</Text>
          <DataTable label="Projects" searchable selectable pageSize={2}
            columns={[
              { key: "name", label: "Name", sortable: true },
              { key: "stars", label: "Stars", sortable: true },
            ]}
            rows={[
              { id: "a", cells: { name: "Alpha", stars: 42 } },
              { id: "b", cells: { name: "Beta", stars: 67 } },
              { id: "c", cells: { name: "Gamma", stars: 12 } },
            ]} />
          <DatePicker label="Delivery date" value={date} onValueChange={setDate}
            disabledDates={["2026-12-25"]} required />
          <Questionnaire title="Onboarding questions"
            onSubmit={(next) => setAnswers(JSON.stringify(next))}
            questions={[
              { id: "role", label: "Your role?", type: "single", required: true,
                options: [
                  { value: "dev", label: "Developer" },
                  { value: "pm", label: "Product manager" },
                ] },
              { id: "notes", label: "Anything else?", type: "text" },
            ]} />
          <Text>{answers}</Text>
          <Sidebar label="Primary" title="Steadyblocks" groups={[
            { id: "main", label: "Main", items: [
              { id: "home", label: "Home", href: "/", current: true },
              { id: "inbox", label: "Inbox", href: "/inbox", badge: "3" },
              { id: "settings", label: "Settings" },
            ] },
          ]} />
          <Text>
            All Pressables are at least 44dp; Chart values, DataTable selection
            and Sidebar current state are text, never colour alone.
          </Text>
        </View>
      </ScrollView>
    </SteadyblocksProvider>
  );
};
