import type { auth } from "@/modules/auth/auth.service.ts";

type AuthApi = typeof auth.api;

export type EmailAuthPath =
  AuthApi["signInEmail"]["path"] | AuthApi["signUpEmail"]["path"];

export type AuthPath = `/api/auth${AuthApi[keyof AuthApi]["path"]}`;
