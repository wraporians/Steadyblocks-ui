import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Badge, Avatar, Separator, Skeleton, SkeletonRegion, Spinner, Progress } from "../dist/index.js";

test("badge renders variant text, not interactive", () => {
  const out = renderToStaticMarkup(h(Badge, { variant: "success" }, "Passed"));
  assert.match(out, /class="sb-badge sb-badge--success"/);
  assert.match(out, />Passed</);
  assert.doesNotMatch(out, /tabindex|role=/);
});

test("avatar fallback initials with accessible name; image alt from name", () => {
  const fallback = renderToStaticMarkup(h(Avatar, { name: "Suraj Sanwal", size: "lg" }));
  assert.match(fallback, /sb-avatar sb-avatar--lg/);
  assert.match(fallback, /role="img" aria-label="Suraj Sanwal"/);
  assert.match(fallback, /aria-hidden="true">SS</);
  const img = renderToStaticMarkup(h(Avatar, { name: "Suraj Sanwal", src: "/a.png" }));
  assert.match(img, /<img[^>]*alt="Suraj Sanwal"/);
});

test("separator decorative hidden, semantic horizontal is hr, vertical role", () => {
  assert.match(renderToStaticMarkup(h(Separator)), /aria-hidden="true"/);
  assert.match(renderToStaticMarkup(h(Separator, { decorative: false })), /^<hr/);
  const v = renderToStaticMarkup(h(Separator, { orientation: "vertical", decorative: false }));
  assert.match(v, /role="separator" aria-orientation="vertical"/);
});

test("skeleton aria-hidden, spinner status label, decorative spinner hidden", () => {
  assert.match(renderToStaticMarkup(h(Skeleton, { variant: "text", width: "60%" })), /aria-hidden="true" class="sb-skeleton sb-skeleton--text"/);
  const spin = renderToStaticMarkup(h(Spinner, { label: "Saving" }));
  assert.match(spin, /role="status" aria-label="Saving"/);
  assert.match(spin, /sb-spinner--md/);
  const deco = renderToStaticMarkup(h(Spinner, { "aria-hidden": true }));
  assert.doesNotMatch(deco, /role="status"/);
});

test("progress determinate values and indeterminate omits valuenow", () => {
  const out = renderToStaticMarkup(h(Progress, { label: "Upload progress", value: 40 }));
  assert.match(out, /role="progressbar" aria-label="Upload progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" aria-valuetext="40%"/);
  assert.match(out, /sb-progress__bar" style="transform:scaleX\(0\.4\)"/);
  const ind = renderToStaticMarkup(h(Progress, { label: "Loading" }));
  assert.match(ind, /sb-progress--indeterminate/);
  assert.doesNotMatch(ind, /aria-valuenow/);
  assert.match(renderToStaticMarkup(h(Progress, { label: "X", value: 150 })), /aria-valuenow="100"/);
});

test("skeleton region loading: aria-busy, one status label, fallback only", () => {
  const out = renderToStaticMarkup(h(SkeletonRegion,
    { loading: true, label: "Loading orders", minHeight: 96, fallback: h(Skeleton, { height: 96 }) },
    h("p", null, "Orders")));
  assert.match(out, /aria-busy="true" class="sb-skeleton-region sb-skeleton-region--loading"/);
  assert.match(out, /style="min-height:96px"/);
  assert.match(out, /role="status" aria-live="polite" class="sb-skeleton-region__status">Loading orders</);
  assert.match(out, /aria-hidden="true" class="sb-skeleton-region__fallback"/);
  assert.doesNotMatch(out, /Orders|sb-skeleton-region__content/);
});

test("skeleton region ready: no aria-busy, empty status, content only", () => {
  const out = renderToStaticMarkup(h(SkeletonRegion,
    { loading: false, label: "Loading orders", fallback: h(Skeleton, { height: 96 }) },
    h("p", null, "Orders")));
  assert.match(out, /class="sb-skeleton-region sb-skeleton-region--ready"/);
  assert.doesNotMatch(out, /aria-busy|sb-skeleton-region__fallback|Loading orders/);
  assert.match(out, /sb-skeleton-region__status"><\/span>/);
  assert.match(out, /sb-skeleton-region__content"><p>Orders<\/p>/);
});
