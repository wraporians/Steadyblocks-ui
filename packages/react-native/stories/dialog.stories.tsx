import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Dialog, SteadyblocksProvider } from "../src/index.js";
import type { DialogProps } from "../src/index.js";

export default { title: "Components/Dialog" };

function DialogDemo({ size, label }: { size?: DialogProps["size"]; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Button variant="danger" onPress={() => setOpen(true)}>{label}</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete project?"
        description="This cannot be undone."
        size={size}
        footer={(
          <>
            <Button variant="secondary" onPress={() => setOpen(false)}>Cancel</Button>
            <Button variant="danger" onPress={() => setOpen(false)}>Delete project</Button>
          </>
        )}
      >
        <Text>Body content. Android back, the backdrop, the close button and the
          accessibility-escape gesture all close this dialog.</Text>
      </Dialog>
    </View>
  );
}

export const All = () => (
  <SteadyblocksProvider>
    <View style={{ padding: 16, gap: 16 }}>
      <DialogDemo label="Delete project…" />
      <DialogDemo size="sm" label="Small dialog…" />
      <DialogDemo size="lg" label="Large dialog…" />
    </View>
  </SteadyblocksProvider>
);

export const DarkComfort = () => (
  <SteadyblocksProvider
    palette="ocean-depth"
    mode="dark"
    comfort={{ density: "spacious", motion: "reduced", textSize: "large" }}
  >
    <View style={{ padding: 16, gap: 16 }}>
      <DialogDemo label="Dark, spacious, reduced motion…" />
    </View>
  </SteadyblocksProvider>
);
