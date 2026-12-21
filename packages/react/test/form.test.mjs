import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Label, Textarea, Checkbox, Switch, RadioGroup, RadioGroupItem } from "../dist/index.js";

test("label associates via htmlFor, required asterisk hidden from AT", () => {
  const out = renderToStaticMarkup(h(Label, { htmlFor: "email", required: true }, "Email"));
  assert.match(out, /<label[^>]*for="email"[^>]*class="wc-label"/);
  assert.match(out, /aria-hidden="true"> \*</);
});

test("textarea label/description/error wiring", () => {
  const out = renderToStaticMarkup(h(Textarea, { label: "Feedback", description: "Be kind.", error: "Too short.", required: true, rows: 5 }));
  assert.match(out, /<label class="wc-field__label" for="(wc-textarea-[^"]+)">Feedback/);
  assert.match(out, /<textarea[^>]*rows="5"[^>]*required=""/);
  assert.match(out, /aria-invalid="true"/);
  assert.match(out, /aria-describedby="[^"]*-description [^"]*-error"/);
  assert.match(out, /role="alert">Too short\.</);
  assert.match(out, /wc-textarea wc-textarea--md/);
});

test("checkbox native input, label association, indeterminate mixed", () => {
  const out = renderToStaticMarkup(h(Checkbox, { label: "Updates", description: "Monthly.", defaultChecked: true }));
  assert.match(out, /<input[^>]*type="checkbox"[^>]*checked=""/);
  assert.match(out, /class="wc-checkbox wc-checkbox--md"/);
  assert.match(out, /aria-describedby="[^"]*-description"/);
  assert.doesNotMatch(out, /aria-checked/);
  const mixed = renderToStaticMarkup(h(Checkbox, { label: "Select all", indeterminate: true }));
  assert.match(mixed, /aria-checked="mixed"/);
  const disabled = renderToStaticMarkup(h(Checkbox, { label: "Off", disabled: true }));
  assert.match(disabled, /data-disabled="true"/);
  assert.match(disabled, /disabled=""/);
});

test("switch is native checkbox with role switch and aria-checked", () => {
  const on = renderToStaticMarkup(h(Switch, { label: "Notifications", checked: true, onChange: () => {} }));
  assert.match(on, /<input[^>]*type="checkbox"[^>]*role="switch"/);
  assert.match(on, /aria-checked="true"/);
  assert.match(on, /class="wc-switch wc-switch--md"/);
  const off = renderToStaticMarkup(h(Switch, { label: "Notifications", checked: false, onChange: () => {} }));
  assert.match(off, /aria-checked="false"/);
});

test("radio group fieldset/legend, shared name, checked option, error wiring", () => {
  const out = renderToStaticMarkup(
    h(RadioGroup, { label: "Theme", name: "theme", value: "ocean", required: true, error: "Pick one." },
      h(RadioGroupItem, { value: "sage", label: "Comfort Sage" }),
      h(RadioGroupItem, { value: "ocean", label: "Ocean Depth" }),
      h(RadioGroupItem, { value: "espresso", label: "Espresso", disabled: true })),
  );
  assert.match(out, /<fieldset class="wc-radio-group wc-radio-group--vertical"/);
  assert.match(out, /<legend class="wc-radio-group__legend">Theme/);
  assert.equal((out.match(/name="theme"/g) ?? []).length, 3);
  assert.match(out, /checked="" value="ocean"/);
  assert.match(out, /aria-invalid="true" aria-describedby="theme-error"/);
  assert.match(out, /role="alert">Pick one\.</);
  assert.match(out, /disabled=""[^>]*value="espresso"/);
});
