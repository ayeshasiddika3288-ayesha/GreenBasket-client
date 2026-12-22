"use client";

import {
  ClipboardList,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useCart } from "@/providers/CartProvider";
import { useToast } from "@/providers/ToastProvider";

const CUSTOMER_NAV_ITEMS = [
  {
    label: "Overview",
    href: "/dashboard/customer",
    icon: LayoutDashboard,
  },
  {
    label: "My Cart",
    href: "/dashboard/customer/cart",
    icon: ShoppingCart,
  },
  {
    label: "Checkout",
    href: "/dashboard/customer/checkout",
    icon: CreditCard,
  },
  {
    label: "My Orders",
    href: "/dashboard/customer/orders",
    icon: ClipboardList,
  },
  {
    label: "My Profile",
    href: "/dashboard/customer/profile",
    icon: UserIcon,
  },
  {
    label: "AI Assistant",
    href: "/assistant",
    icon: Sparkles,
  },
] as const;

export function CustomerShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { cartCount, resetCartState } = useCart();
  const { showToast } = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      resetCartState();
      showToast("Logged out of your account.", "success");
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Customer navigation" className="space-y-1.5">
      {CUSTOMER_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-primary text-primary-content shadow-xs"
                : "text-base-content/80 hover:bg-base-200 hover:text-base-content"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </span>
            {item.href === "/dashboard/customer/cart" && (
              <span
                className={`badge badge-sm font-bold ${
                  active ? "badge-neutral" : "badge-primary badge-soft"
                }`}
              >
                {cartCount}
              </span>
            )}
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
              Customer Portal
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
            Continue Shopping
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
                GreenBasket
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
                Continue Shopping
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
              aria-label="Open customer menu"
              onClick={() => setMobileOpen(true)}
              className="btn btn-ghost btn-sm btn-square lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-sm font-bold text-base-content sm:text-base">
                Customer Dashboard
              </h2>
              <p className="hidden text-xs text-base-content/60 sm:block">
                Manage your shopping cart, multi-store checkout, and order history
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/customer/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="btn btn-ghost btn-circle relative"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="badge badge-primary badge-xs absolute -top-0.5 -right-0.5 h-5 min-w-5 font-bold">
                {cartCount}
              </span>
            </Link>

            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                className="btn btn-ghost gap-2 rounded-full border border-base-300 px-3"
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-primary">
                  {user?.photoURL && failedAvatarUrl !== user.photoURL ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.photoURL}
                      alt={user.name || "Customer"}
                      onError={() => setFailedAvatarUrl(user.photoURL || null)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-4 w-4" />
                  )}
                </span>
                <span className="hidden max-w-36 truncate text-sm font-semibold sm:inline">
                  {user?.name || "Customer"}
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
                  <Link href="/dashboard/customer/profile">
                    <UserIcon className="h-4 w-4" />
                    My Profile
                  </Link>
                </li>
                <li>
                  <Link href="/shop">
                    <ExternalLink className="h-4 w-4" />
                    Browse Shop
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
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
