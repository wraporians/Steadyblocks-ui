import { View } from "react-native";
import { Avatar, Badge, Progress, Separator, Skeleton, Spinner, WrapcraftProvider } from "../src/index.js";

export default { title: "Components/Display" };
export const All = () => (
  <WrapcraftProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Badge variant="success">Passed</Badge>
      <Avatar name="Suraj Sanwal" size="lg" />
      <Separator />
      <Skeleton variant="text" width={180} />
      <Spinner label="Loading projects" />
      <Progress label="Upload progress" value={40} />
      <Progress label="Loading" />
    </View>
  </WrapcraftProvider>
);
export const Dark = () => (
  <WrapcraftProvider palette="ocean-depth" mode="dark">
    <View style={{ padding: 16, gap: 16 }}>
      <Badge variant="warning">Pending</Badge>
      <Avatar name="Ada Lovelace" />
      <Progress label="Upload progress" value={72} />
    </View>
  </WrapcraftProvider>
);
