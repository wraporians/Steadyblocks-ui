# React Native adapter

`@wrapcraft/react-native` — same core specs and 12 comfort palettes as web, mapped to native primitives. No DOM, no CSS: tokens are plain JS values, styling is `StyleSheet`, accessibility uses RN props (`accessibilityRole`, `accessibilityLabel`, `accessibilityState`, `accessibilityHint`) instead of ARIA.

```tsx
import { WrapcraftProvider, Button, Input, Card, CardHeader, CardTitle, CardContent, CardFooter } from "@wrapcraft/react-native";

export default function App() {
  return (
    <WrapcraftProvider palette="ocean-depth" mode="system">
      <Card>
        <CardHeader><CardTitle>Sign in</CardTitle></CardHeader>
        <CardContent>
          <Input label="Email" keyboardType="email-address" autoComplete="email" required
            description="Work email only." error={error} />
        </CardContent>
        <CardFooter><Button loading={saving} onPress={save}>Save changes</Button></CardFooter>
      </Card>
    </WrapcraftProvider>
  );
}
```

## Theming

- `WrapcraftProvider` takes `palette` (12 palettes, default `comfort-sage`) and `mode`: `"system"` (default, follows OS Appearance via `useColorScheme`), `"light"` or `"dark"`.
- Components also work without a provider: Comfort Sage following the OS colour scheme.
- `useWrapcraftTheme()` returns `{ palette, mode, tokens }`. Tokens are JS values from `@wrapcraft/tokens` (`getNativeTokens(palette, mode)`, plus `spacing`, `radius`, `fontSize`) — never hard-code colours.

## Components (this adapter)

- **Button** — `Pressable`, variants primary/secondary/ghost/danger, sizes sm/md/lg. Loading keeps the label, shows `ActivityIndicator`, sets `accessibilityState={{ disabled: true, busy: true }}`. String children become the `accessibilityLabel`; icon-only buttons must pass `accessibilityLabel`. Touch target ≥44dp (sm is 36dp + `hitSlop`).
- **Input** — visible label `Text` + `TextInput`. `description`/`error` feed `accessibilityHint`; error also renders alert text (`role="alert"`, polite live region) and `aria-invalid` — never colour alone. `disabled`/`readOnly` map to `editable={false}`. Set `keyboardType`, `autoComplete`, `textContentType` for the data collected.
- **Card** — `View` parts (Header/Title/Description/Content/Footer), variants elevated/outlined/flat. `CardTitle` is `accessibilityRole="header"`. The card is never a press target; put a real `Button`/`Pressable` inside.
- **Dialog** — not in this adapter yet; native `Modal` version follows the same core spec in a later PR.

## Stories and tests

- Stories live in `packages/react-native/stories/` for Storybook React Native (on-device / Expo). No Storybook RN app is wired in this repo yet.
- Tests are SSR-safe unit tests over the pure logic layer (`src/logic.ts`, no `react-native` imports) and run in plain Node. On-device rendering, VoiceOver/TalkBack and Expo visual checks are preview-gated before release.
