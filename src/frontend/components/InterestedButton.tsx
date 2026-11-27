"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { EnquiryModal, type EnquiryProduct } from "./EnquiryModal";

export function InterestedButton({ product, available = true, large, className }: { product: EnquiryProduct; available?: boolean; large?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  if (!available) {
    return <button type="button" disabled className={cn("btn btn-line w-full", className)}>Currently unavailable</button>;
  }
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn("btn btn-dark w-full", large && "py-4 text-base", className)}>
        Interested
      </button>
      {open && <EnquiryModal product={product} onClose={() => setOpen(false)} />}
    </>
  );
}
