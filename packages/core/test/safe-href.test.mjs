import { test } from "node:test";
import assert from "node:assert/strict";
import { safeHref, safeHrefSchemes, safeTargetRel } from "../dist/index.js";

test("safeHref allows relative, fragment and allowlisted schemes", () => {
  for (const href of [
    "/", "/settings", "./sibling", "../parent", "#section", "?page=2",
    "projects/steadyblocks", "//example.com/path",
    "https://example.com", "http://example.com", "HTTPS://example.com",
    "mailto:hello@example.com", "tel:+911234567890", "sms:+911234567890",
  ]) {
    assert.equal(safeHref(href), href, href);
  }
  assert.deepEqual([...safeHrefSchemes], ["http", "https", "mailto", "tel", "sms"]);
});

test("safeHref drops scriptable and non-allowlisted schemes, incl. obfuscated", () => {
  for (const href of [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "  javascript:alert(1)",
    "\u0001javascript:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "blob:https://example.com/1234",
  ]) {
    assert.equal(safeHref(href), undefined, JSON.stringify(href));
  }
  assert.equal(safeHref(undefined), undefined);
  assert.equal(safeHref(null), undefined);
  assert.equal(safeHref(""), undefined);
  assert.equal(safeHref("   "), undefined);
});

test("safeTargetRel forces noopener noreferrer only for target=_blank", () => {
  assert.equal(safeTargetRel("_blank"), "noopener noreferrer");
  assert.equal(safeTargetRel("_blank", "nofollow"), "nofollow noopener noreferrer");
  assert.equal(safeTargetRel("_blank", "noopener"), "noopener noreferrer");
  assert.equal(safeTargetRel("_self", "nofollow"), "nofollow");
  assert.equal(safeTargetRel(undefined, undefined), undefined);
  assert.equal(safeTargetRel(null, ""), undefined);
});
