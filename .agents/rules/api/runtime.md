# Express runtime

Scope: `apps/api/v1/src/`

Assemble middleware and routers in `app.ts`. Keep listening, signal handling and resource cleanup in `index.ts` so importing the app does not open a port. When changing startup order, verify telemetry initializes before request instruments. Exercise graceful shutdown if resource ownership changes.
