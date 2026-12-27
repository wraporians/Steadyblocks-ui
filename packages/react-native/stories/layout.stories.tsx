import { Text, View } from "react-native";
import {
  AspectRatio, Breadcrumb, Button, ButtonGroup, ButtonGroupSeparator, Kbd, KbdGroup,
  Toggle, Typography, SteadyblocksProvider,
} from "../src/index.js";

export default { title: "Components/Layout" };
export const All = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Settings", href: "/settings" },
          { label: "Billing", current: true },
        ]}
        onNavigate={() => {}}
      />
      <Typography variant="h2">Layout primitives</Typography>
      <Typography variant="lead">Aspect ratio, breadcrumb, button group, keyboard keys and type scale.</Typography>
      <AspectRatio ratio={16 / 9}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text>16 / 9 media box</Text>
        </View>
      </AspectRatio>
      <ButtonGroup label="Document actions">
        <Button variant="secondary">Save</Button>
        <Button variant="secondary">Share</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Export</Button>
      </ButtonGroup>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Typography>Shortcut</Typography>
        <KbdGroup>
          <Kbd accessibilityLabel="Command">⌘</Kbd>
          <Text>+</Text>
          <Kbd>K</Kbd>
        </KbdGroup>
      </View>
      <Typography variant="muted">Muted supporting text, still AA contrast.</Typography>
      <Typography variant="code">import {"{ Breadcrumb }"} from "@steadyblocks/react-native"</Typography>
    </View>
  </SteadyblocksProvider>
);
export const States = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Breadcrumb
        maxItems={4}
        items={[
          { label: "Home", href: "/" }, { label: "Projects", href: "/projects" },
          { label: "Steadyblocks", href: "/projects/steadyblocks" },
          { label: "Settings", href: "/projects/steadyblocks/settings" },
          { label: "Billing", href: "/projects/steadyblocks/settings/billing" },
          { label: "Invoices", current: true },
        ]}
        onNavigate={() => {}}
      />
      <ButtonGroup label="Text alignment">
        <Toggle variant="outline" defaultPressed>Left</Toggle>
        <Toggle variant="outline">Center</Toggle>
        <Toggle variant="outline">Right</Toggle>
      </ButtonGroup>
      <ButtonGroup label="View options" orientation="vertical">
        <Button variant="secondary">List</Button>
        <Button variant="secondary">Grid</Button>
        <Button variant="secondary" disabled>Map (disabled)</Button>
      </ButtonGroup>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Kbd size="sm">Esc</Kbd>
        <Kbd>Enter</Kbd>
        <Kbd size="lg">Space</Kbd>
      </View>
      <Typography variant="h1">Heading 1</Typography>
      <Typography variant="h3">Heading 3</Typography>
      <Typography>Body text with comfortable leading on native.</Typography>
      <Typography variant="small">Small caption text.</Typography>
      <AspectRatio ratio={1}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text>1 / 1</Text>
        </View>
      </AspectRatio>
    </View>
  </SteadyblocksProvider>
);
export const Dark = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark">
    <View style={{ padding: 16, gap: 16 }}>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Profile", current: true }]} onNavigate={() => {}} />
      <Typography variant="h2">Dark palette</Typography>
      <Typography variant="muted">Layout primitives follow the provider palette and mode.</Typography>
      <ButtonGroup label="History">
        <Button variant="secondary">Undo</Button>
        <Button variant="secondary">Redo</Button>
      </ButtonGroup>
      <Kbd>Ctrl</Kbd>
    </View>
  </SteadyblocksProvider>
);
