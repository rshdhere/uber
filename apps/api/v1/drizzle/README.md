# PostgreSQL with Drizzle

Run the commands below from `apps/api`. On first setup, copy `.env.example` to `.env` and set `DATABASE_URL` to your development PostgreSQL database. Run `pnpm db:migrate` to apply the checked-in migrations.

## Files

| Path                                         | Purpose                                                             |
| -------------------------------------------- | ------------------------------------------------------------------- |
| [schema/](./schema/)                         | Table definitions and constraints                                   |
| [src/client.ts](./src/client.ts)             | Shared database client and PostgreSQL connection pool               |
| [drizzle.config.ts](./src/drizzle.config.ts) | Drizzle Kit configuration, with paths relative to the API directory |
| [migrations/](./migrations/)                 | Versioned SQL and schema snapshots                                  |

## Commands

| Command                                   | When to use it                                                                                                             |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `pnpm db:generate --name=add_user_status` | After editing the schema, generate a migration. Replace the example name with a short description of the change.           |
| `pnpm db:migrate`                         | Apply pending checked-in migrations to the database selected by `DATABASE_URL`.                                            |
| `pnpm db:push`                            | Synchronize a disposable development database directly while experimenting. Shared environments use checked-in migrations. |

## Shipping a schema change

1. Add or edit a module under `schema/`, such as [schema/users.ts](./schema/users.ts). Export its table definitions. Drizzle Kit discovers TypeScript files in this directory and its subdirectories. Generate a named migration.
2. Review the generated SQL, especially defaults, constraints, and changes to existing rows. Keep its timestamped directory and snapshot together.
3. Apply the migration to a disposable database with representative data and run the affected queries.
4. Commit the schema, SQL, and snapshot together. Apply pending migrations during deployment before starting application code that depends on the change. Correct an already-applied migration with a new migration.

## Row operations

Use the unique email to select the intended user. Inside `db.transaction(async (tx) => { ... })`, use the transaction client for each operation.

| Operation | Example                                                                           |
| --------- | --------------------------------------------------------------------------------- |
| Create    | `await tx.insert(usersTable).values({ name: "John", age: 30, email })`            |
| Read      | `await tx.select().from(usersTable).where(eq(usersTable.email, email))`           |
| Update    | `await tx.update(usersTable).set({ age: 31 }).where(eq(usersTable.email, email))` |
| Delete    | `await tx.delete(usersTable).where(eq(usersTable.email, email))`                  |

A successful transaction commits its writes together. Throwing inside the callback rolls back its writes. For an independent query, use the `db` client in place of `tx`. Close the pool when a script finishes or the server shuts down.
