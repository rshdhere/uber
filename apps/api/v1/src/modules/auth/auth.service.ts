import { Resend } from "resend";
import { betterAuth } from "better-auth";
import { authConfig } from "@/config/env.ts";
import { db } from "@/drizzle/src/client.ts";
import * as schema from "@/drizzle/schema/auth.ts";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

if (!authConfig) throw new Error("Auth configuration is required.");
const env = authConfig;
const resend = new Resend(env.RESEND_API_KEY);
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema, transaction: true }),
  socialProviders: {
    google:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
          }
        : undefined,
    github:
      env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
        ? {
            clientId: env.GITHUB_CLIENT_ID,
            clientSecret: env.GITHUB_CLIENT_SECRET,
          }
        : undefined,
  },
  emailAndPassword: { enabled: true, requireEmailVerification: true },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    async sendVerificationEmail({ user, url }) {
      const { error } = await resend.emails.send({
        from: env.RESEND_FROM_EMAIL,
        to: user.email,
        subject: "Verify your email address",
        text: `Confirm your email address to finish creating your account:\n\n${url}\n\nIf you didn't sign up, you can ignore this email.`,
      });
      if (error)
        throw new Error("Resend could not deliver the verification email.");
    },
  },
});
