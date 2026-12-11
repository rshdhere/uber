# Migration history

Scope: `apps/api/v1/drizzle/migrations/`

From `apps/api`, generate a named migration with `pnpm db:generate --name=<description>`. Review and commit its SQL and snapshot together. Keep applied migrations immutable and make corrections in a later migration. Validate the upgrade on a disposable database with representative rows. This rule covers all timestamped migration directories.
