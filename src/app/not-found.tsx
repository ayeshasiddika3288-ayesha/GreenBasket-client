import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      <Navbar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <SearchX className="h-8 w-8" />
        </div>
        <span className="badge badge-primary badge-soft font-bold">404</span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-base-content/70 sm:text-base">
          The page or grocery product you are looking for could not be found or
          may have moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link href="/shop" className="btn btn-outline border-base-300">
            Browse Shop
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
