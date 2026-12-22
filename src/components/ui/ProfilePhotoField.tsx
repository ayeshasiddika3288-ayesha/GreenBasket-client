"use client";

import {
  AlertCircle,
  Image as ImageIcon,
  RotateCcw,
  Upload,
  User as UserIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

export const ALLOWED_PROFILE_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

const ALLOWED_PROFILE_PHOTO_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export const PROFILE_PHOTO_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export type PhotoInputMode = "upload" | "url";

export function isValidHttpPhotoUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateProfilePhotoFile(file: File): string | null {
  const mime = (file.type || "").toLowerCase();
  const lowerName = (file.name || "").toLowerCase();
  const hasAllowedExt = ALLOWED_PROFILE_PHOTO_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );

  if (
    !ALLOWED_PROFILE_PHOTO_TYPES.includes(
      mime as (typeof ALLOWED_PROFILE_PHOTO_TYPES)[number]
    ) &&
    !(mime === "" && hasAllowedExt)
  ) {
    return "Unsupported image format. Please choose a JPG, JPEG, PNG, or WEBP file.";
  }

  if (file.size > PROFILE_PHOTO_MAX_BYTES) {
    return "Profile photo size cannot exceed 5 MB.";
  }

  return null;
}

interface ProfilePhotoFieldProps {
  label?: string;
  mode: PhotoInputMode;
  photoURL: string;
  photoFile: File | null;
  disabled?: boolean;
  error?: string | null;
  onModeChange: (mode: PhotoInputMode) => void;
  onPhotoURLChange: (url: string) => void;
  onPhotoFileChange: (file: File | null) => void;
  onRemovePhoto?: () => void;
  onValidationError?: (message: string | null) => void;
}

