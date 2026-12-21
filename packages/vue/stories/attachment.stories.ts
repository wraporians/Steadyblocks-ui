import { h, ref } from "vue";
import { Attachment, AttachmentList } from "../src/index.js";
export default { title: "Components/Attachment", component: Attachment };
export const States = () => {
  const files = ref(["report.pdf", "photo.png"]);
  return () => h("div", { style: "display:grid;gap:12px" }, [
    h(AttachmentList, { label: "Attachments" }, () => [
      ...files.value.map((name) => h(Attachment, {
        key: name, name, sizeBytes: 1536, mimeType: "application/pdf",
        href: `/files/${name}`, removable: true,
        onRemove: () => { files.value = files.value.filter((f) => f !== name); },
      })),
      h(Attachment, { name: "uploading.zip", status: "uploading", progress: 42 }),
      h(Attachment, { name: "broken.zip", status: "error" }),
    ]),
    h("p", null, "Remove buttons are labelled per file; status is text."),
  ]);
};
