# API LogQL cookbook

Run these queries in Grafana Explore with the Loki data source. Use a range query for individual requests and an instant query for a count over the last five minutes.

## Find API logs

```logql
{service_name="launchbase-api"}
```

## Investigate rejected sign-ins

Include both Express and Better Auth paths. This returns finished requests with a client error.

```logql
{service_name="launchbase-api"} | http_request_method="POST" | http_route=~"/login|/api/auth/sign-in/email" | http_response_status_code=~"4[0-9]{2}"
```

## Count server errors by route

```logql
sum by (http_route) (
  count_over_time({service_name="launchbase-api"} | http_response_status_code=~"5[0-9]{2}" [5m])
)
```

## Find interrupted responses

```logql
{service_name="launchbase-api"} | error_type="connection_closed"
```

## Follow a Jaeger trace

Replace the example trace ID with the ID copied from Jaeger and select a time window containing that trace.

```logql
{service_name="launchbase-api"} | trace_id="0123456789abcdef0123456789abcdef"
```
