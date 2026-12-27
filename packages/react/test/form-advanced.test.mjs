import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Field, InputGroup, InputOTP, NativeSelect, Slider } from "../dist/index.js";

test("field wires label, description, error, required onto the single control", () => {
  const out = renderToStaticMarkup(h(Field, {
    label: "Email", description: "Work email only.", error: "Enter a valid email.", required: true,
  }, h("input", { type: "email", autoComplete: "email" })));
  assert.match(out, /<label class="sb-field__label" id="[^"]+-label" for="([^"]+)">Email/);
  assert.match(out, /aria-hidden="true"> \*<\/span>/);
  assert.match(out, /<p class="sb-field__description" id="[^"]+-description">Work email only\.<\/p>/);
  assert.match(out, /aria-describedby="[^"]+-description [^"]+-error" aria-invalid="true" required=""/);
  assert.match(out, /<p class="sb-field__error" id="[^"]+-error" role="alert">Enter a valid email\.<\/p>/);
  const horizontal = renderToStaticMarkup(h(Field, { label: "Workspace", orientation: "horizontal" },
    h("input", { id: "workspace", defaultValue: "Steadyblocks" })));
  assert.match(horizontal, /sb-field sb-field--horizontal/);
  assert.match(horizontal, /for="workspace"/);
  const renderProp = renderToStaticMarkup(h(Field, { label: "Coupon" },
    (props) => h("input", { ...props, defaultValue: "SAVE" })));
  assert.match(renderProp, /for="[^"]+"/);
  assert.match(renderProp, /value="SAVE"/);
});

test("input group: group role/label, hidden and labelled addons, input keeps name", () => {
  const out = renderToStaticMarkup(h(InputGroup, {
    label: "Price", prefix: "$", prefixLabel: "US dollars", suffix: "USD",
    description: "Before tax.", required: true, inputMode: "decimal",
  }));
  assert.match(out, /role="group" aria-labelledby="[^"]+-label"/);
  assert.match(out, /<label class="sb-field__label" id="[^"]+-label" for="[^"]+">Price/);
  assert.match(out, /sb-input-group__addon sb-input-group__addon--start/);
  assert.match(out, /<span class="sb-sr-only" id="[^"]+-prefix">US dollars<\/span>/);
  assert.match(out, /sb-input-group__addon--end" aria-hidden="true"/);
  assert.match(out, /<input[^>]*class="sb-input-group__input"[^>]*aria-describedby="[^"]+-description [^"]+-prefix"/);
  const custom = renderToStaticMarkup(h(InputGroup, { label: "Search", prefix: "⌕" },
    h("input", { type: "search", id: "search" })));
  assert.match(custom, /<input type="search" id="search" class="sb-input-group__input"/);
  const disabled = renderToStaticMarkup(h(InputGroup, { label: "Coupon", disabled: true, defaultValue: "X" }));
  assert.match(disabled, /data-disabled="true"/);
  assert.match(disabled, /disabled=""/);
});

test("input otp: single accessible input, one-time-code, aria-hidden segments", () => {
  const out = renderToStaticMarkup(h(InputOTP, {
    label: "Verification code", description: "6 digits.", required: true, defaultValue: "123",
  }));
  assert.equal((out.match(/<input/g) ?? []).length, 1);
  assert.match(out, /autoComplete="one-time-code"/i);
  assert.match(out, /inputMode="numeric"/i);
  assert.match(out, /pattern="\[0-9\]\*"/);
  assert.match(out, /maxLength="6"/i);
  assert.match(out, /value="123"/);
  assert.match(out, /<div class="sb-input-otp__segments" aria-hidden="true">/);
  assert.equal((out.match(/sb-input-otp__segment[" ]/g) ?? []).length, 6);
  assert.equal((out.match(/sb-input-otp__segment--filled/g) ?? []).length, 3);
  assert.match(out, /aria-describedby="[^"]+-description"/);
  const complete = renderToStaticMarkup(h(InputOTP, { label: "Code", value: "123456" }));
  assert.match(complete, /data-complete="true"/);
  const unlabelled = renderToStaticMarkup(h(InputOTP, null));
  assert.match(unlabelled, /aria-label="Verification code"/);
  const error = renderToStaticMarkup(h(InputOTP, { label: "Code", error: "Expired code." }));
  assert.match(error, /aria-invalid="true"/);
  assert.match(error, /role="alert">Expired code\./);
});

test("native select: real select, label, placeholder, disabled options", () => {
  const options = [
    { value: "in", label: "India" },
    { value: "sg", label: "Singapore", disabled: true },
  ];
  const out = renderToStaticMarkup(h(NativeSelect, {
    label: "Country", placeholder: "Choose a country", options, required: true,
    description: "Where you live.",
  }));
  assert.match(out, /<label class="sb-field__label" id="[^"]+-label" for="[^"]+">Country/);
  assert.match(out, /<select[^>]*required="" class="sb-native-select sb-native-select--md"/);
  assert.match(out, /<option value="" disabled="" selected="">Choose a country<\/option>/);
  assert.match(out, /<option value="in">India<\/option>/);
  assert.match(out, /<option value="sg" disabled="">Singapore<\/option>/);
  assert.match(out, /aria-describedby="[^"]+-description"/);
  const selected = renderToStaticMarkup(h(NativeSelect, { label: "Country", options, value: "in" }));
  assert.match(selected, /<option value="in" selected="">India<\/option>/);
  const optional = renderToStaticMarkup(h(NativeSelect, { label: "Country", placeholder: "Any country", options }));
  assert.match(optional, /<option value="" selected="">Any country<\/option>/);
  const error = renderToStaticMarkup(h(NativeSelect, { label: "Country", options, error: "Choose one." }));
  assert.match(error, /aria-invalid="true"/);
});

test("slider: native range, label, value text, clamped value, fill", () => {
  const out = renderToStaticMarkup(h(Slider, {
    label: "Volume", unit: "%", defaultValue: 40, description: "Arrow keys adjust.",
  }));
  assert.match(out, /<label class="sb-field__label" id="[^"]+-label" for="[^"]+">Volume<\/label>/);
  assert.match(out, /<output class="sb-slider__value"[^>]*aria-hidden="true">40%<\/output>/);
  assert.match(out, /<input[^>]*type="range"[^>]*min="0" max="100" step="1"[^>]*value="40"/);
  assert.match(out, /aria-valuetext="40%"/);
  assert.match(out, /--sb-slider-fill:40%/);
  assert.match(out, /aria-describedby="[^"]+-description"/);
  const clamped = renderToStaticMarkup(h(Slider, { label: "Volume", value: 140, step: 10 }));
  assert.match(clamped, /value="100"/);
  const disabled = renderToStaticMarkup(h(Slider, { label: "Volume", defaultValue: 10, disabled: true }));
  assert.match(disabled, /disabled=""/);
  const error = renderToStaticMarkup(h(Slider, { label: "Share", unit: "%", defaultValue: 90, error: "Too high." }));
  assert.match(error, /aria-invalid="true"/);
  assert.match(error, /role="alert">Too high\./);
});
