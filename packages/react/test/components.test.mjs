import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Input, Dialog, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button } from "../dist/index.js";

test("input renders visible label wired with htmlFor, native input", () => {
  const out = renderToStaticMarkup(h(Input, { label: "Email", type: "email", autoComplete: "email", id: "email" }));
  assert.match(out, /<label[^>]*for="email"[^>]*>Email<\/label>/);
  assert.match(out, /<input[^>]*type="email"[^>]*id="email"/);
  assert.match(out, /sb-input sb-input--md/);
  assert.doesNotMatch(out, /aria-invalid/);
});

test("input description + error wire aria-describedby and aria-invalid", () => {
  const out = renderToStaticMarkup(h(Input, { label: "Email", id: "email", description: "Work email only.", error: "Enter a valid email address.", required: true }));
  assert.match(out, /aria-invalid="true"/);
  assert.match(out, /aria-describedby="email-description email-error"/);
  assert.match(out, /id="email-description"[^>]*>Work email only\./);
  assert.match(out, /id="email-error"[^>]*role="alert"[^>]*>Enter a valid email address\./);
  assert.match(out, /required=""/);
  assert.match(out, /aria-hidden="true"> \*/);
});

test("input sizes, disabled and readonly pass through", () => {
  assert.match(renderToStaticMarkup(h(Input, { label: "A", size: "lg" })), /sb-input--lg/);
  assert.match(renderToStaticMarkup(h(Input, { label: "A", disabled: true })), /disabled=""/);
  assert.match(renderToStaticMarkup(h(Input, { label: "A", readOnly: true })), /readonly=""/i);
});

test("dialog renders native dialog, labelledby title, describedby, close label", () => {
  const out = renderToStaticMarkup(
    h(Dialog, { open: true, onClose: () => {}, title: "Delete project?", description: "Cannot be undone.", footer: h(Button, { variant: "danger" }, "Delete project") },
      h("p", null, "Body")),
  );
  assert.match(out, /^<dialog/);
  assert.match(out, /aria-modal="true"/);
  const labelledby = out.match(/aria-labelledby="([^"]+)"/)[1];
  assert.match(out, new RegExp(`<h2[^>]*id="${labelledby}"[^>]*>Delete project\\?</h2>`));
  const describedby = out.match(/aria-describedby="([^"]+)"/)[1];
  assert.match(out, new RegExp(`id="${describedby}"[^>]*>Cannot be undone\\.`));
  assert.match(out, /aria-label="Close dialog"/);
  assert.match(out, /sb-dialog sb-dialog--md/);
  assert.match(out, /sb-dialog__footer/);
});

test("card renders parts, variant, article semantics, heading level", () => {
  const out = renderToStaticMarkup(
    h(Card, { variant: "outlined", as: "article" },
      h(CardHeader, null, h(CardTitle, { as: "h2" }, "Title"), h(CardDescription, null, "Desc")),
      h(CardContent, null, "Body"),
      h(CardFooter, null, h(Button, null, "Go"))),
  );
  assert.match(out, /^<article[^>]*class="sb-card sb-card--outlined"/);
  assert.match(out, /<h2[^>]*class="sb-card__title"[^>]*>Title<\/h2>/);
  assert.match(out, /sb-card__description/);
  assert.match(out, /sb-card__content/);
  assert.match(out, /sb-card__footer/);
  assert.doesNotMatch(out, /tabindex/);
});
