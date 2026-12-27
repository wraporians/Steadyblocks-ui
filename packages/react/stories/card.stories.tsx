import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../src/index.js";
export default { title: "Components/Card", component: Card };
export const Elevated = () => (
  <Card style={{ maxWidth: 380 }}>
    <CardHeader>
      <CardTitle>Comfort Sage</CardTitle>
      <CardDescription>Softened dark theme, AA contrast in every state.</CardDescription>
    </CardHeader>
    <CardContent>4 curated palettes × light/dark, driven by semantic tokens.</CardContent>
    <CardFooter>
      <Button>Use theme</Button>
      <Button variant="ghost">Preview</Button>
    </CardFooter>
  </Card>
);
export const Outlined = () => (
  <Card variant="outlined" as="article" style={{ maxWidth: 380 }}>
    <CardHeader><CardTitle as="h2">Outlined article card</CardTitle></CardHeader>
    <CardContent>Self-contained item semantics via as="article".</CardContent>
  </Card>
);
export const Flat = () => (
  <Card variant="flat" style={{ maxWidth: 380 }}>
    <CardHeader><CardTitle>Flat</CardTitle></CardHeader>
    <CardContent>No border, no shadow.</CardContent>
  </Card>
);
export const StretchedLink = () => (
  <Card style={{ maxWidth: 380 }}>
    <CardHeader>
      <CardTitle>
        <a className="sb-card__link" href="#card">Whole-card link</a>
      </CardTitle>
      <CardDescription>One real link covers the card; focus ring wraps the card.</CardDescription>
    </CardHeader>
    <CardContent>Tab to the link to see the card-level focus ring.</CardContent>
  </Card>
);
