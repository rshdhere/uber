# Bug fix

Reproduce the failure with a minimal request or fixture. Trace the failing boundary, correct it, then repeat the original case and a nearby success case. Use the debugging skill for difficult failures.

For HTTP failures, follow the [codebase map](../context/architecture.md) from the caller through any proxy, middleware, route, and service. If the handler delegates to a library, check the method, path, status, and headers at that boundary.
