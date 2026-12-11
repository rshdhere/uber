# Feature modules

## Decide where a change belongs

Extend the module that owns the behavior. For example, an operation that resends an account verification email belongs to auth, even if a different screen calls it. An additional route spelling for the same operation should delegate to the existing handler.

Create `apps/api/v1/src/modules/<feature>/` when a distinct application capability needs its own behavior and HTTP entry point. A first endpoint for managing business listings would justify a listings module. A second auth endpoint, a new database table used by auth, or a larger route file does not by itself establish a new capability.

## Place routes and handlers

- Mount the feature router in [app.ts](../app.ts). Keep server startup and shutdown in [index.ts](../index.ts). Check middleware order and any configuration-dependent fallback that handles the same paths.
- Register methods and paths in `<feature>.routes.ts`. A handler is the function Express invokes for a matching request. Keep short handlers beside their route. Reuse the configured library handler when it already owns validation, status codes, headers, and cookies.
- Put application decisions and service integrations in `<feature>.service.ts`. Add a service function when there is behavior for it to own. Use [middleware](../middleware/) for shared request lifecycle behavior. Follow the [API folder rules](../../../../../.agents/rules/api/README.md) for validation, shared types, and database changes.

## Trace a sign-in

1. The [web form](../../../../web/app/auth-form.tsx) calls `authClient.signIn.email`. The [Next.js rewrite](../../../../web/next.config.js) forwards `/api/auth/sign-in/email` to Express. The web page at `/login` and the Express alias `POST /login` are separate entry points.
2. [app.ts](../app.ts) installs request telemetry before mounting the auth router. When auth configuration is missing in development, the fallback answers auth requests with HTTP 503.
3. The [auth router](auth/auth.routes.ts) passes the canonical path to Better Auth through `toNodeHandler`. For the Express alias, it changes the pathname and delegates to the same configured handler.
4. The [auth service](auth/auth.service.ts) configures Better Auth with Drizzle, email verification, and Resend. Better Auth owns the sign-in response and session cookie. The [telemetry middleware](../middleware/request-telemetry.middleware.ts) records the outcome when the response closes.

## Verify a route change

Check the method, effective path, response body, status, and cookie behavior through the caller that uses the route. Exercise a successful request and a relevant failure. For an alias, exercise its canonical path too. Update the [OpenAPI contract](../static/openapi.yaml) and affected consumers when their contract changes. Follow the [observability guide](../../../../../observability/README.md) to check the route label and correlate the request with its completion log.

The API type check is `pnpm --filter @repo/api check-types` from the repository root. See the [test suites](../../../../../tests/README.md) for HTTP integration and browser checks. Record which request cases you exercised when reviewing a change.
