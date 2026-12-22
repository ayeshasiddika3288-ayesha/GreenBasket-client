"use client";

import { AlertCircle, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import { getDashboardRouteByRole } from "@/utilities/auth";

function LoginFormContent() {
  const { login, loginWithGoogle } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);

  const redirectTarget = searchParams.get("redirect");

  const resolvePostLoginRoute = (role: Parameters<typeof getDashboardRouteByRole>[0]) => {
    if (
      redirectTarget &&
      redirectTarget.startsWith("/") &&
      !redirectTarget.startsWith("//")
    ) {
      return redirectTarget;
    }
    return getDashboardRouteByRole(role);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setForgotMessage(null);
    setSubmitting(true);

    try {
      const user = await login({ email, password });
      showToast("Signed in successfully.", "success");
      router.push(resolvePostLoginRoute(user.role));
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to log in right now. Please try again.";
      setErrorMessage(message);
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleCredential = async (idToken: string) => {
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const user = await loginWithGoogle(idToken);
      showToast("Signed in with Google successfully.", "success");
      router.push(resolvePostLoginRoute(user.role));
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Google authentication failed.";
      setErrorMessage(message);
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
      <div className="card w-full border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body gap-5 p-7 sm:p-8">
          <div className="space-y-1 text-center">
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome back to GreenBasket
            </h1>
            <p className="text-sm text-base-content/70">
              Sign in with your email and password to continue.
            </p>
          </div>

          {errorMessage && (
            <div role="alert" className="alert alert-error text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {forgotMessage && (
            <div role="status" className="alert alert-info text-sm">
              <span>{forgotMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Email Address
              </span>
              <div className="input input-bordered flex h-11 w-full items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-base-content/50" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-w-0 grow"
                />
              </div>
            </label>

            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-base-content">
                  Password
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForgotMessage(
                      "Password recovery will be connected to email verification in an upcoming release."
                    )
                  }
                  className="link link-primary text-xs font-medium"
                >
                  Forgot Password?
                </button>
              </span>
              <div className="input input-bordered flex h-11 w-full items-center gap-2">
                <Lock className="h-4 w-4 shrink-0 text-base-content/50" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-w-0 grow"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full"
            >
              {submitting ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Signing in...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="divider text-xs text-base-content/50">OR</div>

          <GoogleSignInButton
            onCredential={handleGoogleCredential}
            disabled={submitting}
          />

          <p className="text-center text-sm text-base-content/75">
            New to GreenBasket?{" "}
            <Link href="/register" className="link link-primary font-semibold">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        }
      >
        <LoginFormContent />
      </Suspense>
      <Footer />
    </div>
  );
}
