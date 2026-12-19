import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { Badge, Avatar, Separator, Skeleton, Spinner, Progress } from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("badge and avatar fallback", async () => {
  assert.match(await render(h(Badge, { variant: "danger" }, () => "Failed")), /wc-badge--danger[^>]*>Failed</);
  const avatar = await render(h(Avatar, { name: "Suraj Sanwal" }));
  assert.match(avatar, /role="img" aria-label="Suraj Sanwal"/);
  assert.match(avatar, />SS</);
  assert.match(await render(h(Avatar, { name: "Suraj Sanwal", src: "/a.png" })), /<img[^>]*alt="Suraj Sanwal"/);
});

test("separator, skeleton, spinner semantics", async () => {
  assert.match(await render(h(Separator)), /aria-hidden="true"/);
  assert.match(await render(h(Separator, { decorative: false })), /^<hr/);
  assert.match(await render(h(Separator, { orientation: "vertical", decorative: false })), /role="separator" aria-orientation="vertical"/);
  assert.match(await render(h(Skeleton, { variant: "circular", width: 40 })), /aria-hidden="true" class="wc-skeleton wc-skeleton--circular"/);
  assert.match(await render(h(Spinner, { label: "Saving" })), /role="status" aria-label="Saving"/);
});

test("progress determinate and indeterminate", async () => {
  const out = await render(h(Progress, { label: "Upload progress", value: 40 }));
  assert.match(out, /role="progressbar" aria-label="Upload progress"/);
  assert.match(out, /aria-valuenow="40"/);
  assert.match(out, /width:40%/);
  const ind = await render(h(Progress, { label: "Loading" }));
  assert.match(ind, /wc-progress--indeterminate/);
  assert.doesNotMatch(ind, /aria-valuenow/);
});
