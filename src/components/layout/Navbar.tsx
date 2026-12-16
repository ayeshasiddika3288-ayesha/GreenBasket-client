"use client";

import {
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBasket,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { formatRoleLabel, getDashboardRouteByRole } from "@/utilities/auth";

export function Navbar() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  const dashboardHref = getDashboardRouteByRole(user?.role);

  return (
    <header className="sticky top-0 z-30 border-b border-base-300 bg-base-100/95 backdrop-blur">
      <div className="navbar mx-auto max-w-6xl px-4 sm:px-6">
        <div className="navbar-start gap-2">
          <div className="dropdown lg:hidden">
            <button
              type="button"
              tabIndex={0}
              aria-label="Open navigation menu"
              className="btn btn-ghost btn-sm btn-square"
            >
              <Menu className="h-5 w-5" />
            </button>
            <ul
              tabIndex={0}
              className="menu menu-sm dropdown-content z-40 mt-3 w-56 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-lg"
            >
              <li>
                <Link href="/">Home</Link>
              </li>
              {isAuthenticated ? (
                <>
                  <li>
                    <Link href={dashboardHref}>Dashboard</Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="text-error"
                    >
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link href="/login">Login</Link>
                  </li>
                  <li>
                    <Link href="/register">Register</Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-base-content"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-content shadow-sm">
              <ShoppingBasket className="h-5 w-5" />
            </span>
            <span>
              Green<span className="text-primary">Basket</span>
            </span>
          </Link>
        </div>

        <nav className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal gap-1 px-1 font-medium">
            <li>
              <Link href="/">Home</Link>
            </li>
            {isAuthenticated && (
              <li>
                <Link href={dashboardHref}>Dashboard</Link>
              </li>
            )}
          </ul>
        </nav>

        <div className="navbar-end gap-2">
          {isLoading ? (
            <span className="loading loading-spinner loading-sm text-primary" />
          ) : isAuthenticated && user ? (
            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                className="btn btn-ghost gap-2 rounded-full border border-base-300 px-3"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <UserIcon className="h-4 w-4" />
                </span>
                <span className="hidden max-w-32 truncate text-sm font-semibold sm:inline">
                  {user.name}
                </span>
                <span className="badge badge-primary badge-soft badge-sm hidden md:inline-flex">
                  {formatRoleLabel(user.role)}
                </span>
              </button>
              <ul
                tabIndex={0}
                className="menu dropdown-content z-40 mt-3 w-64 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-lg"
              >
                <li className="menu-title px-3 py-2">
                  <div className="flex flex-col gap-0.5 text-base-content">
                    <span className="truncate font-semibold">{user.name}</span>
                    <span className="truncate text-xs font-normal text-base-content/65">
                      {user.email}
                    </span>
                  </div>
                </li>
                <li>
                  <Link href={dashboardHref}>
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard ({formatRoleLabel(user.role)})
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
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn btn-ghost btn-sm font-medium">
                Login
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
