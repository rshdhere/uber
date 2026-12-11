# Go API v2

Launchbase v2 uses Echo and is distributed under the [MIT license](LICENSE). The root Compose configuration provides the development settings and runs the HTTP service and its Asynq worker. Local mode uses the existing development PostgreSQL database without applying Go migrations. V1 continues to own email and social sign-in. V2 currently publishes system routes only. The gateway and direct port 8080 both use the `/api/v2` prefix. See the [telemetry guide](../../../observability/README.md#go-api-v2).

## Development

Run `docker compose up -d --build` from the repository root. Open [the health endpoint](http://localhost:3000/api/v2/status) or [the API reference](http://localhost:3000/api/v2/docs). For standalone development, copy `.env.example` to `.env`, configure PostgreSQL and Redis, and run `go run ./cmd/launchbase` from this directory. Set `OTEL_EXPORTER_OTLP_ENDPOINT` to the reachable OTLP/HTTP Collector origin to enable export.

Echo routes live in `internal/router`, HTTP handlers in `internal/handler`, and application and storage logic in `internal/service` and `internal/repository`. The status endpoint checks PostgreSQL and Redis and returns HTTP 503 when a dependency is unhealthy.
