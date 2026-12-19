# Architecture

One neutral core spec per component (tokens, states, ARIA, keyboard, agent rules; no framework imports) with thin adapters per framework. Registry + llms.txt + MCP expose the same contracts to AI coding agents. Migration from Tailwind/shadcn is phased and reversible: tokens first, then primitives, then blocks.
