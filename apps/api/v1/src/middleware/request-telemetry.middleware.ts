import type { RequestHandler } from "express";
import type { AuthPath } from "@/types/auth.ts";
import {
  logs,
  SeverityNumber,
  context,
  metrics,
  propagation,
  ROOT_CONTEXT,
  SpanKind,
  SpanStatusCode,
  trace,
} from "@opentelemetry/api";

const authPaths = new Set<string>([
  "/api/auth/sign-in/social",
  "/api/auth/sign-in/email",
  "/api/auth/sign-up/email",
  "/api/auth/sign-out",
  "/api/auth/get-session",
  "/api/auth/verify-email",
  "/api/auth/send-verification-email",
] satisfies AuthPath[]);
const methods = new Set([
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
  "CONNECT",
  "TRACE",
]);
const duration = metrics
  .getMeter("express-api")
  .createHistogram("http.server.request.duration", {
    unit: "s",
    advice: {
      explicitBucketBoundaries: [
        0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10,
      ],
    },
  });

export const observeRequest: RequestHandler = (req, res, next) => {
  const method = methods.has(req.method) ? req.method : "_OTHER";
  const parent = propagation.extract(ROOT_CONTEXT, {
    traceparent: req.headers.traceparent,
    tracestate: req.headers.tracestate,
  });
  const span = trace
    .getTracer("express-api")
    .startSpan(method, { kind: SpanKind.SERVER }, parent);
  const requestContext = trace.setSpan(parent, span);
  const start = performance.now();

  // A closed connection can lack an HTTP status. Record it once, including early disconnects.
  res.once("close", () => {
    const route =
      req.path === "/api/auth/callback/google" ||
      req.path === "/api/auth/callback/github"
        ? "/api/auth/callback/:id"
        : authPaths.has(req.path)
          ? req.path
          : typeof req.route?.path === "string"
            ? req.route.path
            : "unmatched";
    const attrs = {
      "http.request.method": method,
      "http.route": route,
      ...(res.writableFinished
        ? { "http.response.status_code": res.statusCode }
        : { "error.type": "connection_closed" }),
    };
    const failed = !res.writableFinished || res.statusCode >= 500;
    span.updateName(`${method} ${route}`);
    span.setAttributes(attrs);
    if (failed) span.setStatus({ code: SpanStatusCode.ERROR });
    duration.record((performance.now() - start) / 1000, attrs, requestContext);
    logs.getLogger("express-api").emit({
      context: requestContext,
      body: "HTTP request completed",
      attributes: attrs,
      severityNumber: failed ? SeverityNumber.ERROR : SeverityNumber.INFO,
    });
    span.end();
  });
  context.with(requestContext, next);
};
