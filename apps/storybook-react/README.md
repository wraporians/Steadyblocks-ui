# Storybook (React)

Stories live beside the adapter in `packages/react/stories/`. This app only
hosts them with the token CSS loaded.

```sh
pnpm --filter @steadyblocks/storybook-react storybook        # dev, port 6006
pnpm --filter @steadyblocks/storybook-react build-storybook  # static build
```
