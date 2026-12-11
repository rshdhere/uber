# Clear, compact code

Write a few straightforward lines when they solve the problem. Prefer descriptive names and focused functions. Keep validation, error handling and edge cases intact. Add a code comment only when it explains a necessary detail that clear names and structure cannot convey, such as an ordering constraint or the reason for a workaround. Keep it to one line when possible. Omit comments that merely restate the code.

For HTTP endpoints, follow the existing contract. Typical responses include 200 for success, 201 for creation, 204 for success without a body, 400 for invalid input, 401 for missing or invalid authentication, 403 for insufficient permission, 404 for missing resources, and 409 for conflicts. Use 500 for unexpected server failures. Give clients actionable, safe errors and preserve framework-managed auth responses and cookies.

When an API route, status, or request lifecycle changes, update the affected telemetry labels, dashboards, alerts and observability guide in the same change. Verify representative success and failure responses against their emitted spans, metrics and correlated logs. Keep label cardinality bounded and exclude credentials and user data.

For HTTP tracing, preserve incoming W3C trace context and name spans by method and stable route template. Record the final HTTP status for completed responses. Mark server failures and early disconnects as span errors, and record an early disconnect once without inventing a status. Verify that the completion log carries the same trace ID. Keep raw URLs, query strings, tokens, request bodies and user identifiers out of telemetry. Follow the [request trace guide](../../observability/traces/README.md) when implementing or reviewing these changes.

Every Express API route file must use `<name>.routes.ts`, every API service file must use `<name>.service.ts`, and every Express middleware file must use `<name>.middleware.ts`. Apply these suffixes to both shared and feature-specific implementations. Check filenames when creating, renaming, or reviewing these files.

Every agent must read and follow the [commit-message skill](../skills/commit-message/SKILL.md) whenever drafting, suggesting, editing, or submitting a Git commit message. This applies to every commit type, including amendments, even when the user only asks for a suggested message.

Before every push, format the Prettier-supported files changed in the outgoing commits with `pnpm exec prettier --write <files>`. Include formatting fixes in the commits and run `pnpm exec prettier --check <files>` against the final versions. Push only after the check passes. Respect the repository’s Prettier configuration and ignore rules.

Place TypeScript contracts shared across API modules in `apps/api/v1/src/types/<domain>.ts`. Use `import type` for type-only dependencies. Derive types from the owning Zod schema, database model, or library API when available. Keep implementation-only types beside their consumer and runtime validation in `src/validations/`.

## Context remaining

When the reported remaining context falls below 60%, promptly tell the user: “Less than 60% of this chat’s context remains. Please create a new chat.” Include a short handoff with the current task, completed work, and next step. Give this reminder once per chat and let the user decide when to switch. If the client provides no reliable context reading, do not guess a percentage.
