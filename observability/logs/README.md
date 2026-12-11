# API request logs

To follow one request, open the Loki data source in Grafana Explore, select the request’s time window, and run a query from the [LogQL cookbook](loki/queries.md). Expand the matching entry and copy its `trace_id` into Jaeger.

## What the API records

The [Express middleware](../../apps/api/v1/src/middleware/request-telemetry.middleware.ts) emits one completion record when a response closes. Its body is `HTTP request completed`. The SDK sends it to the Collector, whose logs pipeline forwards it to Loki.

| Loki field                          | How to interpret it                                                                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `service_name`                      | Select the API stream with `launchbase-api`.                                                                                         |
| `http_request_method`, `http_route` | The method and route template. Browser sign-ins use the canonical Better Auth path; direct Express calls can use the alias.          |
| `http_response_status_code`         | The status of a finished response. A 403 on login can indicate an unverified account. The status alone does not establish the cause. |
| `error_type`                        | `connection_closed` means the response closed before completion. There is no final status on this record.                            |
| `trace_id`, `span_id`               | Correlate the log with the request span. Keep these high-cardinality values as structured metadata.                                  |

The middleware emits 4xx completion records at INFO and 5xx or interrupted requests at ERROR. Filter on HTTP status to investigate rejected requests. OTLP request logs exclude query strings, bodies, cookies and credentials. Startup and shutdown messages currently go to process stdout or stderr.

## When a request is missing

1. Send `GET /api/auth/get-session` to Express, allow time for batch export, and widen the Grafana time window. Start with the service-only selector.
2. If all signals are missing, check the API’s [SDK environment](../opentelemetry/sdk/README.md) and connectivity to the Collector’s OTLP/HTTP receiver.
3. If spans arrive but logs do not, inspect the Collector’s logs exporter errors. Check the Loki destination ends in `/otlp`, that its `/ready` endpoint returns 200, and that [the Loki config](loki/config.yaml) enables structured metadata.
4. If a service-only query works, expand one entry and inspect its fields before narrowing the query. Check both the alias and canonical route for sign-in and signup.

Loki normalizes dots in OTLP attribute names to underscores. Filter structured metadata after the stream selector. [Grafana OTLP mapping](https://grafana.com/docs/loki/latest/send-data/otel/) · [Structured metadata queries](https://grafana.com/docs/loki/latest/get-started/labels/structured-metadata/)
