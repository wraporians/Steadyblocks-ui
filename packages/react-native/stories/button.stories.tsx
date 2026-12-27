import { View } from "react-native";
import { Button, SteadyblocksProvider } from "../src/index.js";

// Storybook React Native (on-device / Expo) stories; see docs/react-native.md.
export default { title: "Components/Button", component: Button };
const wrap = (node: React.ReactNode) => (
  <SteadyblocksProvider><View style={{ gap: 12, padding: 16 }}>{node}</View></SteadyblocksProvider>
);
export const Primary = () => wrap(<Button onPress={() => {}}>Save changes</Button>);
export const Secondary = () => wrap(<Button variant="secondary">Cancel</Button>);
export const Ghost = () => wrap(<Button variant="ghost">Learn more</Button>);
export const Danger = () => wrap(<Button variant="danger">Delete</Button>);
export const Sizes = () => wrap(<><Button size="sm">Small</Button><Button>Medium</Button><Button size="lg">Large</Button></>);
export const Loading = () => wrap(<Button loading>Saving</Button>);
export const Disabled = () => wrap(<Button disabled>Unavailable</Button>);
export const DarkOcean = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark"><View style={{ gap: 12, padding: 16 }}><Button>Save changes</Button></View></SteadyblocksProvider>
);
