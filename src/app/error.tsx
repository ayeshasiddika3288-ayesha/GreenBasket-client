"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import Link from "next/link";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-base-200 px-4 py-16 text-center text-base-content">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-error/10 text-error">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-base-content/70">
        {error?.message ||
          "An unexpected error occurred while loading this GreenBasket page."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary gap-2">
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
        <Link href="/" className="btn btn-outline border-base-300">
          Return Home
        </Link>
      </div>
    </div>
  );
}
