"use client";

import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Lock,
  Mail,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import { fetchApiHealth } from "@/services/healthService";
import type { PublicRegisterRole } from "@/types/auth";
import {
  getDashboardRouteByRole,
  validatePasswordStrength,
} from "@/utilities/auth";

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<PublicRegisterRole>("customer");

  const [submitting, setSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    void fetchApiHealth().catch(() => {
      // Non-blocking warm-up check so an idle backend starts waking up.
    });
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const strengthError = validatePasswordStrength(password);
    if (strengthError) {
      setPasswordError(strengthError);
      return;
    }
    setPasswordError(null);
    setSubmitting(true);

    try {
      const result = await register({
        name: name.trim(),
        email: email.trim(),
        photoURL: photoURL.trim(),
        password,
        role,
      });
      setSuccessMessage(result.message);
      showToast(result.message, "success");
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to complete registration. Please try again.";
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
      router.push(getDashboardRouteByRole(user.role));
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
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      <Navbar />

      <div className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-12">
        <div className="card w-full border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body gap-5 p-7 sm:p-8">
            <div className="space-y-1 text-center">
              <h1 className="text-2xl font-bold tracking-tight">
                Create a GreenBasket Account
              </h1>
              <p className="text-sm text-base-content/70">
                Register as a Customer or apply as a Store Manager.
              </p>
            </div>

            {errorMessage && (
              <div role="alert" className="alert alert-error text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div role="status" className="alert alert-success text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="form-control w-full">
                <span className="label pb-1">
                  <span className="label-text font-medium">Full Name</span>
                </span>
                <div className="input input-bordered flex w-full items-center gap-2">
                  <UserIcon className="h-4 w-4 text-base-content/50" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Ayesha Rahman"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="grow"
                  />
                </div>
              </label>

              <label className="form-control w-full">
                <span className="label pb-1">
                  <span className="label-text font-medium">Email Address</span>
                </span>
                <div className="input input-bordered flex w-full items-center gap-2">
                  <Mail className="h-4 w-4 text-base-content/50" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="grow"
                  />
                </div>
              </label>

              <label className="form-control w-full">
                <span className="label pb-1">
                  <span className="label-text font-medium">
                    Photo URL <span className="text-base-content/50">(Optional)</span>
                  </span>
                </span>
                <div className="input input-bordered flex w-full items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-base-content/50" />
                  <input
                    type="url"
                    placeholder="https://example.com/avatar.jpg"
                    value={photoURL}
                    onChange={(e) => setPhotoURL(e.target.value)}
                    className="grow"
                  />
                </div>
              </label>

              <label className="form-control w-full">
                <span className="label pb-1">
                  <span className="label-text font-medium">Account Role</span>
                </span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as PublicRegisterRole)}
                  className="select select-bordered w-full"
                >
                  <option value="customer">Normal User (Customer)</option>
                  <option value="store_manager">
                    Store Manager (Requires Admin Approval)
                  </option>
                </select>
              </label>

              <label className="form-control w-full">
                <span className="label pb-1">
                  <span className="label-text font-medium">Password</span>
                </span>
                <div className="input input-bordered flex w-full items-center gap-2">
                  <Lock className="h-4 w-4 text-base-content/50" />
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    placeholder="Min 6 chars, uppercase & lowercase"
                    value={password}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPassword(val);
                      if (passwordError) {
                        setPasswordError(validatePasswordStrength(val));
                      }
                    }}
                    className="grow"
                  />
                </div>
                {passwordError ? (
                  <span className="label pt-1">
                    <span className="label-text-alt text-error">
                      {passwordError}
                    </span>
                  </span>
                ) : (
                  <span className="label pt-1">
                    <span className="label-text-alt text-base-content/60">
                      Must include uppercase, lowercase, and at least 6 characters.
                    </span>
                  </span>
                )}
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-full"
              >
                {submitting ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    Creating account...
                  </>
                ) : (
                  "Register"
                )}
              </button>
            </form>

            <div className="divider text-xs text-base-content/50">OR</div>

            <GoogleSignInButton
              onCredential={handleGoogleCredential}
              disabled={submitting}
            />

            <p className="text-center text-sm text-base-content/75">
              Already have an account?{" "}
              <Link href="/login" className="link link-primary font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
