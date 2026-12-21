import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Alert, AlertTitle, AlertDescription,
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
  Collapsible, CollapsibleTrigger, CollapsibleContent,
  Tabs, TabsList, TabsTrigger, TabsContent, Toggle,
} from "../dist/index.js";

test("alert role by variant, title + description, icon hidden from AT", () => {
  const danger = renderToStaticMarkup(h(Alert, { variant: "danger", title: "Payment failed", description: "Card declined." }));
  assert.match(danger, /role="alert" class="wc-alert wc-alert--danger"/);
  assert.match(danger, /wc-alert__title">Payment failed/);
  assert.match(danger, /wc-alert__description">Card declined\./);
  assert.match(danger, /wc-alert__icon" aria-hidden="true"/);
  const info = renderToStaticMarkup(h(Alert, { title: "Heads up" }, h(AlertDescription, null, "Details.")));
  assert.match(info, /role="status" class="wc-alert wc-alert--info"/);
  const parts = renderToStaticMarkup(h(Alert, { variant: "success" }, h(AlertTitle, null, "Saved"), h(AlertDescription, null, "All good.")));
  assert.match(parts, /role="status"/);
  assert.match(parts, /wc-alert__title">Saved/);
});

test("accordion trigger aria-expanded/controls, region labelledby, disabled", () => {
  const out = renderToStaticMarkup(
    h(Accordion, { type: "multiple", defaultValue: ["shipping"] },
      h(AccordionItem, { value: "shipping" },
        h(AccordionTrigger, null, "Shipping"),
        h(AccordionContent, null, "Ships in 2 days.")),
      h(AccordionItem, { value: "returns", disabled: true },
        h(AccordionTrigger, null, "Returns"),
        h(AccordionContent, null, "30 days."))),
  );
  assert.match(out, /data-type="multiple"/);
  assert.match(out, /<h3 class="wc-accordion__heading"><button[^>]*aria-expanded="true" aria-controls="([^"]+-shipping-content)"/);
  assert.match(out, /role="region" aria-labelledby="[^"]+-shipping-trigger"/);
  assert.match(out, /aria-expanded="false"[^>]*disabled=""/);
  assert.match(out, /hidden="" class="wc-accordion__content" data-state="closed"/);
  const single = renderToStaticMarkup(
    h(Accordion, { value: "a", headingLevel: 2 },
      h(AccordionItem, { value: "a" }, h(AccordionTrigger, null, "A"), h(AccordionContent, null, "a"))),
  );
  assert.match(single, /<h2 class="wc-accordion__heading">/);
});

test("collapsible controlled open wiring", () => {
  const open = renderToStaticMarkup(
    h(Collapsible, { open: true }, h(CollapsibleTrigger, null, "Advanced options"), h(CollapsibleContent, null, "Options.")),
  );
  assert.match(open, /aria-expanded="true" aria-controls="([^"]+-content)"/);
  assert.match(open, /role="region" aria-labelledby="[^"]+-trigger"/);
  assert.doesNotMatch(open, /hidden=""/);
  const closed = renderToStaticMarkup(
    h(Collapsible, { disabled: true }, h(CollapsibleTrigger, null, "Advanced"), h(CollapsibleContent, null, "Options.")),
  );
  assert.match(closed, /aria-expanded="false"[^>]*disabled=""/);
  assert.match(closed, /hidden=""/);
});

test("tabs tablist/tab/tabpanel, aria-selected, roving tabindex, disabled", () => {
  const out = renderToStaticMarkup(
    h(Tabs, { defaultValue: "billing" },
      h(TabsList, { label: "Settings" },
        h(TabsTrigger, { value: "general" }, "General"),
        h(TabsTrigger, { value: "billing" }, "Billing"),
        h(TabsTrigger, { value: "team", disabled: true }, "Team")),
      h(TabsContent, { value: "general" }, "General panel"),
      h(TabsContent, { value: "billing" }, "Billing panel")),
  );
  assert.match(out, /role="tablist" aria-label="Settings" aria-orientation="horizontal"/);
  assert.match(out, /role="tab"[^>]*aria-selected="false" aria-controls="[^"]+-general-panel" tabindex="-1"/);
  assert.match(out, /role="tab"[^>]*aria-selected="true" aria-controls="[^"]+-billing-panel" tabindex="0"/);
  assert.match(out, /aria-selected="false"[^>]*disabled=""/);
  assert.match(out, /role="tabpanel"[^>]*aria-labelledby="[^"]+-billing-tab" tabindex="0" class="wc-tabs__content" data-state="active"/);
  assert.match(out, /hidden="" class="wc-tabs__content" data-state="inactive"/);
});

test("tabs without value select first enabled tab; vertical orientation", () => {
  const out = renderToStaticMarkup(
    h(Tabs, { orientation: "vertical" },
      h(TabsList, { label: "Sections" },
        h(TabsTrigger, { value: "a", disabled: true }, "A"),
        h(TabsTrigger, { value: "b" }, "B")),
      h(TabsContent, { value: "a" }, "pa"),
      h(TabsContent, { value: "b" }, "pb")),
  );
  assert.match(out, /wc-tabs wc-tabs--vertical/);
  assert.match(out, /aria-orientation="vertical"/);
  assert.match(out, /aria-selected="true" aria-controls="[^"]+-b-panel" tabindex="0"/);
  assert.match(out, /data-state="active">pb/);
});

test("toggle aria-pressed, variants, sizes, disabled", () => {
  const on = renderToStaticMarkup(h(Toggle, { defaultPressed: true, variant: "outline", size: "lg" }, "Bold"));
  assert.match(on, /class="wc-toggle wc-toggle--outline wc-toggle--lg"/);
  assert.match(on, /aria-pressed="true"/);
  assert.match(on, /data-state="on"/);
  const off = renderToStaticMarkup(h(Toggle, { pressed: false, disabled: true, "aria-label": "Mute" }, "M"));
  assert.match(off, /aria-pressed="false"/);
  assert.match(off, /disabled=""/);
});
