import { useState } from "react";
import { Text, View } from "react-native";
import {
  Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace,
  SteadyblocksProvider,
} from "../src/index.js";

// Storybook React Native (on-device / Expo) stories; see docs/react-native.md.
export default { title: "Components/AgentChat" };
export const Conversation = () => {
  const [files, setFiles] = useState(["report.pdf"]);
  const [expanded, setExpanded] = useState<string[]>(["write"]);
  return (
    <SteadyblocksProvider>
      <View style={{ padding: 16, gap: 16 }}>
        <MessageScroller label="Support conversation" maxHeight={320}>
          <Message author="You" kind="user" time="10:42" status="read">
            <Bubble variant="user" position="first">Ship the agent/chat batch</Bubble>
          </Message>
          <Message author="You" kind="user">
            <Bubble variant="user" position="last">Attachment, Bubble, Message, MessageScroller, Trace</Bubble>
            <AttachmentList label="Attachments">
              {files.map((name) => (
                <Attachment key={name} name={name} sizeBytes={1536}
                  mimeType="application/pdf"
                  onRemove={() => setFiles(files.filter((f) => f !== name))} />
              ))}
              <Attachment name="broken.zip" status="error" />
            </AttachmentList>
          </Message>
          <Message author="Steadyblocks agent" status="streaming">
            <Bubble>Working on it — trace below.</Bubble>
          </Message>
        </MessageScroller>
        <Trace label="Agent trace — fix run" expandedIds={expanded}
          onExpandedChange={setExpanded}
          steps={[
            { id: "search", label: "Search docs", status: "succeeded", durationMs: 800 },
            { id: "write", label: "Write fix", status: "failed", durationMs: 1200,
              description: "Tests failed", detail: "AssertionError: expected registry 50" },
            { id: "retry", label: "Retry with fix", status: "running" },
          ]} />
        <Text>Remove, Latest and trace toggles are ≥44dp Pressables.</Text>
      </View>
    </SteadyblocksProvider>
  );
};
export const DarkOcean = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark">
    <View style={{ padding: 16, gap: 12 }}>
      <Message author="You" kind="user" status="delivered">
        <Bubble variant="user">Dark bubble</Bubble>
      </Message>
      <Message author="Agent">
        <Bubble>Assistant bubble</Bubble>
      </Message>
    </View>
  </SteadyblocksProvider>
);
