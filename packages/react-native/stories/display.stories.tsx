import { View } from "react-native";
import { Avatar, Badge, Progress, Separator, Skeleton, Spinner, SteadyblocksProvider } from "../src/index.js";

export default { title: "Components/Display" };
export const All = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <Badge variant="success">Passed</Badge>
      <Avatar name="Suraj Sanwal" size="lg" />
      <Separator />
      <Skeleton variant="text" width={180} />
      <Spinner label="Loading projects" />
      <Progress label="Upload progress" value={40} />
      <Progress label="Loading" />
    </View>
  </SteadyblocksProvider>
);
export const Dark = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark">
    <View style={{ padding: 16, gap: 16 }}>
      <Badge variant="warning">Pending</Badge>
      <Avatar name="Ada Lovelace" />
      <Progress label="Upload progress" value={72} />
    </View>
  </SteadyblocksProvider>
);
