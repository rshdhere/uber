import { check } from "k6";
import http from "k6/http";
import type { Options } from "k6/options";

export const options: Options = {
  vus: 1,
  iterations: 5,
  thresholds: { checks: ["rate==1"], http_req_failed: ["rate==0"] },
};

export default function (): void {
  const origin = __ENV.BASE_URL || "http://localhost:3000";
  const response = http.get(origin + "/api/auth/get-session");
  check(response, {
    "signed-out session returns HTTP 200 and null": (r) =>
      r.status === 200 &&
      typeof r.body === "string" &&
      r.body.trim() === "null",
  });
}
