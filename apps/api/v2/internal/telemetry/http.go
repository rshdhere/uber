// Package telemetry exports the same HTTP signals as the Express API.
package telemetry

import (
	"context"
	"errors"
	"os"
	"time"

	"github.com/labstack/echo/v4"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/codes"
	"go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp"
	"go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"
	"go.opentelemetry.io/otel/log"
	"go.opentelemetry.io/otel/log/global"
	"go.opentelemetry.io/otel/metric"
	"go.opentelemetry.io/otel/propagation"
	sdklog "go.opentelemetry.io/otel/sdk/log"
	sdkmetric "go.opentelemetry.io/otel/sdk/metric"
	"go.opentelemetry.io/otel/sdk/resource"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
	"go.opentelemetry.io/otel/trace"
)

const service = "launchbase-api-v2"

func Start(ctx context.Context) (func(context.Context) error, error) {
	if os.Getenv("OTEL_EXPORTER_OTLP_ENDPOINT") == "" {
		return func(context.Context) error { return nil }, nil
	}
	environment := os.Getenv("LAUNCHBASE_ENVIRONMENT")
	if environment == "" {
		environment = "unknown"
	}
	res := resource.NewSchemaless(
		attribute.String("service.name", service),
		attribute.String("deployment.environment.name", environment),
	)
	traces, err := otlptracehttp.New(ctx)
	if err != nil {
		return nil, err
	}
	metrics, err := otlpmetrichttp.New(ctx)
	if err != nil {
		return nil, errors.Join(err, traces.Shutdown(ctx))
	}
	logs, err := otlploghttp.New(ctx)
	if err != nil {
		return nil, errors.Join(err, traces.Shutdown(ctx), metrics.Shutdown(ctx))
	}
	tp := sdktrace.NewTracerProvider(sdktrace.WithResource(res), sdktrace.WithBatcher(traces))
	mp := sdkmetric.NewMeterProvider(sdkmetric.WithResource(res), sdkmetric.WithReader(sdkmetric.NewPeriodicReader(metrics)))
	lp := sdklog.NewLoggerProvider(sdklog.WithResource(res), sdklog.WithProcessor(sdklog.NewBatchProcessor(logs)))
	otel.SetTracerProvider(tp)
	otel.SetMeterProvider(mp)
	global.SetLoggerProvider(lp)
	return func(ctx context.Context) error {
		return errors.Join(tp.Shutdown(ctx), mp.Shutdown(ctx), lp.Shutdown(ctx))
	}, nil
}

func Requests() echo.MiddlewareFunc {
	tracer := otel.Tracer(service)
	logger := global.Logger(service)
	duration, err := otel.Meter(service).Float64Histogram("http.server.request.duration", metric.WithUnit("s"), metric.WithExplicitBucketBoundaries(.005, .01, .025, .05, .1, .25, .5, 1, 2.5, 5, 10))
	if err != nil {
		panic(err)
	}
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			start := time.Now()
			req := c.Request()
			route := c.Path()
			if route == "" {
				route = "unmatched"
			}
			method := req.Method
			switch method {
			case "GET", "HEAD", "POST", "PUT", "DELETE", "CONNECT", "OPTIONS", "TRACE", "PATCH":
			default:
				method = "_OTHER"
			}
			parent := propagation.TraceContext{}.Extract(req.Context(), propagation.HeaderCarrier(req.Header))
			ctx, span := tracer.Start(parent, method+" "+route, trace.WithSpanKind(trace.SpanKindServer))
			defer span.End()
			c.SetRequest(req.WithContext(ctx))
			err := next(c)
			disconnected := req.Context().Err() == context.Canceled
			if err != nil && !disconnected {
				c.Error(err)
			}
			attrs := []attribute.KeyValue{attribute.String("http.request.method", method), attribute.String("http.route", route)}
			var record log.Record
			record.SetTimestamp(time.Now())
			record.SetBody(log.StringValue("HTTP request completed"))
			record.SetSeverity(log.SeverityInfo)
			record.AddAttributes(log.String("http.route", route), log.String("http.request.method", method))
			if disconnected {
				attrs = append(attrs, attribute.String("error.type", "connection_closed"))
				record.AddAttributes(log.String("error.type", "connection_closed"))
			} else {
				status := c.Response().Status
				attrs = append(attrs, attribute.Int("http.response.status_code", status))
				record.AddAttributes(log.Int("http.response.status_code", status))
			}
			if disconnected || c.Response().Status >= 500 {
				span.SetStatus(codes.Error, "")
				record.SetSeverity(log.SeverityError)
			}
			span.SetAttributes(attrs...)
			duration.Record(ctx, time.Since(start).Seconds(), metric.WithAttributes(attrs...))
			logger.Emit(ctx, record)
			return nil
		}
	}
}
