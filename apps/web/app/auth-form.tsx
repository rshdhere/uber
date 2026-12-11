"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "@/app/auth.module.css";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useState, type FormEvent } from "react";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const signup = mode === "signup";
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [verifyEmail, setVerifyEmail] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    setPending(true);
    setMessage("");
    setVerifyEmail("");
    try {
      const result = signup
        ? await authClient.signUp.email({
            name: String(data.get("name")).trim(),
            email,
            password,
            callbackURL: "/",
          })
        : await authClient.signIn.email({ email, password, callbackURL: "/" });
      if (result.error) {
        if (result.error.code === "EMAIL_NOT_VERIFIED") setVerifyEmail(email);
        setMessage(
          result.error.message || "Authentication failed. Please try again.",
        );
      } else if (signup) {
        setVerifyEmail(email);
        setMessage("Check your inbox for a verification link.");
      } else {
        router.replace("/");
      }
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function signInWith(provider: "google" | "github") {
    setPending(true);
    setMessage("");
    setVerifyEmail("");
    try {
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: "/",
      });
      if (error) {
        setMessage(
          error.code === "PROVIDER_NOT_FOUND"
            ? "This sign-in provider is unavailable."
            : "Could not start sign-in. Please try again.",
        );
      }
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    setPending(true);
    try {
      const { error } = await authClient.sendVerificationEmail({
        email: verifyEmail,
        callbackURL: "/",
      });
      setMessage(
        error
          ? "Could not request a verification link. Please try again later."
          : "Check your inbox for a verification link.",
      );
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className={styles.viewport}>
      <section
        data-slot="card"
        className={styles.authCard}
        aria-labelledby="auth-title"
      >
        <header data-slot="card-header">
          <h1 id="auth-title">
            {signup ? "Create an account" : "Sign in to your account"}
          </h1>
          <p>
            {signup
              ? "Use your email or a connected account to get started."
              : "Continue with your email, Google, or GitHub."}
          </p>
        </header>
        <div data-slot="card-content" className={styles.content}>
          <form onSubmit={submit}>
            {signup && (
              <label>
                Name
                <input name="name" autoComplete="name" required />
              </label>
            )}
            <label>
              Email
              <input
                placeholder="you@example.com"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 8 : undefined}
                required
              />
            </label>
            <button disabled={pending}>
              {signup ? "Create account" : "Sign in"}
            </button>
          </form>
          <div className={styles.separator}>Or continue with</div>
          <div className={styles.providers}>
            <button
              type="button"
              disabled={pending}
              className={styles.providerButton}
              onClick={() => signInWith("google")}
            >
              <Image
                src="/google-g.png"
                alt=""
                width={20}
                height={20}
                unoptimized
              />
              Google
            </button>
            <button
              type="button"
              disabled={pending}
              className={styles.providerButton}
              onClick={() => signInWith("github")}
            >
              <Image
                src="/github-mark.svg"
                alt=""
                width={20}
                height={20}
                unoptimized
              />
              GitHub
            </button>
          </div>
          <p role="status">{message}</p>
          {verifyEmail && (
            <button disabled={pending} onClick={resend}>
              Resend verification email
            </button>
          )}
          <p className={styles.switchMode}>
            {signup ? "Already have an account? " : "Don’t have an account? "}
            <Link href={signup ? "/login" : "/signup"}>
              {signup ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
