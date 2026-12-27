import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("attachment: metadata text, labelled remove, error alert", async () => {
  const out = await render(h(AttachmentList, { label: "Attachments" }, () => [
    h(Attachment, {
      name: "report.pdf", sizeBytes: 1536, mimeType: "application/pdf",
      href: "/files/report.pdf", removable: true,
    }),
    h(Attachment, { name: "broken.zip", status: "error" }),
  ]));
  assert.match(out, /role="group" aria-label="Attachments"/);
  assert.match(out, /aria-label="Attachment report\.pdf"/);
  assert.match(out, /PDF · 1\.5 KB · Ready/);
  assert.match(out, /aria-label="Remove attachment report\.pdf"/);
  assert.match(out, /role="alert">Upload failed/);
});

test("bubble + message: author/time/status, grouping classes", async () => {
  const out = await render(h(Message, {
    author: "You", kind: "user", time: "10:42",
    dateTime: "2026-12-21T10:42:00+05:30", status: "read",
  }, () => [h(Bubble, { variant: "user", position: "last" }, () => ["Ship it"])]));
  assert.match(out, /aria-label="Message from You, 10:42, Read"/);
  assert.match(out, /<time class="sb-message__time" datetime="2026-12-21T10:42:00\+05:30">10:42<\/time>/);
  assert.match(out, /sb-bubble--user sb-bubble--end sb-bubble--last/);
  const streaming = await render(h(Message,
    { author: "Agent", status: "streaming" },
    () => [h(Bubble, null, () => ["Working"])]));
  assert.match(streaming, /aria-busy="true"/);
  assert.match(streaming, /Generating response/);
});

test("message scroller: log role, label, focusable viewport", async () => {
  const out = await render(h(MessageScroller,
    { label: "Support conversation", maxHeight: 320 },
    () => [h(Message, { author: "Agent" }, () => [h(Bubble, null, () => ["Hello"])])]));
  assert.match(out, /role="log" aria-label="Support conversation" tabindex="0"/);
  assert.match(out, /data-at-bottom="true"/);
});

test("trace: summary, expandable detail with v-model ids", async () => {
  const steps = [
    { id: "search", label: "Search docs", status: "succeeded", durationMs: 800 },
    { id: "write", label: "Write fix", status: "failed", detail: "AssertionError" },
  ];
  const out = await render(h(Trace,
    { label: "Agent trace", steps, defaultExpandedIds: ["write"] }));
  assert.match(out, /1 of 2 steps succeeded, 1 failed · 800 ms total/);
  assert.match(out, /Succeeded · 800 ms/);
  assert.match(out, /aria-expanded="true"[^>]*aria-label="Hide details for Write fix"/);
  assert.match(out, /class="sb-trace__detail">AssertionError/);
});
