import { defineComponent, h, ref } from "vue";
import { CodeBlock } from "../src/index.js";
export default { title: "Components/CodeBlock", component: CodeBlock };
export const WithCopy = () => defineComponent({
  setup() {
    const copied = ref("");
    return () => h("div", null, [
      h(CodeBlock, {
        title: "install.ts", language: "ts", showLineNumbers: true,
        onCopy: () => { copied.value = "Copy callback fired."; },
        code: 'import { Button } from "@steadyblocks/vue";',
      }),
      h("p", null, copied.value || "Copy announces Copied/failed in a live region."),
    ]);
  },
});
export const PlainShell = () => h(CodeBlock,
  { language: "sh", code: "pnpm add @steadyblocks/vue @steadyblocks/tokens" });
