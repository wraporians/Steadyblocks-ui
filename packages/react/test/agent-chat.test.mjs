import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Attachment, AttachmentList, Bubble, Message, MessageScroller, Trace,
} from "../dist/index.js";

test("attachment: metadata text, labelled remove, link, error alert", () => {
  const out = renderToStaticMarkup(h(AttachmentList, { label: "Attachments" },
    h(Attachment, {
      name: "report.pdf", sizeBytes: 1536, mimeType: "application/pdf",
      href: "/files/report.pdf", download: true, onRemove: () => {},
    }),
    h(Attachment, { name: "photo.png", status: "uploading", progress: 42 }),
    h(Attachment, { name: "broken.zip", status: "error" })));
  assert.match(out, /role="group" aria-label="Attachments"/);
  assert.match(out, /role="group" aria-label="Attachment report\.pdf" data-status="ready"/);
  assert.match(out, /<a class="sb-attachment__name sb-attachment__link" href="\/files\/report\.pdf" download="">report\.pdf<\/a>/);
  assert.match(out, /PDF · 1\.5 KB · Ready/);
  assert.match(out, /aria-label="Remove attachment report\.pdf"/);
  assert.match(out, /aria-busy="true" data-status="uploading"/);
  assert.match(out, /Uploading, 42%/);
  assert.match(out, /role="alert">Upload failed/);
  const readOnly = renderToStaticMarkup(h(Attachment, { name: "sent.txt" }));
  assert.doesNotMatch(readOnly, /sb-attachment__remove/);
});

test("bubble + message: author/time/status, grouping, streaming busy", () => {
  const out = renderToStaticMarkup(h("div", null,
    h(Message, {
      author: "You", kind: "user", time: "10:42",
      dateTime: "2026-12-21T10:42:00+05:30", status: "read",
    }, h(Bubble, { variant: "user", position: "first" }, "Ship it")),
    h(Message, { author: "Steadyblocks agent", status: "streaming" },
      h(Bubble, null, "Working on it")),
    h(Message, { author: "You", kind: "user", status: "failed" },
      h(Bubble, { variant: "user" }, "Retry me"),
      h("button", { type: "button" }, "Retry"))));
  assert.match(out, /<article data-kind="user" data-status="read" aria-label="Message from You, 10:42, Read"/);
  assert.match(out, /<time class="sb-message__time" dateTime="2026-12-21T10:42:00\+05:30">10:42<\/time>/);
  assert.match(out, /sb-message__status" data-status="read">Read<\/span>/);
  assert.match(out, /sb-bubble sb-bubble--user sb-bubble--end sb-bubble--first/);
  assert.match(out, /aria-busy="true"/);
  assert.match(out, /role="status">Generating response/);
  assert.match(out, /role="alert">Failed to send/);
  const alone = renderToStaticMarkup(h(Bubble, { label: "Message from Agent" }, "Hi"));
  assert.match(alone, /role="group" aria-label="Message from Agent"/);
});

test("message scroller: log live region, labelled, focusable viewport", () => {
  const out = renderToStaticMarkup(h(MessageScroller,
    { label: "Support conversation", maxHeight: 320 },
    h(Message, { author: "Agent" }, h(Bubble, null, "Hello"))));
  assert.match(out, /class="sb-message-scroller" data-at-bottom="true"/);
  assert.match(out, /role="log" aria-label="Support conversation" tabindex="0"/);
  assert.match(out, /max-height:320px/);
  // At the bottom on first render: no scroll-to-latest button yet.
  assert.doesNotMatch(out, /sb-message-scroller__latest/);
});

test("trace: summary, status/duration text, expandable detail", () => {
  const steps = [
    { id: "search", label: "Search docs", status: "succeeded", durationMs: 800 },
    { id: "write", label: "Write fix", status: "failed", durationMs: 1200,
      description: "Tests failed", detail: "AssertionError: expected 50" },
    { id: "ship", label: "Open PR", status: "running" },
  ];
  const out = renderToStaticMarkup(h(Trace,
    { label: "Agent trace — fix run", steps, defaultExpandedIds: ["write"] }));
  assert.match(out, /aria-label="Agent trace — fix run" aria-busy="true"/);
  assert.match(out, /aria-live="polite">1 of 3 steps succeeded, 1 failed, 1 running · 2 s total/);
  assert.match(out, /<ol class="sb-trace__steps">/);
  assert.match(out, /Search docs<\/span><span class="sb-trace__meta">Succeeded · 800 ms/);
  assert.match(out, /Failed · 1\.2 s/);
  assert.match(out, /aria-expanded="true" aria-controls="[^"]+-write-detail" aria-label="Hide details for Write fix"/);
  assert.match(out, /role="group" aria-labelledby="[^"]+-write-toggle" class="sb-trace__detail">AssertionError/);
  const collapsed = renderToStaticMarkup(h(Trace, { steps }));
  assert.match(collapsed, /aria-expanded="false"[^>]*aria-label="Show details for Write fix"/);
  assert.doesNotMatch(collapsed, /sb-trace__detail/);
});
