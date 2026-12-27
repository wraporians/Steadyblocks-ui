import { useState } from "react";
import { CodeBlock } from "../src/index.js";
export default { title: "Components/CodeBlock", component: CodeBlock };
export const WithCopy = () => {
  const [copied, setCopied] = useState("");
  return (
    <div>
      <CodeBlock title="install.ts" language="ts" showLineNumbers
        onCopy={() => setCopied("Copy callback fired.")}
        code={'import { Button } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/button.css";'} />
      <p>{copied || "Copy announces Copied/failed in a live region."}</p>
    </div>
  );
};
export const PlainShell = () => (
  <CodeBlock language="sh" code={"pnpm add @steadyblocks/react @steadyblocks/tokens"} />
);
export const NotCopyable = () => (
  <CodeBlock language="json" copyable={false} code={'{ "framework": "react" }'} />
);
