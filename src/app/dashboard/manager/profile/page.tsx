"use client";

import { Image as ImageIcon, Store as StoreIcon, User as UserIcon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { ErrorState } from "@/components/ui/StateFeedback";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import {
  fetchManagerProfile,
  updateManagerProfileRequest,
} from "@/services/managerService";
import type { ManagerProfile } from "@/types/manager";

export default function ManagerProfilePage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<ManagerProfile | null>(null);
  const [name, setName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await fetchManagerProfile();
        const loaded = res.data?.profile ?? null;
        if (active && loaded) {
          setProfile(loaded);
          setName(loaded.name);
          setPhotoURL(loaded.photoURL || "");
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load Store Manager profile."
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);

    try {
      const res = await updateManagerProfileRequest({
        name: name.trim(),
        photoURL: photoURL.trim(),
      });
      if (res.data?.profile) {
        setProfile(res.data.profile);
      }
      await refreshUser();
      showToast("Store Manager profile updated.", "success");
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update profile.",
        "error"
      );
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
        message={error || "Could not load Store Manager profile."}
      />
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">My Profile</h1>
        <p className="text-sm text-base-content/70">
          Update your personal details. Email, role, status, and assigned store
          are read-only.
        </p>
      </div>

      <div className="card border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-base-300 pb-6">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-base-300 bg-primary/10 text-primary">
            {photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoURL}
                alt={name}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserIcon className="h-8 w-8" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold">{profile.name}</h2>
            <p className="text-sm text-base-content/70">{profile.email}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="badge badge-primary badge-soft badge-sm font-semibold">
                Store Manager
              </span>
              {profile.assignedStore && (
                <span className="badge badge-ghost badge-sm gap-1">
                  <StoreIcon className="h-3 w-3 text-primary" />
                  {profile.assignedStore.name}
                </span>
              )}
            </div>
          </div>
        </div>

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

          <label className="flex w-full min-w-0 flex-col gap-1.5">
            <span className="text-sm font-medium text-base-content">
              Photo URL
            </span>
            <div className="input input-bordered flex h-11 w-full items-center gap-2">
              <ImageIcon className="h-4 w-4 shrink-0 text-base-content/50" />
              <input
                type="url"
                placeholder="https://..."
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                className="min-w-0 grow"
              />
            </div>
          </label>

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
                Assigned Store (Read-only)
              </span>
              <input
                type="text"
                disabled
                value={profile.assignedStore?.name || "Unassigned"}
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
              {saving ? "Saving..." : "Update Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
