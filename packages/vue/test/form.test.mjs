import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { Label, Textarea, Checkbox, Switch, RadioGroup, RadioGroupItem } from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("label associates via for, required asterisk hidden", async () => {
  const out = await render(h(Label, { for: "email", required: true }, () => "Email"));
  assert.match(out, /<label[^>]*for="email"[^>]*class="sb-label"/);
  assert.match(out, /aria-hidden="true"> \*</);
});

test("textarea v-model value, label/description/error wiring", async () => {
  const out = await render(h(Textarea, { label: "Feedback", description: "Be kind.", error: "Too short.", modelValue: "hi", rows: 5 }));
  assert.match(out, /<textarea[^>]*rows="5"/);
  assert.match(out, /aria-invalid="true"/);
  assert.match(out, /aria-describedby="[^"]*-description [^"]*-error"/);
  assert.match(out, /role="alert">Too short\.</);
});

test("checkbox checked + indeterminate mixed; switch role and aria-checked", async () => {
  const checked = await render(h(Checkbox, { label: "Updates", modelValue: true }));
  assert.match(checked, /type="checkbox"/);
  assert.match(checked, /checked/);
  assert.doesNotMatch(checked, /aria-checked/);
  const mixed = await render(h(Checkbox, { label: "Select all", indeterminate: true }));
  assert.match(mixed, /aria-checked="mixed"/);
  const on = await render(h(Switch, { label: "Notifications", modelValue: true }));
  assert.match(on, /role="switch"/);
  assert.match(on, /aria-checked="true"/);
  assert.match(on, /sb-switch sb-switch--md/);
});

test("radio group fieldset/legend, shared name, checked option", async () => {
  const out = await render(
    h(RadioGroup, { label: "Theme", name: "theme", modelValue: "ocean", required: true }, () => [
      h(RadioGroupItem, { value: "sage", label: "Comfort Sage" }),
      h(RadioGroupItem, { value: "ocean", label: "Ocean Depth" }),
    ]),
  );
  assert.match(out, /<fieldset class="sb-radio-group sb-radio-group--vertical"/);
  assert.match(out, /<legend class="sb-radio-group__legend">Theme/);
  assert.equal((out.match(/name="theme"/g) ?? []).length, 2);
  assert.match(out, /value="ocean"[^>]*checked/);
});
