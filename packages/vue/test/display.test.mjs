import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { Badge, Avatar, Separator, Skeleton, SkeletonRegion, Spinner, Progress } from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("badge and avatar fallback", async () => {
  assert.match(await render(h(Badge, { variant: "danger" }, () => "Failed")), /sb-badge--danger[^>]*>Failed</);
  const avatar = await render(h(Avatar, { name: "Suraj Sanwal" }));
  assert.match(avatar, /role="img" aria-label="Suraj Sanwal"/);
  assert.match(avatar, />SS</);
  assert.match(await render(h(Avatar, { name: "Suraj Sanwal", src: "/a.png" })), /<img[^>]*alt="Suraj Sanwal"/);
});

test("separator, skeleton, spinner semantics", async () => {
  assert.match(await render(h(Separator)), /aria-hidden="true"/);
  assert.match(await render(h(Separator, { decorative: false })), /^<hr/);
  assert.match(await render(h(Separator, { orientation: "vertical", decorative: false })), /role="separator" aria-orientation="vertical"/);
  assert.match(await render(h(Skeleton, { variant: "circular", width: 40 })), /aria-hidden="true" class="sb-skeleton sb-skeleton--circular"/);
  assert.match(await render(h(Spinner, { label: "Saving" })), /role="status" aria-label="Saving"/);
});

test("progress determinate and indeterminate", async () => {
  const out = await render(h(Progress, { label: "Upload progress", value: 40 }));
  assert.match(out, /role="progressbar" aria-label="Upload progress"/);
  assert.match(out, /aria-valuenow="40"/);
  assert.match(out, /transform:scaleX\(0\.4\)/);
  const ind = await render(h(Progress, { label: "Loading" }));
  assert.match(ind, /sb-progress--indeterminate/);
  assert.doesNotMatch(ind, /aria-valuenow/);
});

test("skeleton region loading and ready states", async () => {
  const slots = { fallback: () => h(Skeleton, { height: 96 }), default: () => h("p", "Orders") };
  const loading = await render(h(SkeletonRegion, { loading: true, label: "Loading orders", minHeight: 96 }, slots));
  assert.match(loading, /aria-busy="true" class="sb-skeleton-region sb-skeleton-region--loading"/);
  assert.match(loading, /role="status" aria-live="polite" class="sb-skeleton-region__status">Loading orders</);
  assert.match(loading, /aria-hidden="true" class="sb-skeleton-region__fallback"/);
  assert.doesNotMatch(loading, /Orders<\/p>|sb-skeleton-region__content/);
  const ready = await render(h(SkeletonRegion, { loading: false, label: "Loading orders" }, slots));
  assert.match(ready, /class="sb-skeleton-region sb-skeleton-region--ready"/);
  assert.doesNotMatch(ready, /aria-busy|sb-skeleton-region__fallback|Loading orders/);
  assert.match(ready, /sb-skeleton-region__content"><p>Orders<\/p>/);
});
