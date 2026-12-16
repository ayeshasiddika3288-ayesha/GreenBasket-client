import {
  Clock,
  Mail,
  MapPin,
  Phone,
  ShoppingBasket,
} from "lucide-react";
import Link from "next/link";

function XBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2z" />
    </svg>
  );
}

function InstagramBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-base-300 bg-neutral text-neutral-content">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-white"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-content">
                <ShoppingBasket className="h-5 w-5" />
              </span>
              <span>
                Green<span className="text-emerald-400">Basket</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-neutral-content/75">
              Your smart neighborhood grocery marketplace connecting fresh local
              stores with fast, reliable doorstep delivery.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="#x-profile"
                aria-label="GreenBasket on X"
                className="btn btn-circle btn-ghost btn-sm text-neutral-content/80 hover:bg-white/10 hover:text-white"
              >
                <XBrandIcon className="h-4 w-4" />
              </a>
              <a
                href="#facebook-profile"
                aria-label="GreenBasket on Facebook"
                className="btn btn-circle btn-ghost btn-sm text-neutral-content/80 hover:bg-white/10 hover:text-white"
              >
                <FacebookBrandIcon className="h-4 w-4" />
              </a>
              <a
                href="#instagram-profile"
                aria-label="GreenBasket on Instagram"
                className="btn btn-circle btn-ghost btn-sm text-neutral-content/80 hover:bg-white/10 hover:text-white"
              >
                <InstagramBrandIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Marketplace Links */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-content/75">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="transition-colors hover:text-white"
                >
                  Shop All Groceries
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?onOffer=true"
                  className="transition-colors hover:text-white"
                >
                  Special Offers
                </Link>
              </li>
              <li>
                <Link
                  href="/#categories"
                  className="transition-colors hover:text-white"
                >
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/#stores"
                  className="transition-colors hover:text-white"
                >
                  Partner Stores
                </Link>
              </li>
              <li>
                <Link
                  href="/assistant"
                  className="transition-colors hover:text-white"
                >
                  AI Grocery Assistant
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Partners */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Account &amp; Portal
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-content/75">
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-white"
                >
                  Customer Login
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-white"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="transition-colors hover:text-white"
                >
                  Role Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-white"
                >
                  Partner as Store Manager
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Info */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Customer Care
            </h3>
            <ul className="space-y-3 text-sm text-neutral-content/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Dhaka Metro Delivery Coverage</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>+880 1700-000900</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>support@greenbasket.local</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Daily Delivery: 7:00 AM – 10:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-neutral-content/60 sm:flex-row">
          <p>
            © 2026 GreenBasket Smart Grocery Marketplace. All rights reserved.
          </p>
          <p>Fresh Produce • Transparent Pricing • Cash on Delivery &amp; SSLCommerz</p>
        </div>
      </div>
    </footer>
  );
}
