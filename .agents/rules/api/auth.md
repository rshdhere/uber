# Authentication

Scope: `apps/api/v1/src/modules/auth/`

Keep the Express login and signup aliases consistent with their Better Auth handlers. Preserve request bodies, verification requirements, cookies and callback URLs. When touching this flow, exercise unverified sign-in, verification and session behavior. Use intercepted mail for local checks and keep tokens out of logs.
