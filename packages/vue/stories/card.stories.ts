import { h } from "vue";
import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../src/index.js";
export default { title: "Components/Card", component: Card };
export const Elevated = () =>
  h(Card, { style: "max-width:380px" }, () => [
    h(CardHeader, null, () => [
      h(CardTitle, null, () => "Comfort Sage"),
      h(CardDescription, null, () => "Softened dark theme, AA contrast in every state."),
    ]),
    h(CardContent, null, () => "4 curated palettes × light/dark, driven by semantic tokens."),
    h(CardFooter, null, () => [h(Button, null, () => "Use theme"), h(Button, { variant: "ghost" }, () => "Preview")]),
  ]);
export const Outlined = () =>
  h(Card, { variant: "outlined", as: "article", style: "max-width:380px" }, () => [
    h(CardHeader, null, () => h(CardTitle, { as: "h2" }, () => "Outlined article card")),
    h(CardContent, null, () => 'Self-contained item semantics via as="article".'),
  ]);
export const Flat = () =>
  h(Card, { variant: "flat", style: "max-width:380px" }, () => [
    h(CardHeader, null, () => h(CardTitle, null, () => "Flat")),
    h(CardContent, null, () => "No border, no shadow."),
  ]);
export const StretchedLink = () =>
  h(Card, { style: "max-width:380px" }, () => [
    h(CardHeader, null, () => [
      h(CardTitle, null, () => h("a", { class: "wc-card__link", href: "#card" }, "Whole-card link")),
      h(CardDescription, null, () => "One real link covers the card; focus ring wraps the card."),
    ]),
    h(CardContent, null, () => "Tab to the link to see the card-level focus ring."),
  ]);
