# Feature modules

Scope: `apps/api/v1/src/modules/`

Group each feature in its own folder. Put HTTP routing in `<feature>.routes.ts` and application behavior in `<feature>.service.ts`. Mount the router in `src/app.ts`. When an endpoint changes, verify its status, response and telemetry and update affected consumers.

Before creating a folder, identify the capability that owns the behavior and look for an existing module serving it. Use the [module placement guide and sign-in walkthrough](../../../apps/api/v1/src/modules/README.md) for route aliases, handler placement, service responsibilities, and verification.
