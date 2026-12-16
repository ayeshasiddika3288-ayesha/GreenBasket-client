"use client";

import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmVariant?: "error" | "primary" | "warning";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  confirmVariant = "error",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  const btnClass =
    confirmVariant === "primary"
      ? "btn-primary"
      : confirmVariant === "warning"
        ? "btn-warning"
        : "btn-error";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="modal modal-open"
    >
      <div className="modal-box border border-base-300 bg-base-100">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning/15 text-warning">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h3
              id="confirm-dialog-title"
              className="text-lg font-bold text-base-content"
            >
              {title}
            </h3>
            <p className="mt-1.5 text-sm text-base-content/75">{description}</p>
          </div>
        </div>

        <div className="modal-action">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="btn btn-ghost btn-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`btn btn-sm ${btnClass}`}
          >
            {loading ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Processing...
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onCancel} />
    </div>
  );
}
