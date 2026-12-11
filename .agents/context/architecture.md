# Codebase map

| Boundary | Where to start |
| --- | --- |
| Browser | The [auth form](../../apps/web/app/auth-form.tsx) calls the Better Auth client. The [Next.js rewrite](../../apps/web/next.config.js) forwards canonical auth requests to Express. |
| API runtime | [index.ts](../../apps/api/v1/src/index.ts) initializes telemetry and owns the listener. [app.ts](../../apps/api/v1/src/app.ts) orders middleware, mounts the router, and handles missing development auth configuration. |
| Feature behavior | Follow the [sign-in walkthrough and module placement guide](../../apps/api/v1/src/modules/README.md) from the Express route through its handler to Better Auth, Drizzle, and Resend. |
| HTTP contract | [OpenAPI](../../apps/api/v1/src/static/openapi.yaml) describes the browser auth operations. The [development gateway](../../docker/dev/gateway.conf) serves Swagger and forwards its requests to Express. |
| Go API v2 | [Echo router](../../apps/api/v2/internal/router/router.go) serves versioned system endpoints. [HTTP telemetry](../../apps/api/v2/internal/telemetry/http.go) exports to the shared Collector. |
| Other workspaces | [apps/docs](../../apps/docs/) runs the documentation app. [packages/ui](../../packages/ui/) owns shared UI components. |
| Runtime evidence | Use the [observability guide](../../observability/README.md) to follow the completed request across traces, metrics, and logs. |
