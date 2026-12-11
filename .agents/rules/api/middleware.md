# Express middleware

Scope: `apps/api/v1/src/middleware/`

Name each implementation `<name>.middleware.ts`. Mount it in the order its behavior requires. Each request path should either complete the response or delegate to the next handler. For request telemetry, record completion once, handle disconnects, and use bounded route labels. Exercise both an accepted request and a relevant failure.
