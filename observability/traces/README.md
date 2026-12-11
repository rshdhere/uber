# API request traces

Use a trace to inspect one Express request: which route handled it, how long the server took, and how the response ended. The [request middleware](../../apps/api/v1/src/middleware/request-telemetry.middleware.ts) starts a server span before routing and ends it when the connection closes. A valid incoming W3C `traceparent` lets the request continue an upstream trace.

## Reading a span

| Signal                      | Meaning                                                                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Service and operation       | Search for `uber-api` and the method plus route, such as `POST /login`. Browser sign-ins use `POST /api/auth/sign-in/email`.                                       |
| `http.response.status_code` | The final HTTP status for a finished response. A 403 can explain a rejected sign-in even when the span status is unset.                                            |
| Error span status           | The server returned a 5xx response or the connection closed early. An interrupted response carries `error.type=connection_closed` in place of a final HTTP status. |
| Trace ID                    | Use the ID and the same time window to find the corresponding [completion log in Loki](../logs/loki/queries.md#follow-a-jaeger-trace).                             |

Span duration measures the full request. Attributing time specifically to PostgreSQL or email delivery would require child spans around those calls.

## Following the trace

Enable the [API SDK](../opentelemetry/sdk/README.md), confirm the [Collector traces pipeline](../opentelemetry/collector/config.yaml) points to the backend, then follow the [Jaeger walkthrough](jaeger/README.md) to find a test request. When adding an endpoint, check that its span uses a stable route label and excludes identifiers, credentials, and query parameters.
