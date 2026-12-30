import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkIconBundle } from "../check-icon-bundle.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

test("icon bundle guard: one individual icon does not pull the other 199", async (t) => {
  if (!existsSync(join(root, "packages/react/dist/index.js"))) {
    t.skip("packages not built yet (CI builds before test:scripts)");
    return;
  }
  const result = await checkIconBundle();
  assert.deepEqual(result.leaked, []);
  assert.ok(result.singleBytes < 30_000, `HomeIcon bundle ${result.singleBytes} B`);
  assert.ok(result.fullBytes > result.singleBytes * 3,
    `dynamic Icon ${result.fullBytes} B should dwarf single ${result.singleBytes} B`);
});
