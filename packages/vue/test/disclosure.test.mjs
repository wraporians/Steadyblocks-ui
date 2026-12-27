import { test } from "node:test";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  Alert, AlertTitle, AlertDescription,
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
  Collapsible, CollapsibleTrigger, CollapsibleContent,
  Tabs, TabsList, TabsTrigger, TabsContent, Toggle,
} from "../dist/index.js";

const render = (vnode) => renderToString(createSSRApp({ render: () => vnode }));

test("alert role by variant, title + description", async () => {
  const danger = await render(h(Alert, { variant: "danger", title: "Payment failed", description: "Card declined." }));
  assert.match(danger, /role="alert" class="sb-alert sb-alert--danger"/);
  assert.match(danger, /sb-alert__title">Payment failed/);
  assert.match(danger, /sb-alert__icon" aria-hidden="true"/);
  const parts = await render(h(Alert, { variant: "success" }, () => [
    h(AlertTitle, null, () => "Saved"),
    h(AlertDescription, null, () => "All good."),
  ]));
  assert.match(parts, /role="status"/);
  assert.match(parts, /sb-alert__description">All good\./);
});

test("accordion v-model open item, aria wiring, disabled", async () => {
  const out = await render(h(Accordion, { type: "multiple", modelValue: ["shipping"] }, () => [
    h(AccordionItem, { value: "shipping" }, () => [
      h(AccordionTrigger, null, () => "Shipping"),
      h(AccordionContent, null, () => "Ships in 2 days."),
    ]),
    h(AccordionItem, { value: "returns", disabled: true }, () => [
      h(AccordionTrigger, null, () => "Returns"),
      h(AccordionContent, null, () => "30 days."),
    ]),
  ]));
  assert.match(out, /<h3 class="sb-accordion__heading"><button[^>]*aria-expanded="true" aria-controls="[^"]+-shipping-content"/);
  assert.match(out, /role="region" aria-labelledby="[^"]+-shipping-trigger"/);
  assert.match(out, /aria-expanded="false"[^>]*disabled/);
  assert.match(out, /hidden[^>]*class="sb-accordion__content" data-state="closed"/);
});

test("collapsible v-model:open wiring", async () => {
  const open = await render(h(Collapsible, { open: true }, () => [
    h(CollapsibleTrigger, null, () => "Advanced options"),
    h(CollapsibleContent, null, () => "Options."),
  ]));
  assert.match(open, /aria-expanded="true" aria-controls="[^"]+-content"/);
  assert.match(open, /role="region" aria-labelledby="[^"]+-trigger"/);
  assert.doesNotMatch(open, /\shidden[\s>]/);
  const closed = await render(h(Collapsible, { disabled: true }, () => [
    h(CollapsibleTrigger, null, () => "Advanced"),
    h(CollapsibleContent, null, () => "Options."),
  ]));
  assert.match(closed, /aria-expanded="false"[^>]*disabled/);
  assert.match(closed, /\shidden[\s>]/);
});

test("tabs v-model selected, roving tabindex, panels", async () => {
  const out = await render(h(Tabs, { modelValue: "billing" }, () => [
    h(TabsList, { label: "Settings" }, () => [
      h(TabsTrigger, { value: "general" }, () => "General"),
      h(TabsTrigger, { value: "billing" }, () => "Billing"),
      h(TabsTrigger, { value: "team", disabled: true }, () => "Team"),
    ]),
    h(TabsContent, { value: "general" }, () => "General panel"),
    h(TabsContent, { value: "billing" }, () => "Billing panel"),
  ]));
  assert.match(out, /role="tablist" aria-label="Settings" aria-orientation="horizontal"/);
  assert.match(out, /role="tab"[^>]*aria-selected="false" aria-controls="[^"]+-general-panel" tabindex="-1"/);
  assert.match(out, /role="tab"[^>]*aria-selected="true" aria-controls="[^"]+-billing-panel" tabindex="0"/);
  assert.match(out, /role="tabpanel"[^>]*aria-labelledby="[^"]+-billing-tab" tabindex="0"/);
  assert.match(out, /hidden[^>]*data-state="inactive"/);
});

test("toggle v-model pressed, variant/size/disabled", async () => {
  const on = await render(h(Toggle, { modelValue: true, variant: "outline", size: "lg" }, () => "Bold"));
  assert.match(on, /class="sb-toggle sb-toggle--outline sb-toggle--lg"/);
  assert.match(on, /aria-pressed="true"/);
  const off = await render(h(Toggle, { modelValue: false, disabled: true }, () => "Mute"));
  assert.match(off, /aria-pressed="false"/);
  assert.match(off, /disabled/);
});
