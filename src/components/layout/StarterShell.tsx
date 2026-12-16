"use client";

import {
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/providers/AuthProvider";
import { getDashboardRouteByRole } from "@/utilities/auth";

const PILLARS = [
  {
    title: "Multi-Store Marketplace",
    description:
      "Connect customers with local grocery stores offering verified fresh produce and pantry essentials.",
    icon: Store,
  },
  {
    title: "Fast Home Delivery",
    description:
      "Streamlined order fulfillment from store confirmation through doorstep delivery tracking.",
    icon: Truck,
  },
  {
    title: "Secure & Role-Scoped",
    description:
      "JWT HttpOnly authentication and strict role isolation for Customers, Store Managers, and Admins.",
    icon: ShieldCheck,
  },
  {
    title: "Smart Grocery Assistant",
    description:
      "Modular architecture ready for Gemini-powered meal planning and product recommendations.",
    icon: Sparkles,
  },
] as const;

export function StarterShell() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="rounded-3xl border border-base-300 bg-base-100 p-8 shadow-sm sm:p-12"
          >
            <div className="max-w-3xl space-y-5">
              <span className="badge badge-primary badge-soft px-3 py-3 text-xs font-semibold uppercase tracking-wider">
                Smart Grocery Marketplace &amp; Delivery System
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-base-content sm:text-5xl">
                Fresh groceries, organized stores, and reliable doorstep delivery.
              </h1>
              <p className="text-base leading-relaxed text-base-content/75 sm:text-lg">
                GreenBasket is powered by a modular Next.js App Router frontend
                and an Express ES Modules API with MongoDB Atlas, role-based
                security, and HttpOnly JWT session management.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {isAuthenticated && user ? (
                  <Link
                    href={getDashboardRouteByRole(user.role)}
                    className="btn btn-primary"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link href="/register" className="btn btn-primary">
                      Create Account
                    </Link>
                    <Link
                      href="/login"
                      className="btn btn-outline border-base-300 text-base-content"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <motion.article
                  key={pillar.title}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.08 * (index + 1),
                    ease: "easeOut",
                  }}
                  className="card border border-base-300 bg-base-100 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="card-body gap-3 p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="card-title text-base font-bold">
                      {pillar.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-base-content/70">
                      {pillar.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-base-300 bg-base-100">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-base-content/70 sm:flex-row sm:px-6">
          <p className="font-medium text-base-content">
            GreenBasket Marketplace
          </p>
          <p>Authentication &amp; Database Security Foundation</p>
        </div>
      </footer>
    </div>
  );
}
