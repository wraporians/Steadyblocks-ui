import { View } from "react-native";
import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, SteadyblocksProvider } from "../src/index.js";

export default { title: "Components/Card", component: Card };
export const Elevated = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16 }}>
      <Card>
        <CardHeader><CardTitle>Comfort Sage</CardTitle><CardDescription>Softened dark theme.</CardDescription></CardHeader>
        <CardContent><CardDescription>4 curated palettes × light/dark.</CardDescription></CardContent>
        <CardFooter><Button>Use theme</Button></CardFooter>
      </Card>
    </View>
  </SteadyblocksProvider>
);
export const Outlined = () => (
  <SteadyblocksProvider><View style={{ padding: 16 }}><Card variant="outlined"><CardHeader><CardTitle>Outlined</CardTitle></CardHeader><CardContent><CardDescription>No shadow.</CardDescription></CardContent></Card></View></SteadyblocksProvider>
);
export const FlatDark = () => (
  <SteadyblocksProvider palette="ocean-depth" mode="dark"><View style={{ padding: 16 }}><Card variant="flat"><CardHeader><CardTitle>Flat, dark</CardTitle></CardHeader><CardContent><CardDescription>Surface background.</CardDescription></CardContent></Card></View></SteadyblocksProvider>
);
