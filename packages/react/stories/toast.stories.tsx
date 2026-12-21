import { useState } from "react";
import { Toast, ToastProvider, ToastViewport, useToast } from "../src/index.js";
export default { title: "Components/Toast", component: Toast };
const Controls = () => {
  const { toast, queuedCount } = useToast();
  const [undone, setUndone] = useState(0);
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <button type="button" onClick={() => toast({ title: "Project saved", variant: "success" })}>
        Success toast
      </button>
      <button type="button" onClick={() => toast({
        title: "Message deleted", actionLabel: "Undo", duration: 8000,
        onAction: () => setUndone(undone + 1),
      })}>Undo toast</button>
      <button type="button" onClick={() => toast({
        title: "Upload failed", description: "Check your connection and retry.",
        variant: "danger", duration: 0,
      })}>Persistent danger</button>
      <button type="button" onClick={() => {
        for (let i = 1; i <= 6; i += 1) toast({ title: `Burst ${i} of 6` });
      }}>Burst of 6 (queue)</button>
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
