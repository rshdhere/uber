# Drizzle runtime and tooling

Scope: `apps/api/v1/drizzle/src/`

Keep the shared pool and database client in `client.ts` and Kit configuration in `drizzle.config.ts`. Reuse the pool across requests and close it during shutdown. Resolve Kit schema and migration paths from the API workspace and verify discovery with the package script.
