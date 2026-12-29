# Skeleton

Decorative loading placeholder. Variants: `text`, `circular`, `rectangular`; `width`/`height` size it. Pulse animation is removed under `prefers-reduced-motion`.

Wrap async content in `SkeletonRegion` for the handoff: it owns `aria-busy`, one visually hidden `role="status"` announcement, a minimum-display floor (default 300ms, `minDisplayMs={0}` disables) so fast loads do not flash, and an opacity-only crossfade (`--sb-motion-base`) to content. Under `prefers-reduced-motion` or `data-sb-motion="none"` the swap is instant. Fallback and content share one grid cell during the crossfade; match the fallback geometry to the content (or pass `minHeight`) so the swap causes no layout shift.

```tsx
import { Skeleton, SkeletonRegion } from "@steadyblocks/react"; // or @steadyblocks/vue, @steadyblocks/react-native
import "@steadyblocks/tokens/tokens.css";
import "@steadyblocks/tokens/display.css"; // web only

<SkeletonRegion
  loading={loading}
  label="Loading profile"
  minHeight={96}
  fallback={(
    <>
      <Skeleton variant="circular" width={40} />
      <Skeleton variant="text" width="70%" />
    </>
  )}
>
  <ProfileCard profile={profile} />
</SkeletonRegion>
```

Vue: same props, `fallback` and default slots. React Native: same props; the crossfade uses the provider comfort motion axis and is instant when motion is `none` or OS reduce-motion is on.

- Skeletons are always `aria-hidden`; the region announces loading once. Do not add a second status/spinner label inside the region.
- Children unmount while `loading` (Suspense-fallback semantics). For a background refetch of already-shown content, keep `loading={false}` instead of blanking it.
- The region never moves, delays or drops focus: content is focusable from the first crossfade frame, and the fallback must contain nothing focusable/pressable.
- Hand-rolling instead? The region itself must carry `aria-busy` plus status text, and the swap must respect reduced motion.
