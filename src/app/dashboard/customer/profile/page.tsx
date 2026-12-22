"use client";

import { AlertCircle, User as UserIcon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  ProfilePhotoField,
  isValidHttpPhotoUrl,
  type PhotoInputMode,
} from "@/components/ui/ProfilePhotoField";
import { ErrorState } from "@/components/ui/StateFeedback";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import {
  fetchCustomerProfile,
  updateCustomerProfileRequest,
} from "@/services/customerService";
import type { AuthUser } from "@/types/auth";

export default function CustomerProfilePage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [name, setName] = useState("");
  const [photoMode, setPhotoMode] = useState<PhotoInputMode>("upload");
  const [photoURL, setPhotoURL] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [failedHeaderPhoto, setFailedHeaderPhoto] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await fetchCustomerProfile();
        const loaded = res.data?.profile ?? null;
        if (active && loaded) {
          setProfile(loaded);
          setName(loaded.name);
          setPhotoURL(loaded.photoURL || "");
          setPhotoMode(loaded.photoURL ? "url" : "upload");
          setPhotoRemoved(false);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load customer profile."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  const handlePhotoModeChange = (nextMode: PhotoInputMode) => {
    setPhotoMode(nextMode);
    setPhotoError(null);

    if (nextMode === "upload") {
      // Discard any unsaved or invalid typed URL when switching back to PC upload.
      if (!photoRemoved) {
        setPhotoURL(profile?.photoURL || "");
      }
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveError(null);

    if (photoError) {
      setSaveError(photoError);
      showToast(photoError, "error");
      return;
    }

    if (
      photoMode === "url" &&
      photoURL.trim() &&
      !isValidHttpPhotoUrl(photoURL)
    ) {
      const msg = "Photo URL must be a valid http(s) URL.";
      setPhotoError(msg);
      setSaveError(msg);
      showToast(msg, "error");
      return;
    }

    setSaving(true);

    const activePhotoFile = photoMode === "upload" ? photoFile : null;
    const payload =
      photoMode === "upload"
        ? activePhotoFile
          ? { name: name.trim(), photoFile: activePhotoFile }
          : photoRemoved
            ? { name: name.trim(), photoURL: "" }
            : { name: name.trim() }
        : { name: name.trim(), photoURL: photoURL.trim() };

    try {
      const res = await updateCustomerProfileRequest(payload);
      if (res.data?.profile) {
        const updatedProfile = res.data.profile;
        setProfile(updatedProfile);
        setName(updatedProfile.name);
        setPhotoURL(updatedProfile.photoURL || "");
        setPhotoRemoved(false);
        setFailedHeaderPhoto(null);
      }
      setPhotoFile(null);
      await refreshUser();
      showToast("Profile updated successfully.", "success");
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to update profile.";
      setSaveError(message);
      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl space-y-4 rounded-3xl border border-base-300 bg-base-100 p-8">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-12 w-full" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <ErrorState
        title="Profile unavailable"
        message={error || "Could not load your profile."}
      />
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">My Profile</h1>
        <p className="text-sm text-base-content/70">
          Update your personal profile information. Email and role are protected.
        </p>
      </div>

      <div className="card border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-base-300 pb-6">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-base-300 bg-primary/10 text-primary">
            {profile.photoURL && failedHeaderPhoto !== profile.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photoURL}
                alt={profile.name}
                onError={() => setFailedHeaderPhoto(profile.photoURL || null)}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserIcon className="h-8 w-8" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold">{profile.name}</h2>
            <p className="text-sm text-base-content/70">{profile.email}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="badge badge-primary badge-soft badge-sm font-semibold capitalize">
                {profile.role}
              </span>
              <span className="badge badge-success badge-soft badge-sm capitalize">
                {profile.status}
              </span>
            </div>
          </div>
        </div>

        {saveError && (
          <div role="alert" className="alert alert-error mb-4 text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex w-full min-w-0 flex-col gap-1.5">
            <span className="text-sm font-medium text-base-content">
              Display Name
            </span>
            <div className="input input-bordered flex h-11 w-full items-center gap-2">
              <UserIcon className="h-4 w-4 shrink-0 text-base-content/50" />
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-w-0 grow"
              />
            </div>
          </label>

          <ProfilePhotoField
            label="Profile Photo"
            mode={photoMode}
            photoURL={photoURL}
            photoFile={photoFile}
            disabled={saving}
            error={photoError}
            onModeChange={handlePhotoModeChange}
            onPhotoURLChange={(val) => {
              setPhotoRemoved(false);
              setPhotoURL(val);
            }}
            onPhotoFileChange={(file) => {
              if (file) setPhotoRemoved(false);
              setPhotoFile(file);
            }}
            onRemovePhoto={() => setPhotoRemoved(true)}
            onValidationError={setPhotoError}
          />

          <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-xs font-medium text-base-content/65">
                Email (Read-only)
              </span>
              <input
                type="text"
                disabled
                value={profile.email}
                className="input input-bordered input-sm h-10 w-full bg-base-200"
              />
            </label>
            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-xs font-medium text-base-content/65">
                Account Role (Protected)
              </span>
              <input
                type="text"
                disabled
                value={profile.role}
                className="input input-bordered input-sm h-10 w-full bg-base-200"
              />
            </label>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary w-full sm:w-auto"
            >
              {saving ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  {photoFile ? "Uploading & Saving..." : "Saving..."}
                </>
              ) : (
                "Update Profile"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
