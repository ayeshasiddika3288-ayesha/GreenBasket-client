"use client";

import { AlertTriangle, PackageOpen, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

export function ProductCardSkeleton() {
  return (
    <div className="card h-full border border-base-300 bg-base-100 shadow-xs">
      <div className="skeleton aspect-[4/3] w-full rounded-t-2xl rounded-b-none" />
      <div className="card-body gap-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-4 w-16" />
        </div>
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-4 w-1/2" />
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="skeleton h-6 w-20" />
          <div className="skeleton h-9 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="card border border-base-300 bg-base-100 p-4 shadow-xs">
      <div className="skeleton aspect-[4/3] w-full rounded-xl" />
      <div className="mt-3 space-y-2">
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-3 w-full" />
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <PackageOpen className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-base-content">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-base-content/70">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Unable to load marketplace data",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-error/25 bg-base-100 px-6 py-12 text-center"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-error/10 text-error">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-base-content">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-base-content/75">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn btn-outline btn-sm mt-5 gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}
