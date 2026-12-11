# Module boundaries

Mount Express routers in `apps/api/v1/src/app.ts`. Keep transport code in `<feature>.routes.ts` and business behavior in `<feature>.service.ts`. Keep runtime settings in `src/config/`, Zod schemas in `src/validations/`, and shared domain types in `src/types/`.

## Choosing a protocol

Before introducing a transport, identify its producer, its first consumer, and the requirement that justifies it. Keep the existing Express HTTP contract for browser authentication and straightforward resource operations.

- Choose gRPC for typed service-to-service calls or streaming. Define messages and services in `contracts/proto/<domain>/v1/`. Specify deadlines, cancellation, and retry semantics with the caller.
- Use Protocol Buffers on their own for typed binary events or files. Preserve field numbers and reserve removed fields’ names and numbers.
- Choose GraphQL when consumers need different selections of related data. Put schemas in `contracts/graphql/` and keep resolver authorization, batching, pagination, and query-cost controls in the API.

For contract changes, check compatibility against existing consumers and document any migration steps. See the [API contract guide](../../contracts/README.md).
