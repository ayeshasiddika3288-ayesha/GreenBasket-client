"use client";

import { BadgeDollarSign, Leaf, Lock, Truck } from "lucide-react";
import { motion } from "motion/react";

const BENEFITS = [
  {
    title: "Fresh & Quality Products",
    description:
      "Daily stocked produce, chilled dairy, and pantry staples sourced directly from vetted neighborhood stores.",
    icon: Leaf,
  },
  {
    title: "Affordable Prices",
    description:
      "Compare transparent store pricing and active product discounts with zero hidden markups.",
    icon: BadgeDollarSign,
  },
  {
    title: "Fast Home Delivery",
    description:
      "Streamlined order confirmation and preparation so groceries reach your doorstep quickly and reliably.",
    icon: Truck,
  },
  {
    title: "Secure Payment System",
    description:
      "Pay conveniently via Cash on Delivery or verified SSLCommerz online payment gateways.",
    icon: Lock,
  },
] as const;

export function WhyChooseSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4 }}
        className="mb-8 text-center"
      >
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          The GreenBasket Advantage
        </span>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
          Why Choose GreenBasket?
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-base-content/70 sm:text-base">
          Designed for effortless weekly grocery shopping and dependable local
          store fulfillment.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="card h-full border border-base-300 bg-base-100 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="card-body gap-3 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-base-content">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-base-content/70">
                  {item.description}
                </p>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
