import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { Input, Dialog, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button } from "../dist/index.js";

const html = (node) => renderToString(createSSRApp({ render: () => node }));

test("input renders visible label wired with for, v-model value", async () => {
  const out = await html(h(Input, { label: "Email", type: "email", id: "email", modelValue: "a@b.co" }));
  assert.match(out, /<label[^>]*for="email"[^>]*>Email(?:<!---->)?<\/label>/);
  assert.match(out, /<input[^>]*id="email"[^>]*type="email"[^>]*value="a@b\.co"/);
  assert.match(out, /wc-input wc-input--md/);
});

test("input description + error wire aria-describedby and aria-invalid", async () => {
  const out = await html(h(Input, { label: "Email", id: "email", description: "Work email only.", error: "Enter a valid email address.", required: true }));
  assert.match(out, /aria-invalid="true"/);
  assert.match(out, /aria-describedby="email-description email-error"/);
  assert.match(out, /id="email-error"[^>]*role="alert"/);
  assert.match(out, /required/);
});

test("dialog renders native dialog, labelledby title, close label, footer slot", async () => {
  const out = await html(
    h(Dialog, { open: true, title: "Delete project?", description: "Cannot be undone." }, {
      default: () => h("p", null, "Body"),
      footer: () => h(Button, { variant: "danger" }, () => "Delete project"),
    }),
  );
  assert.match(out, /^<dialog/);
  assert.match(out, /aria-modal="true"/);
  const labelledby = out.match(/aria-labelledby="([^"]+)"/)[1];
  assert.match(out, new RegExp(`<h2[^>]*id="${labelledby}"[^>]*>Delete project\\?</h2>`));
  assert.match(out, /aria-label="Close dialog"/);
  assert.match(out, /wc-dialog__footer/);
});

test("card renders parts, variant, article semantics, heading level", async () => {
  const out = await html(
    h(Card, { variant: "flat", as: "article" }, () => [
      h(CardHeader, null, () => [h(CardTitle, { as: "h2" }, () => "Title"), h(CardDescription, null, () => "Desc")]),
      h(CardContent, null, () => "Body"),
      h(CardFooter, null, () => h(Button, null, () => "Go")),
    ]),
  );
  assert.match(out, /^<article[^>]*class="wc-card wc-card--flat"/);
  assert.match(out, /<h2[^>]*class="wc-card__title"[^>]*>Title<\/h2>/);
  assert.match(out, /wc-card__content/);
  assert.doesNotMatch(out, /tabindex/);
});