export function ProfilePhotoField({
  label = "Profile Photo",
  mode,
  photoURL,
  photoFile,
  disabled = false,
  error = null,
  onModeChange,
  onPhotoURLChange,
  onPhotoFileChange,
  onRemovePhoto,
  onValidationError,
}: ProfilePhotoFieldProps) {
  const [filePreview, setFilePreview] = useState<{
    file: File;
    url: string;
  } | null>(null);
  const [failedPreviewSrc, setFailedPreviewSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!photoFile) return;

    let cancelled = false;
    const objectUrl = URL.createObjectURL(photoFile);

    // Schedule state update asynchronously to satisfy React 19 lint rules while
    // keeping Strict Mode setup/cleanup paired cleanly for every object URL.
    queueMicrotask(() => {
      if (!cancelled) {
        setFilePreview({ file: photoFile, url: objectUrl });
      }
    });

    return () => {
      cancelled = true;
      URL.revokeObjectURL(objectUrl);
    };
  }, [photoFile]);

  const objectPreviewUrl =
    photoFile && filePreview?.file === photoFile ? filePreview.url : null;

  const trimmedUrl = photoURL.trim();
  const safeRemoteUrl =
    mode === "url"
      ? isValidHttpPhotoUrl(trimmedUrl)
        ? trimmedUrl
        : ""
      : trimmedUrl;
  const previewSrc = objectPreviewUrl || safeRemoteUrl || "";
  const showBrokenUrlHint =
    !objectPreviewUrl &&
    Boolean(safeRemoteUrl) &&
    failedPreviewSrc === safeRemoteUrl;
  const hasPhoto = Boolean(photoFile || trimmedUrl);

  const handleModeSelect = (nextMode: PhotoInputMode) => {
    if (disabled || nextMode === mode) return;
    onValidationError?.(null);
    setFailedPreviewSrc(null);

    if (nextMode === "url" && photoFile) {
      onPhotoFileChange(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }

    onModeChange(nextMode);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    onValidationError?.(null);

    if (!file) {
      onPhotoFileChange(null);
      return;
    }

    const validationMessage = validateProfilePhotoFile(file);
    if (validationMessage) {
      event.target.value = "";
      onPhotoFileChange(null);
      onValidationError?.(validationMessage);
      return;
    }

    setFailedPreviewSrc(null);
    onPhotoFileChange(file);
  };

  const handleRemove = () => {
    if (disabled) return;
    onPhotoFileChange(null);
    onPhotoURLChange("");
    setFailedPreviewSrc(null);
    onValidationError?.(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onRemovePhoto?.();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="w-full min-w-0 space-y-3 rounded-2xl border border-base-300 bg-base-200/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-base-content">{label}</span>

        <div
          role="group"
          aria-label="Profile photo input method"
          className="inline-flex rounded-xl border border-base-300 bg-base-100 p-0.5"
        >
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleModeSelect("upload")}
            className={`btn btn-xs gap-1.5 rounded-lg border-0 ${
              mode === "upload"
                ? "btn-primary"
                : "btn-ghost text-base-content/75"
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload from PC
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleModeSelect("url")}
            className={`btn btn-xs gap-1.5 rounded-lg border-0 ${
              mode === "url"
                ? "btn-primary"
                : "btn-ghost text-base-content/75"
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Photo URL
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-base-300 bg-base-100 text-primary shadow-2xs">
            {previewSrc && !showBrokenUrlHint ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewSrc}
                alt="Profile photo preview"
                onError={() => {
                  if (!objectPreviewUrl && safeRemoteUrl) {
                    setFailedPreviewSrc(safeRemoteUrl);
                  }
                }}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserIcon className="h-8 w-8" />
            )}
          </div>
          <div className="min-w-0 sm:hidden">
            <p className="text-xs font-semibold text-base-content">
              {photoFile
                ? "Selected photo ready"
                : safeRemoteUrl && !showBrokenUrlHint
                  ? "Photo preview"
                  : "Default avatar"}
            </p>
            {hasPhoto && (
              <button
                type="button"
                disabled={disabled}
                onClick={handleRemove}
                className="btn btn-ghost btn-xs mt-1 gap-1 px-0 text-error hover:bg-transparent"
              >
                <RotateCcw className="h-3 w-3" />
                Remove photo
              </button>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          {mode === "upload" ? (
            <div className="space-y-1.5">
              <input
                ref={fileInputRef}
                type="file"
                disabled={disabled}
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                aria-label="Upload profile photo from computer"
                className="file-input file-input-bordered file-input-sm w-full bg-base-100"
              />
              <p className="text-xs text-base-content/65">
                {photoFile
                  ? `Selected: ${photoFile.name} (${formatFileSize(photoFile.size)})`
                  : "Accepted: JPG, JPEG, PNG, or WEBP (max 5 MB)."}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="input input-bordered input-sm flex h-10 w-full items-center gap-2 bg-base-100">
                <ImageIcon className="h-4 w-4 shrink-0 text-base-content/50" />
                <input
                  type="url"
                  disabled={disabled}
                  placeholder="https://example.com/avatar.jpg"
                  value={photoURL}
                  onChange={(e) => {
                    setFailedPreviewSrc(null);
                    onValidationError?.(null);
                    onPhotoURLChange(e.target.value);
                  }}
                  aria-label="Enter profile photo URL"
                  className="min-w-0 grow"
                />
              </div>
              <p className="text-xs text-base-content/65">
                Paste a public http(s) image link or leave empty for the default
                avatar.
              </p>
            </div>
          )}

          {hasPhoto && (
            <div className="hidden sm:block">
              <button
                type="button"
                disabled={disabled}
                onClick={handleRemove}
                className="btn btn-ghost btn-xs gap-1.5 px-2 text-error hover:bg-error/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Remove photo (use default avatar)
              </button>
            </div>
          )}
        </div>
      </div>

      {showBrokenUrlHint && (
        <p className="flex items-center gap-1.5 text-xs text-warning">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          Could not load preview from this URL. Check that the link is a direct
          image.
        </p>
      )}

      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs text-error">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
