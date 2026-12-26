
"use client";

import { useState } from "react";

interface Props {
  src: string;
  alt: string;
  fallback: string;
}

export default function ProductImage({ src, alt, fallback }: Props) {
  const [failed, setFailed] = useState(false);

  // Relative image URL হলে API domain যোগ করবে
  const imageUrl = src
    ? src.startsWith("http")
      ? src
      : `https://api.abcz.workers.dev${src.startsWith("/") ? "" : "/"}${src}`
    : "";

  if (!imageUrl || failed) {
    return (
      <div className="flex h-56 w-full items-center justify-center bg-green-50">
        <span className="text-7xl">{fallback}</span>
      </div>
    );
  }

  return (
    <div className="flex h-56 w-full items-center justify-center overflow-hidden bg-green-50">
      <img
        src={imageUrl}
        alt={alt}
        onError={() => setFailed(true)}
        className="h-full w-full object-contain p-4"
      />
    </div>
  );
}
