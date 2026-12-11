# Shared types

Scope: `apps/api/v1/src/types/`

Place types used across API modules in `<domain>.ts`. Derive them from the owning library, Zod schema or database model, and use `import type` where appropriate. Keep single-consumer types with their implementation. Verify the type change through its consumers.
