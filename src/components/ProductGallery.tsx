"use client";

import { useState } from "react";
import { ProductImage } from "./ProductImage";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-3 sm:grid-cols-[5rem_1fr]">
      <div className="order-2 flex gap-3 sm:order-1 sm:flex-col" role="tablist" aria-label="Product photos">
        {images.map((src, i) => (
          <button key={src} type="button" role="tab" aria-selected={i === active} aria-label={`Show photo ${i + 1} of ${images.length}`} onClick={() => setActive(i)} className={cn("relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-sand-100 outline-offset-2 transition-opacity sm:w-full", i === active ? "ring-2 ring-charcoal" : "opacity-60 hover:opacity-100")}>
            <ProductImage src={src} alt="" sizes="80px" />
          </button>
        ))}
      </div>
      <div className="relative order-1 aspect-[4/5] overflow-hidden bg-sand-100 sm:order-2">
        <ProductImage src={images[active]} alt={`${name}, photo ${active + 1}`} sizes="(min-width:1024px) 45vw, 100vw" priority={active === 0} />
      </div>
    </div>
  );
}
