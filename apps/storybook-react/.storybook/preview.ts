import "@wrapcraft/tokens/tokens.css";
import "@wrapcraft/tokens/button.css";
import "@wrapcraft/tokens/input.css";
import "@wrapcraft/tokens/dialog.css";
import "@wrapcraft/tokens/card.css";
import "@wrapcraft/tokens/display.css";
import "@wrapcraft/tokens/form.css";
import "@wrapcraft/tokens/disclosure.css";
import "@wrapcraft/tokens/layout.css";
import "@wrapcraft/tokens/overlay.css";
import "@wrapcraft/tokens/form-advanced.css";
import "@wrapcraft/tokens/data.css";
import "@wrapcraft/tokens/navigation.css";
import "@wrapcraft/tokens/agent-chat.css";
import "@wrapcraft/tokens/feedback.css";
import "@wrapcraft/tokens/advanced-inputs.css";
import "@wrapcraft/tokens/final-components.css";

// Comfort Sage, light by default. Flip data-wc-palette / data-wc-mode on
// <html> in devtools to preview the other 11 palettes and dark mode.
document.documentElement.dataset.wcPalette = "comfort-sage";
document.documentElement.dataset.wcMode = "light";
document.body.style.background = "var(--wc-surface)";
document.body.style.color = "var(--wc-text)";
document.body.style.fontFamily = "system-ui, sans-serif";

export const parameters = { layout: "padded" };
