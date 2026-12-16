"use client";

import {
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import { motion } from "motion/react";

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
      "Built for dedicated Customer, Store Manager, and Admin workflows with strict data isolation.",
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
  return (
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      {/* Starter Header */}
      <header className="sticky top-0 z-30 border-b border-base-300 bg-base-100/90 backdrop-blur">
        <div className="navbar mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex-1">
            <span className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-base-content">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-content shadow-sm">
                <ShoppingBasket className="h-5 w-5" />
              </span>
              <span>
                Green<span className="text-primary">Basket</span>
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge badge-outline badge-primary gap-1.5 font-medium">
              <Leaf className="h-3.5 w-3.5" />
              Foundation Ready
            </span>
          </div>
        </div>
      </header>

      {/* Starter Main Content */}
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
                GreenBasket is initialized with a modular Next.js App Router
                frontend and an Express ES Modules backend foundation. Feature
                modules for authentication, store catalogs, carts, payments, and
                AI assistance will plug cleanly into this architecture.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <span className="btn btn-primary pointer-events-none">
                  Architecture Verified
                </span>
                <span className="btn btn-outline border-base-300 text-base-content/80 pointer-events-none">
                  Next.js + Tailwind + DaisyUI
                </span>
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

      {/* Starter Footer */}
      <footer className="border-t border-base-300 bg-base-100">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-base-content/70 sm:flex-row sm:px-6">
          <p className="font-medium text-base-content">
            GreenBasket Marketplace
          </p>
          <p>Step 1 Setup &amp; Modular Architecture</p>
        </div>
      </footer>
    </div>
  );
}
