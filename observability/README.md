# API request telemetry

Set `OTEL_EXPORTER_OTLP_ENDPOINT` in the Express environment to the base URL of a reachable OTLP/HTTP Collector, for example `http://localhost:4318`, and restart the API. Leaving it empty disables export. The service name is `launchbase-api`. Only the Express process reports the request, including requests forwarded by the web proxy.

See the [Express SDK settings](opentelemetry/sdk/README.md) for a local exporter profile and an end-to-end check.

Each request emits a server span, a duration histogram observation in seconds and a completion log carrying the same trace context. The histogram count gives request volume. Filter by `http.route`, `http.request.method` and `http.response.status_code`. Aborted requests carry `error.type=connection_closed`. The login and signup aliases have their own labels. Known Better Auth endpoints are distinguished within the wildcard route. Unknown auth paths share one label. Credentials, verification links, headers, bodies and query strings are excluded.

See the [API log guide](logs/README.md) for field meanings, LogQL queries, and missing-log troubleshooting.

See the [API trace guide](traces/README.md) for span fields, request timing and trace correlation.

## Follow one local request

With Compose running, send a session lookup through the web gateway. It works as a telemetry example even when auth returns 503.

```sh
curl -s -o /dev/null -w 'HTTP %{http_code}\n' http://localhost:3000/api/auth/get-session
```

