# Jaeger API traces

Use Jaeger to inspect the duration and outcome of an Express request. The API sends spans to the OpenTelemetry Collector, which forwards them to Jaeger under the service name `launchbase-api`.

## Local setup

- Start Jaeger 2 with `--config=<mounted-config>` using this directory’s [config.yaml](config.yaml). It accepts OTLP/HTTP on port `4318` and serves the query UI on port `16686`.
- On the [Collector](../../opentelemetry/collector/config.yaml), set `JAEGER_OTLP_ENDPOINT=http://jaeger:4318` when the Jaeger container is reachable as `jaeger`. Configure the [API SDK](../../opentelemetry/sdk/README.md) to send to the Collector. Both receivers use port `4318` in their respective containers; only the Collector needs that port published for an API running on the host.
- Publish the Jaeger UI on loopback for local access. The development profile holds up to 5,000 traces in memory and loses them on restart.

## Find a request

1. With the API running locally, send `curl -i http://localhost:4000/api/auth/get-session`.
2. Open `http://localhost:16686`, select service `launchbase-api` and operation `GET /api/auth/get-session`, then choose **Find Traces**. Allow time for batch export.
3. Open the server span. Check its duration and `http.response.status_code`. A rejected sign-in can have HTTP status 403 without an error span status. The middleware marks 5xx responses and interrupted connections as errors; an interrupted connection carries `error.type=connection_closed`.
4. Copy the trace ID into the [Loki trace lookup](../../logs/loki/queries.md#follow-a-jaeger-trace) to see the completion log in the same time window.

If a login trace is missing, search both `POST /login` and `POST /api/auth/sign-in/email`. If the service itself is missing, widen the time window, confirm the API’s OTLP endpoint is set, and inspect the Collector for export errors reaching Jaeger.
