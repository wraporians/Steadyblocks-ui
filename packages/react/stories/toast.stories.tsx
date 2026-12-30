import { useState } from "react";
import { Button, Toast, ToastProvider, ToastViewport, useToast } from "../src/index.js";
export default { title: "Components/Toast", component: Toast };
const Controls = () => {
  const { toast, queuedCount } = useToast();
  const [undone, setUndone] = useState(0);
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <Button onClick={() => toast({ title: "Logged in", description: "Welcome back.", variant: "success" })}>
        Success
      </Button>
      <Button variant="secondary" onClick={() => toast({ title: "Profile updated", variant: "info" })}>
        Info
      </Button>
      <Button variant="secondary" onClick={() => toast({
        title: "Storage almost full", description: "Free up space to keep syncing.",
        variant: "warning",
      })}>Warning</Button>
      <Button variant="danger" onClick={() => toast({
        title: "Upload failed", description: "Check your connection and retry.",
        variant: "danger", duration: 0,
      })}>Persistent danger</Button>
      <Button variant="ghost" onClick={() => toast({
        title: "Message deleted", actionLabel: "Undo", duration: 8000,
        onAction: () => setUndone((n) => n + 1),
      })}>Undo action</Button>
      <Button variant="ghost" onClick={() => {
        for (let i = 1; i <= 6; i += 1) toast({ title: `Burst ${i} of 6` });
      }}>Burst of 6 (queue)</Button>
      <span>Queued: {queuedCount} · Undone: {undone} · hover/focus pauses the timer.</span>
    </div>
  );
};
export const ProviderQueue = () => (
  <ToastProvider position="bottom-end" maxToasts={3}>
    <Controls />
  </ToastProvider>
);
export const ManualStack = () => {
  const [visible, setVisible] = useState(true);
  return (
    <ToastViewport label="Notifications" position="top-end">
      {visible ? (
        <Toast title="Export ready" description="report.pdf is ready to download."
          variant="info" duration={0} onDismiss={() => setVisible(false)} />
      ) : <p>Dismissed.</p>}
    </ToastViewport>
  );
};
