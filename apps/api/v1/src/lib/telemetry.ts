import "dotenv/config";
import { NodeSDK } from "@opentelemetry/sdk-node";

export const telemetry = process.env.OTEL_EXPORTER_OTLP_ENDPOINT
  ? new NodeSDK({
      serviceName: "launchbase-api",
      resourceDetectors: [
        {
          detect: () => ({
            attributes: {
              "deployment.environment.name":
                process.env.LAUNCHBASE_ENVIRONMENT || "unknown",
            },
          }),
        },
      ],
    })
  : undefined;
telemetry?.start();
