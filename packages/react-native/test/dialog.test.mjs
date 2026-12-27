import { test } from "node:test";
import assert from "node:assert/strict";
import { getComfortTokens, getNativeTokens } from "@steadyblocks/tokens";
import {
  dialogAnimationType, dialogComfortMetrics, dialogMetrics, dialogPanelColors,
} from "../dist/logic.js";

test("dialog sizes mirror the web max-widths (24/32/44rem)", () => {
  assert.equal(dialogMetrics.sm.maxWidth, 384);
  assert.equal(dialogMetrics.md.maxWidth, 512);
  assert.equal(dialogMetrics.lg.maxWidth, 704);
});

test("dialog colours come from native tokens in both modes", () => {
  for (const mode of ["light", "dark"]) {
    const tokens = getNativeTokens("comfort-sage", mode);
    const colors = dialogPanelColors(tokens);
    assert.equal(colors.backgroundColor, tokens.surfaceRaised);
    assert.equal(colors.borderColor, tokens.border);
    assert.equal(colors.titleColor, tokens.text);
    assert.equal(colors.descriptionColor, tokens.muted);
  }
});

test("dialog comfort: close target stays >=44dp, text-size scales type", () => {
  const compact = dialogComfortMetrics(getComfortTokens({ density: "compact" }));
  assert.ok(compact.closeSize >= 44);
  const standard = dialogComfortMetrics(getComfortTokens());
  const larger = dialogComfortMetrics(
    getComfortTokens({ density: "spacious", textSize: "larger" }),
  );
  assert.ok(larger.padding > standard.padding);
  assert.ok(larger.closeSize > standard.closeSize);
  assert.ok(larger.titleFontSize > standard.titleFontSize);
  assert.ok(larger.descriptionFontSize > standard.descriptionFontSize);
});

test("dialog animation honours comfort motion and OS reduce-motion", () => {
  assert.equal(dialogAnimationType("full", false), "fade");
  assert.equal(dialogAnimationType("full", true), "none");
  assert.equal(dialogAnimationType("reduced", false), "none");
  assert.equal(dialogAnimationType("none", false), "none");
});
