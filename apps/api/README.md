# API layout

| Path                     | Purpose                                           |
| ------------------------ | ------------------------------------------------- |
| `v1/src/config/`         | Load validated runtime settings                   |
| `v1/src/types/`          | Shared TypeScript domain types                    |
| `v1/src/validations/`    | Zod schemas for runtime validation                |
| `v1/src/modules/`        | Feature-specific routes and services              |
| `v1/src/middleware/`     | Shared HTTP middleware, including error handling  |
| `v1/src/lib/`            | Shared helpers and integrations                   |
| `v1/drizzle/`            | Drizzle client, schema, and Kit configuration     |
| `v1/drizzle/migrations/` | Generated SQL migrations and Drizzle Kit metadata |
| `v1/src/static/`         | Static API assets                                 |

When implementing the server, keep application assembly in `v1/src/app.ts`, process startup in `v1/src/index.ts`, and environment parsing in `v1/src/config/`.

## PostgreSQL with Drizzle

See the [Drizzle guide](./v1/drizzle/README.md) for setup, migrations, and database operations.

## Express authentication

Copy `.env.example` to `.env` in this directory. Set `DATABASE_URL`, a persistent `BETTER_AUTH_SECRET` (generate with `openssl rand -base64 32`), `RESEND_API_KEY`, and a verified sender in `RESEND_FROM_EMAIL`. Set `BETTER_AUTH_URL` to the public **web origin** because the browser and emailed links reach Express through the web proxy.

From the repository root, run `pnpm --filter @repo/api db:migrate` and `pnpm --filter @repo/api dev`. Express listens on port 4000 by default. The web frontend runs on port 3000. The handler in `v1/src/modules/auth/auth.routes.ts` serves these routes:

| Method | Endpoint                            |
| ------ | ----------------------------------- |
| POST   | `/api/auth/sign-up/email`           |
| POST   | `/api/auth/sign-in/email`           |
| POST   | `/api/auth/send-verification-email` |
| GET    | `/api/auth/verify-email`            |
| GET    | `/api/auth/get-session`             |
| POST   | `/api/auth/sign-out`                |

Express also accepts `POST /login` (email and password) and `POST /signup` (name, email, and password) on port 4000. Both use the same Better Auth handlers as the canonical endpoints above. For the browser forms, open `/login` or `/signup` on the web frontend (port 3000).

See the [request telemetry guide](../../observability/README.md) for traces, metrics, logs and dashboard setup.

In development, the API starts with incomplete auth configuration and returns HTTP 503 on auth routes. The startup warning lists the settings to fix. Restart the API after updating its environment. Production startup requires all auth settings.

## Vault secrets on Kubernetes

The API and Drizzle Kit accept a flat JSON file rendered by Vault Agent. Set `VAULT_SECRETS_FILE=/vault/secrets/api.json` on the API container. Store `DATABASE_URL`, `BETTER_AUTH_SECRET` and `RESEND_API_KEY` as strings in Vault. Keep `BETTER_AUTH_URL`, `RESEND_FROM_EMAIL`, the port and other ordinary settings in deployment configuration. When the file setting is empty, local development reads the existing environment or `.env`. When set, the file is authoritative for database and auth secrets, including optional OAuth client secrets. Invalid JSON and unreadable mounts fail startup without echoing their contents.

The [infrastructure repo](../../infra) owns Vault installation, Kubernetes auth, service accounts, KV policies, and pod-template annotations. For example, with KV v2 and a role named `launchbase-api`, the deployment can render this mount:

```yaml
vault.hashicorp.com/agent-inject: "true"
vault.hashicorp.com/role: launchbase-api
vault.hashicorp.com/agent-inject-secret-api.json: kv/data/launchbase/api
vault.hashicorp.com/agent-inject-template-api.json: |
  {{- with secret "kv/data/launchbase/api" -}}
  {{ .Data.data | toJSON }}
  {{- end }}
```

Use a dedicated KV record containing only the API's three secrets. Bind the Vault role to the API service account and namespace and grant read access to that record. For the migration Job, use a separate role and database-only record rendered to the same path; set `vault.hashicorp.com/agent-pre-populate-only: "true"` so the Job can terminate. The API reads secrets at startup. Coordinate credential rotation with a rolling restart, accounting for existing database connections and sessions signed with the previous Better Auth secret.

## Google and GitHub sign-in

Configure each provider independently. Register a Google OAuth web application or GitHub OAuth App with the public web origin and the exact callback below. Put credentials in the repository root `.env` for Compose or `apps/api/.env` for standalone development.

| Provider | API settings                               | Development callback                             |
| -------- | ------------------------------------------ | ------------------------------------------------ |
| Google   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `http://localhost:3000/api/auth/callback/google` |
| GitHub   | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | `http://localhost:3000/api/auth/callback/github` |

Use the deployed HTTPS web origin for production callbacks and `BETTER_AUTH_URL`. With Vault enabled, put the optional client secrets in the mounted JSON and keep the client IDs in the environment. A provider is enabled when both values are set. After changing credentials, recreate the API container. Both sign-in and signup use the same provider flow and return to the home page.
