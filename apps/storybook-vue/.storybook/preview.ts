import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/button.css";
import "@steadyblocks/tokens/input.css";
import "@steadyblocks/tokens/dialog.css";
import "@steadyblocks/tokens/card.css";
import "@steadyblocks/tokens/display.css";
import "@steadyblocks/tokens/form.css";
import "@steadyblocks/tokens/disclosure.css";
import "@steadyblocks/tokens/layout.css";
import "@steadyblocks/tokens/overlay.css";
import "@steadyblocks/tokens/form-advanced.css";
import "@steadyblocks/tokens/data.css";
import "@steadyblocks/tokens/navigation.css";
import "@steadyblocks/tokens/agent-chat.css";
import "@steadyblocks/tokens/feedback.css";
import "@steadyblocks/tokens/advanced-inputs.css";
import "@steadyblocks/tokens/final-components.css";

// Comfort Sage, light by default. Flip data-sb-palette / data-sb-mode on
// <html> in devtools to preview the other 11 palettes and dark mode.
document.documentElement.dataset.wcPalette = "comfort-sage";
document.documentElement.dataset.wcMode = "light";
document.body.style.background = "var(--sb-surface)";
document.body.style.color = "var(--sb-text)";
document.body.style.fontFamily = "system-ui, sans-serif";

export const parameters = { layout: "padded" };
