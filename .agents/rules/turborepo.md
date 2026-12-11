# Turborepo tasks and caching

Apply these rules when changing package scripts, task definitions, build inputs, environment variables, or CI commands. Use the documentation bundled with the installed Turbo version as directed in the root AGENTS.md.

## Define the task and its dependencies

- Put the executable script in its owning package. Keep shared task defaults in the root `turbo.json` and workspace-specific settings in a package config extending `["//"]`.
- Model actual prerequisites. For example, `^build` runs dependency packages’ builds first. Declare workspace dependencies in the consuming package manifest so Turbo can discover the edges.
- Package-level arrays replace inherited arrays. When adding to a shared list, put `$TURBO_EXTENDS$` first and inspect the resolved definition.

## Choose what to cache

- Cache a task only when the same declared inputs produce the same result and replaying the result is sufficient. Use `cache: false` for database writes, deployments, and other external side effects. Keep long-running servers persistent and uncached. The API’s `db:migrate`, `db:push`, and `start` tasks illustrate these boundaries.
- When customizing `inputs`, retain `$TURBO_DEFAULT$` unless deliberately replacing the default file set. Include configuration, schemas, and other files the task reads. Scope shared inputs to the consuming tasks where possible. A global dependency invalidates every task when it changes.
- Declare the files downstream consumers need restored on a cache hit. Output globs are package-relative. The Next.js build caches `.next/**` and excludes `.next/cache/**` and `.next/dev/**`. A check that only reports success can cache its logs without file outputs. If another task consumes generated files, declare those outputs.
- Put environment values that affect a cached result in `env`. The web build hashes `API_ORIGIN` because it changes the generated rewrite. Use `passThroughEnv` for values a task needs at runtime whose changes do not affect its cached result. Include relevant dotenv files in task inputs when read from disk.
- Treat Remote Cache artifacts and replayed logs as shared data. Keep credentials, private environment files, and sensitive request data out of outputs and logs. Supply Remote Cache credentials through the CI secret store.

## Verify a change

1. Inspect the resolved plan with `pnpm exec turbo run build --filter=@repo/web --dry=json`. Substitute the affected task and package. Check dependencies, inputs, outputs, environment keys, and cache settings.
2. For cache behavior changes, run the exact revision twice in an isolated checkout with caching enabled. Confirm reuse with unchanged inputs and a miss after changing a meaningful input. For artifact-producing tasks, verify the required files restore on a hit.
3. Diagnose unexpected misses by comparing run summaries from `--summarize`. Use Codex Cloud for heavy builds. Report separately what the dry run established and what an actual cache hit restored.