1. Open the [Grafana dashboard](http://localhost:3003/d/launchbase-http) and select `launchbase-api` and `dev`. After export and scraping, **Total requests** shows the latest cumulative count across routes for that service and environment. Restarts and stale series can reduce it. **Requests in range (estimate)** uses sampled counter increases over the time picker’s window.
2. Open [Grafana Explore](http://localhost:3003/explore), choose **Loki**, switch to **Code**, and run `{service_name="launchbase-api"} | http_route="/api/auth/get-session"`. Expand the newest completion log to see the HTTP status and copy its `trace_id`.
3. Open [Jaeger](http://localhost:16686) and enter that ID in **Trace ID**. Open the server span to inspect duration, route, and status. To browse other requests, select the service under **Search**, choose an operation and lookback, then click **Find Traces**.
4. In Grafana Explore, select **Tempo**, choose **TraceQL**, and paste the same trace ID to open its spans. To search by service, enter `{ resource.service.name = "launchbase-api" }`. Compose exports each new trace to both Tempo and Jaeger. Tempo stores traces locally with 24-hour retention; recreating its container clears them.
5. Open [Prometheus](http://localhost:9090) and run the expression below in Table view to see which routes and statuses contribute to the total. Check [Targets](http://localhost:9090/targets) if fresh requests never appear.

```promql
sum by (http_route, http_response_status_code) (
  http_server_request_duration_seconds_count{job="launchbase-api",deployment_environment_name="dev"}
)
```

## Collector and dashboards

Use the Collector Contrib distribution with [config.yaml](opentelemetry/collector/config.yaml) in the infrastructure deployment. Set `JAEGER_OTLP_ENDPOINT` to the Jaeger OTLP/HTTP origin and `LOKI_OTLP_ENDPOINT` to the Loki OTLP base URL (for example `http://loki:3100/otlp`). Use private network addresses for the receiver and scrape endpoint. For a single-node development stack, run the backends on a private container network with these configs:

| Backend                                      | Startup and Collector destination                                                                                                                                                                                           | Check an API request                                                                                                                              |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Loki 3 config](logs/loki/config.yaml)       | Start Loki with `-config.file=<mounted-config>`, mount a writable volume at `/var/lib/loki`, and set `LOKI_OTLP_ENDPOINT=http://loki:3100/otlp`. This profile uses single-tenant mode and accepts OTLP structured metadata. | In Grafana Explore, query `{service_name="launchbase-api"} \| http_route="/login"` after a login request.                                         |
| [Jaeger 2 config](traces/jaeger/config.yaml) | Start Jaeger with `--config=<mounted-config>` and set `JAEGER_OTLP_ENDPOINT=http://jaeger:4318`. In-memory storage retains up to 5,000 traces and resets on restart.                                                        | In the Jaeger UI on port 16686, select service `launchbase-api` and operation `POST /login`. Use the trace ID to find the corresponding Loki log. |

Start Prometheus with `--config.file=<mounted-scrape.yaml>` using the [starter config](metrics/prometheus/scrape.yaml), or copy its job into an existing `scrape_configs` list. The job scrapes the Collector every 15 seconds. Adjust the hostname for your network and keep the job name used by Grafana. In Prometheus, check that `up{job="launchbase-api"}` returns 1. Send API traffic and check that `http_server_request_duration_seconds_count` appears after a metric export and scrape. Import the [Grafana dashboard](dashboards/grafana/http.json) and select that Prometheus data source. Use Jaeger to inspect a request span and Loki to find its completion log by trace ID.

For Datadog or New Relic, load the corresponding additional Collector config from `opentelemetry/collector/` after the base config using a second `--config` argument. Set the referenced credentials in the Collector environment. Use the endpoint for your New Relic region or your Datadog site. Each overlay adds that vendor to all three pipelines. To enable both together, merge their exporters into each pipeline list. Production deployment and credentials belong in the infrastructure repository.

Import the [Datadog dashboard JSON](dashboards/datadog/http.json) into a dashboard. Its panels query the duration distribution by route. Enable percentile aggregations for `http.server.request.duration` in the Datadog Metrics Catalog for the p95 panel.

For New Relic, use the numeric account ID shown in your New Relic account settings. Before importing the [dashboard JSON](dashboards/newrelic/http.json), run the following from the repository root with `NEW_RELIC_ACCOUNT_ID` set to that ID. Import the generated file.

```sh
jq --argjson id "${NEW_RELIC_ACCOUNT_ID:?Set the receiving New Relic account ID}" \
  '(.pages[].widgets[].rawConfiguration.nrqlQueries[]).accountId = $id' \
  observability/dashboards/newrelic/http.json > /tmp/launchbase-newrelic.json
```

All three dashboards show request rate, HTTP 5xx rate and p95 duration by route. An early disconnect contributes to volume and latency and has no HTTP status.

After a route change, send a representative successful and failed request and check the route label, status, histogram count and trace/log correlation. Verify that dynamic path segments and sensitive inputs never become labels.

OAuth starts use the route label `/api/auth/sign-in/social`. Google and GitHub callbacks share `/api/auth/callback/:id`. Inspect request counts by route and status. Keep callback query parameters out of spans and logs.

## Go API v2

Requests to `http://localhost:3000/api/v2/status` pass through the gateway to Echo. The Go SDK emits OTLP/HTTP traces, a seconds-based HTTP duration histogram, and one completion log per request to the same Collector as Express. In the Grafana HTTP dashboard select `launchbase-api-v2` under **API service**. In Jaeger select the same service. In Loki use `{service_name="launchbase-api-v2"}` and inspect the trace ID. Application log messages and severity also reach Loki through the Collector. Request-scoped log entries carry the active trace context. The dev stack only needs its configured OTLP endpoint.

For a local check, request the status endpoint and a missing path under `/api/v2/`. Expect 200 when PostgreSQL and Redis are available and 404 for the missing path. After export and scrape, query `http_server_request_duration_seconds_count{job="launchbase-api-v2"}` in Prometheus. The status route and the unmatched route should appear separately.

## Compare deployment environments

Set `LAUNCHBASE_ENVIRONMENT` on **both API processes** to the exact GitHub deployment environment name. Use the same setting for every replica. Compose defaults to `dev`; standalone exporters use `unknown` if the variable is missing. Keep the Collector endpoint appropriate for each deployment. To compare environments in one dashboard, route their telemetry to the same monitoring backends.

| Environment                               | Workload                        |
| ----------------------------------------- | ------------------------------- |
| `dev`                                     | Development                     |
| `testing-I (systems-integration-testing)` | Integration testing             |
| `testing-II (performance-testing)`        | Performance testing             |
| `staging/pre-production`                  | Pre-production                  |
| `production`                              | Live traffic                    |
| `disaster-recovery`                       | Recovery exercises and failover |

In Grafana select **Environment** and **API service** to view request volume, errors and latency for that pair. Data appears after the selected API receives traffic and exports metrics. The selector applies to samples collected with the environment label.

Both APIs attach `deployment.environment.name` to traces, metrics and logs at the resource level. Inspect that attribute in Jaeger. In Loki, use a query such as `{service_name="launchbase-api-v2"} | deployment_environment_name="staging/pre-production"` and follow the trace ID. In Prometheus the corresponding label is `deployment_environment_name`. The New Relic dashboard filters by the original attribute; in Datadog select the corresponding normalized `env` tag.

## Alertmanager and incident.io Basic

Follow the [incident.io setup and verification guide](alerts/README.md) to connect Prometheus, configure Slack and on-call, and publish a status page.
