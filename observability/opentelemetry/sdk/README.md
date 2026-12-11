# Express OpenTelemetry SDK

Copy the settings from [local.env.example](local.env.example) into the API environment and restart Express. Use the Collector's network hostname in place of `localhost` when the API and Collector run in separate containers. Leave `OTEL_EXPORTER_OTLP_ENDPOINT` empty to disable the SDK.

The [SDK bootstrap](../../../apps/api/v1/src/lib/telemetry.ts) sets the service name to `launchbase-api`. The [API entry point](../../../apps/api/v1/src/index.ts) starts it before loading request instruments and flushes it during graceful shutdown. The [request middleware](../../../apps/api/v1/src/middleware/request-telemetry.middleware.ts) emits the span, completion log, and duration observation.

To check the connection, send `GET /api/auth/get-session` to Express. After the export interval, look for the operation in Jaeger, the same trace ID in Loki, and a request count for that route in Prometheus. Backend setup and queries are in the [observability guide](../../README.md).
