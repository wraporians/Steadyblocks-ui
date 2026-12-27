import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aspectRatioSpec, aspectRatioClassName, aspectRatioValue, aspectRatioStyleValue, aspectRatioPaddingPercent,
  breadcrumbSpec, breadcrumbClassName, breadcrumbListClassName, breadcrumbPageClassName,
  collapseBreadcrumbItems, isBreadcrumbEllipsis,
  buttonGroupSpec, buttonGroupClassName, buttonGroupOrientations,
  kbdSpec, kbdClassName, kbdGroupClassName, kbdSizes,
  typographySpec, typographyClassName, typographyVariants, typographyElement, isTypographyHeading,
} from "../dist/index.js";

test("layout specs carry agent rules with package-root imports", () => {
  for (const spec of [aspectRatioSpec, breadcrumbSpec, buttonGroupSpec, kbdSpec, typographySpec]) {
    assert.ok(spec.agentRules.some((r) => r.includes("@steadyblocks/react")), spec.name);
    assert.ok(spec.states.length >= 1, spec.name);
    assert.ok(spec.keyboard.length >= 1, spec.name);
  }
  assert.ok(breadcrumbSpec.aria.current.includes('aria-current="page"'));
  assert.ok(buttonGroupSpec.aria.group.includes("role=group"));
  assert.ok(kbdSpec.aria.element.includes("<kbd>"));
  assert.ok(typographySpec.aria.heading.includes("never skip"));
});

test("class names cover variants, sizes and orientations", () => {
  assert.equal(aspectRatioClassName(), "sb-aspect-ratio");
  assert.equal(breadcrumbClassName(), "sb-breadcrumb");
  assert.equal(breadcrumbListClassName("x"), "sb-breadcrumb__list x");
  assert.equal(breadcrumbPageClassName(), "sb-breadcrumb__page");
  for (const o of buttonGroupOrientations) assert.ok(buttonGroupClassName(o).includes(`sb-button-group--${o}`));
  for (const s of kbdSizes) assert.ok(kbdClassName(s).includes(`sb-kbd--${s}`));
  assert.equal(kbdGroupClassName(), "sb-kbd-group");
  for (const v of typographyVariants) assert.ok(typographyClassName(v).includes(`sb-typography--${v}`));
});

test("aspect ratio helpers sanitise and convert", () => {
  assert.equal(aspectRatioValue(4 / 3), 4 / 3);
  assert.equal(aspectRatioValue(), 16 / 9);
  assert.equal(aspectRatioValue(0), 16 / 9);
  assert.equal(aspectRatioValue(-2), 16 / 9);
  assert.equal(aspectRatioValue(Number.NaN), 16 / 9);
  assert.equal(aspectRatioStyleValue(1), "1 / 1");
  assert.equal(aspectRatioPaddingPercent(2), 50);
  assert.ok(Math.abs(aspectRatioPaddingPercent(16 / 9) - 56.25) < 1e-9);
});

test("breadcrumb collapse keeps first, ellipsis and tail (current page visible)", () => {
  const items = ["Home", "Projects", "Steadyblocks", "Settings", "Billing", "Invoices"];
  assert.deepEqual(collapseBreadcrumbItems(items), items);
  assert.deepEqual(collapseBreadcrumbItems(items, 6), items);
  assert.deepEqual(collapseBreadcrumbItems(items, 2), items);
  const collapsed = collapseBreadcrumbItems(items, 4);
  assert.equal(collapsed.length, 4);
  assert.equal(collapsed[0], "Home");
  assert.ok(isBreadcrumbEllipsis(collapsed[1]));
  assert.equal(collapsed[1].hiddenCount, 3);
  assert.deepEqual(collapsed.slice(2), ["Billing", "Invoices"]);
  assert.equal(isBreadcrumbEllipsis("Home"), false);
});

test("typography variant -> element mapping and as override", () => {
  assert.equal(typographyElement("h1"), "h1");
  assert.equal(typographyElement("h4"), "h4");
  assert.equal(typographyElement("lead"), "p");
  assert.equal(typographyElement("body"), "p");
  assert.equal(typographyElement("muted"), "p");
  assert.equal(typographyElement("small"), "small");
  assert.equal(typographyElement("code"), "code");
  assert.equal(typographyElement(), "p");
  assert.equal(typographyElement("h2", "h3"), "h3");
  assert.equal(typographyElement("h2", "span"), "span");
  assert.equal(isTypographyHeading("h2"), true);
  assert.equal(isTypographyHeading("h2", "p"), false);
  assert.equal(isTypographyHeading("body", "h3"), true);
});
