"use client";

import {
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useCart } from "@/providers/CartProvider";
import { useToast } from "@/providers/ToastProvider";
import { formatRoleLabel, getDashboardRouteByRole } from "@/utilities/auth";

function NavbarInner() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const { cartCount, resetCartState } = useCart();
  const { showToast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      resetCartState();
      showToast("You have been logged out.", "success");
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleCartClick = () => {
    if (!isAuthenticated) {
      showToast("Log in to access your GreenBasket cart.", "info");
      router.push(`/login?redirect=${encodeURIComponent("/dashboard/customer/cart")}`);
      return;
    }
    if (user?.role !== "customer") {
      showToast(
        "Shopping cart is available for Customer accounts.",
        "info"
      );
      return;
    }
    router.push("/dashboard/customer/cart");
  };

  const dashboardHref = getDashboardRouteByRole(user?.role);

  const navLinkClass = (href: string) => {
    const isActive =
      href === "/dashboard"
        ? pathname.startsWith("/dashboard")
        : pathname === href;
    return `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-primary/10 text-primary font-semibold"
        : "text-base-content/80 hover:bg-base-200 hover:text-base-content"
    }`;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-base-300 bg-base-100/95 backdrop-blur">
      <div className="navbar mx-auto max-w-7xl px-4 sm:px-6">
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
              <li>
                <Link href="/shop">Shop</Link>
              </li>
              <li>
                <Link href="/assistant">AI Assistant</Link>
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

        <nav
          aria-label="Main navigation"
          className="navbar-center hidden items-center gap-1 lg:flex"
        >
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link href="/shop" className={navLinkClass("/shop")}>
            Shop
          </Link>
          <Link
            href="/assistant"
            className={`${navLinkClass("/assistant")} inline-flex items-center gap-1.5`}
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            AI Assistant
          </Link>
          {isAuthenticated && (
            <Link href={dashboardHref} className={navLinkClass("/dashboard")}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="navbar-end gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleCartClick}
            aria-label={`Shopping cart with ${cartCount} items`}
            className="btn btn-ghost btn-circle relative"
          >
            <ShoppingCart className="h-5 w-5 text-base-content" />
            <span className="badge badge-primary badge-xs absolute -top-0.5 -right-0.5 h-5 min-w-5 font-bold">
              {cartCount}
            </span>
          </button>

          {isLoading ? (
            <span className="loading loading-spinner loading-sm text-primary" />
          ) : isAuthenticated && user ? (
            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                className="btn btn-ghost gap-2 rounded-full border border-base-300 px-3"
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-primary">
                  {user.photoURL && failedAvatarUrl !== user.photoURL ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.photoURL}
                      alt={user.name}
                      onError={() => setFailedAvatarUrl(user.photoURL || null)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-4 w-4" />
                  )}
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

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-30 h-16 border-b border-base-300 bg-base-100/95" />
      }
    >
      <NavbarInner />
    </Suspense>
  );
}
