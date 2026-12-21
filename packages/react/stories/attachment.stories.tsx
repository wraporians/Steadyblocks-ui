import { useState } from "react";
import { Attachment, AttachmentList } from "../src/index.js";
export default { title: "Components/Attachment", component: Attachment };
export const States = () => {
  const [files, setFiles] = useState(["report.pdf", "photo.png"]);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <AttachmentList label="Attachments">
        {files.map((name) => (
          <Attachment key={name} name={name} sizeBytes={1536}
            mimeType="application/pdf" href={`/files/${name}`} download
            onRemove={() => setFiles(files.filter((f) => f !== name))} />
        ))}
        <Attachment name="uploading.zip" sizeBytes={5242880}
          mimeType="application/zip" status="uploading" progress={42} />
        <Attachment name="broken.zip" status="error" />
        <Attachment name="sent.txt" sizeBytes={512} mimeType="text/plain" />
      </AttachmentList>
      <p>Remove buttons are labelled per file; error and uploading are text, not colour alone.</p>
    </div>
  );
};
export const DisabledRemove = () => (
  <Attachment name="locked.pdf" sizeBytes={2048} mimeType="application/pdf"
    disabled onRemove={() => {}} />
);
