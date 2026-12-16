"use client";

import { ShoppingBasket } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = "object-cover",
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = src?.trim() || "";

  if (!validSrc || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-base-200 text-base-content/40">
        <ShoppingBasket className="h-10 w-10" />
        <span className="text-xs font-medium">Fresh Grocery Item</span>
      </div>
    );
  }

  return (
    <Image
      src={validSrc}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
