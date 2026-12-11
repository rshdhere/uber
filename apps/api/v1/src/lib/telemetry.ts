import "dotenv/config";
import { NodeSDK } from "@opentelemetry/sdk-node";

export const telemetry = process.env.OTEL_EXPORTER_OTLP_ENDPOINT
  ? new NodeSDK({
      serviceName: "uber-api",
      resourceDetectors: [
        {
          detect: () => ({
            attributes: {
              "deployment.environment.name":
                process.env.UBER_ENVIRONMENT || "unknown",
            },
          }),
        },
      ],
    })
  : undefined;
telemetry?.start();
