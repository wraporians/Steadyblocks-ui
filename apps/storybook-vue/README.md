# Storybook (Vue)

Stories live beside the adapter in `packages/vue/stories/`. This app only
hosts them with the token CSS loaded.

```sh
pnpm --filter @steadyblocks/storybook-vue storybook        # dev, port 6007
pnpm --filter @steadyblocks/storybook-vue build-storybook  # static build
```
