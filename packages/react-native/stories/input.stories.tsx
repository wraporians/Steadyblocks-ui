import { View } from "react-native";
import { Input, WrapcraftProvider } from "../src/index.js";

export default { title: "Components/Input", component: Input };
const wrap = (node: React.ReactNode) => (
  <WrapcraftProvider><View style={{ gap: 16, padding: 16 }}>{node}</View></WrapcraftProvider>
);
export const Default = () => wrap(<Input label="Email" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />);
export const WithDescription = () => wrap(<Input label="Email" description="Work email only." required />);
export const WithError = () => wrap(<Input label="Email" error="Enter a valid email address." required />);
export const Disabled = () => wrap(<Input label="Email" disabled value="you@example.com" />);
export const DarkOcean = () => (
  <WrapcraftProvider palette="ocean-depth" mode="dark"><View style={{ padding: 16 }}><Input label="Email" error="Enter a valid email address." /></View></WrapcraftProvider>
);
