"use client";

import {
  AlertCircle,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShoppingBasket,
  Store,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";

const MANAGER_NAV_ITEMS = [
  {
    label: "Overview",
    href: "/dashboard/manager",
    icon: LayoutDashboard,
  },
  {
    label: "My Store",
    href: "/dashboard/manager/my-store",
    icon: Store,
  },
  {
    label: "My Products",
    href: "/dashboard/manager/products",
    icon: Package,
  },
  {
    label: "Add Product",
    href: "/dashboard/manager/add-product",
    icon: PlusCircle,
  },
  {
    label: "Manage Orders",
    href: "/dashboard/manager/orders",
    icon: ClipboardList,
  },
  {
    label: "My Profile",
    href: "/dashboard/manager/profile",
    icon: UserIcon,
  },
] as const;

export function ManagerShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      showToast("Logged out of Store Manager portal.", "success");
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  if (user && (user.status !== "active" || !user.assignedStore)) {
    const isPending = user.status === "pending";
    const missingStore = user.status === "active" && !user.assignedStore;

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-base-200 px-4 py-16 text-center">
        <div className="card max-w-lg border border-base-300 bg-base-100 p-8 shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/15 text-warning">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-base-content">
            {isPending
              ? "Account Pending Approval"
              : missingStore
                ? "No Assigned Store Yet"
                : "Account Inactive"}
          </h1>
          <p className="mt-2 text-sm text-base-content/75">
            {isPending
              ? "Your Store Manager registration is awaiting administrator approval before you can manage products and orders."
              : missingStore
                ? "Your Store Manager account is active, but an administrator has not assigned a grocery store to your account yet."
                : "Your Store Manager account is currently inactive. Please contact an administrator."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-outline btn-sm border-base-300">
              Back to Home
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="btn btn-primary btn-sm"
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Store Manager navigation" className="space-y-1.5">
      {MANAGER_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-primary text-primary-content shadow-xs"
                : "text-base-content/80 hover:bg-base-200 hover:text-base-content"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex w-full bg-base-200 text-base-content">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-base-300 bg-base-100 lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-base-300 px-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-content">
            <ShoppingBasket className="h-5 w-5" />
          </span>
          <div>
            <p className="text-base font-bold leading-none">
              Green<span className="text-primary">Basket</span>
            </p>
            <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-base-content/60">
              Store Manager
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          {renderNavLinks()}
        </div>

        <div className="border-t border-base-300 p-4">
          <Link
            href="/shop"
            className="btn btn-outline btn-sm w-full gap-2 border-base-300"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Public Shop
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-base-100 shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-base-300 px-5">
              <span className="inline-flex items-center gap-2 font-bold">
                <ShoppingBasket className="h-5 w-5 text-primary" />
                Store Manager
              </span>
              <button
                type="button"
                aria-label="Close navigation drawer"
                onClick={() => setMobileOpen(false)}
                className="btn btn-ghost btn-sm btn-square"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-5">
              {renderNavLinks(() => setMobileOpen(false))}
            </div>
            <div className="border-t border-base-300 p-4">
              <Link
                href="/shop"
                onClick={() => setMobileOpen(false)}
                className="btn btn-outline btn-sm w-full gap-2 border-base-300"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Public Shop
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-base-300 bg-base-100/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open store manager menu"
              onClick={() => setMobileOpen(true)}
              className="btn btn-ghost btn-sm btn-square lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-sm font-bold text-base-content sm:text-base">
                Store Manager Dashboard
              </h2>
              <p className="hidden text-xs text-base-content/60 sm:block">
                Assigned store inventory, product management, and order
                fulfillment
              </p>
            </div>
          </div>

          <div className="dropdown dropdown-end">
            <button
              type="button"
              tabIndex={0}
              className="btn btn-ghost gap-2 rounded-full border border-base-300 px-3"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary">
                <UserIcon className="h-4 w-4" />
              </span>
              <span className="hidden max-w-36 truncate text-sm font-semibold sm:inline">
                {user?.name || "Manager"}
              </span>
              <span className="badge badge-primary badge-soft badge-xs">
                Manager
              </span>
            </button>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-30 mt-3 w-60 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-lg"
            >
              <li className="menu-title px-3 py-2">
                <span className="truncate text-xs text-base-content/70">
                  {user?.email}
                </span>
              </li>
              <li>
                <Link href="/dashboard/manager/profile">
                  <UserIcon className="h-4 w-4" />
                  My Profile
                </Link>
              </li>
              <li>
                <Link href="/dashboard/manager/my-store">
                  <Store className="h-4 w-4" />
                  My Store
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="text-error"
                >
                  <LogOut className="h-4 w-4" />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </li>
            </ul>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
