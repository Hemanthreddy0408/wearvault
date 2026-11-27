"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

export function ProductRowActions({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function remove() {
    if (!window.confirm(`Delete “${name}”? This cannot be undone. Existing enquiries for it are kept.`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!res.ok) { window.alert("Could not delete the product."); setBusy(false); return; }
    router.refresh();
  }
  return (
    <div className="flex items-center justify-end gap-4">
      <Link href={`/admin/products/${id}`} className="inline-flex items-center gap-1 hover:text-accent"><Pencil size={14} />Edit</Link>
      <button onClick={remove} disabled={busy} className="inline-flex items-center gap-1 text-danger hover:underline disabled:opacity-50"><Trash2 size={14} />Delete</button>
    </div>
  );
}
