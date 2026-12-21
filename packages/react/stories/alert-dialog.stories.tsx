import { useState } from "react";
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "../src/index.js";
export default { title: "Components/AlertDialog", component: AlertDialog };
export const Destructive = () => {
  const [result, setResult] = useState("none");
  return (
    <div>
      <AlertDialog>
        <AlertDialogTrigger>Delete project</AlertDialogTrigger>
        <AlertDialogContent
          title="Delete this project?"
          description="This permanently deletes the project, its files and its history. This cannot be undone."
          confirmLabel="Delete project" variant="destructive"
          onConfirm={() => setResult("deleted")} onCancel={() => setResult("cancelled")} />
      </AlertDialog>
      <p>Result: {result} · Cancel is focused first; Escape cancels; backdrop does not dismiss.</p>
    </div>
  );
};
export const Default = () => (
  <AlertDialog>
    <AlertDialogTrigger>Publish release</AlertDialogTrigger>
    <AlertDialogContent
      title="Publish this release?"
      description="Everyone with the link will see the new version immediately."
      confirmLabel="Publish release" cancelLabel="Not yet" />
  </AlertDialog>
);
export const Sizes = () => (
  <div style={{ display: "flex", gap: 8 }}>
    {(["sm", "md", "lg"] as const).map((size) => (
      <AlertDialog key={size}>
        <AlertDialogTrigger>{size}</AlertDialogTrigger>
        <AlertDialogContent size={size} title={`Size ${size}`}
          description="The dialog width follows the size prop."
          confirmLabel="Keep size" />
      </AlertDialog>
    ))}
  </div>
);
export const Controlled = () => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger>Discard draft</AlertDialogTrigger>
        <AlertDialogContent title="Discard this draft?"
          description="Unsaved changes will be lost."
          confirmLabel="Discard draft" variant="destructive" />
      </AlertDialog>
      <p>Open: {String(open)}</p>
    </div>
  );
};
export const Disabled = () => (
  <AlertDialog disabled>
    <AlertDialogTrigger>Delete (disabled)</AlertDialogTrigger>
    <AlertDialogContent title="Delete?" description="Disabled trigger never opens."
      confirmLabel="Delete" variant="destructive" />
  </AlertDialog>
);
