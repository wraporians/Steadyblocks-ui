import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { Field, InputGroup, InputOTP, NativeSelect, Slider } from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("field wires label/description/error onto the single control", async () => {
  const out = await render(h(Field, {
    label: "Email", description: "Work email only.", error: "Enter a valid email.", required: true,
  }, () => [h("input", { type: "email", autocomplete: "email" })]));
  assert.match(out, /<label class="sb-field__label" id="[^"]+-label" for="[^"]+">Email/);
  assert.match(out, /aria-invalid="true"/);
  assert.match(out, /aria-describedby="[^"]+-description [^"]+-error"/);
  assert.match(out, /role="alert">Enter a valid email\./);
  const horizontal = await render(h(Field, { label: "Workspace", orientation: "horizontal" }, () => [
    h("input", { id: "workspace", value: "Steadyblocks" }),
  ]));
  assert.match(horizontal, /sb-field--horizontal/);
  assert.match(horizontal, /for="workspace"/);
});

test("input group: group role/label, addons, model value", async () => {
  const out = await render(h(InputGroup, {
    label: "Price", prefix: "$", prefixLabel: "US dollars", suffix: "USD",
    modelValue: "42", inputmode: "decimal", required: true,
  }));
  assert.match(out, /role="group" aria-labelledby="[^"]+-label"/);
  assert.match(out, /sb-sr-only" id="[^"]+-prefix">US dollars<\/span>/);
  assert.match(out, /sb-input-group__addon--end" aria-hidden="true"/);
  assert.match(out, /<input[^>]*value="42"[^>]*class="sb-input-group__input"/);
  assert.match(out, /aria-describedby="[^"]+-prefix"/);
});

test("input otp: single input, one-time-code, aria-hidden segments", async () => {
  const out = await render(h(InputOTP, {
    label: "Verification code", description: "6 digits.", required: true, defaultValue: "123",
  }));
  assert.equal((out.match(/<input/g) ?? []).length, 1);
  assert.match(out, /autocomplete="one-time-code"/);
  assert.match(out, /inputmode="numeric"/);
  assert.match(out, /value="123"/);
  assert.match(out, /sb-input-otp__segments" aria-hidden="true"/);
  const complete = await render(h(InputOTP, { label: "Code", modelValue: "123456" }));
  assert.match(complete, /data-complete="true"/);
});

test("native select: real select, placeholder, disabled options, selected", async () => {
  const options = [
    { value: "in", label: "India" },
    { value: "sg", label: "Singapore", disabled: true },
  ];
  const out = await render(h(NativeSelect, {
    label: "Country", placeholder: "Choose a country", options, required: true,
  }));
  assert.match(out, /<select[^>]*class="sb-native-select sb-native-select--md"/);
  assert.match(out, /<option value selected disabled>Choose a country<\/option>/);
  assert.match(out, /<option value="sg" disabled[^>]*>Singapore<\/option>/);
  const selected = await render(h(NativeSelect, { label: "Country", options, modelValue: "in" }));
  assert.match(selected, /value="in"/);
  assert.match(selected, /selected/);
});

test("slider: native range, label, value text, clamped", async () => {
  const out = await render(h(Slider, { label: "Volume", unit: "%", defaultValue: 40 }));
  assert.match(out, /<label class="sb-field__label" id="[^"]+-label" for="[^"]+">Volume<\/label>/);
  assert.match(out, /<input[^>]*type="range"[^>]*min="0" max="100" step="1" value="40"/);
  assert.match(out, /aria-valuetext="40%"/);
  assert.match(out, /--sb-slider-fill:40%/);
  const clamped = await render(h(Slider, { label: "Volume", modelValue: 140, step: 10 }));
  assert.match(clamped, /value="100"/);
});
