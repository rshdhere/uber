import { Router } from "express";
import { auth } from "./auth.service.ts";
import { toNodeHandler } from "better-auth/node";
import type { EmailAuthPath } from "@/types/auth.ts";

export const authRoutes: Router = Router();
function emailEndpoint(path: EmailAuthPath) {
  return toNodeHandler((request: Request) => {
    const url = new URL(request.url);
    url.pathname = `/api/auth${path}`;
    return auth.handler(new Request(url, request));
  });
}

authRoutes.post("/login", emailEndpoint("/sign-in/email"));
authRoutes.post("/signup", emailEndpoint("/sign-up/email"));
authRoutes.all("/api/auth/*splat", toNodeHandler(auth));
