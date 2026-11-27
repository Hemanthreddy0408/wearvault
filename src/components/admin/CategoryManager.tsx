"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";

interface Cat { id: string; name: string; slug: string; productCount: number }

export function CategoryManager({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [error, setError] = useState("");

  async function call(url: string, method: string, body?: unknown) {
    setError("");
    const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
    if (res?.ok) { router.refresh(); return true; }
    setError((await res?.json().catch(() => ({})))?.error ?? "Something went wrong");
    return false;
  }

  return (
    <div className="max-w-xl">
      <form onSubmit={async (e) => { e.preventDefault(); if (await call("/api/admin/categories", "POST", { name })) setName(""); }} className="mb-8 flex gap-3">
        <label htmlFor="newcat" className="sr-only">New category name</label>
        <input id="newcat" value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" className="field" maxLength={40} />
        <button className="btn btn-dark shrink-0">Add category</button>
      </form>
      {error && <p role="alert" className="mb-4 border-l-4 border-danger bg-danger/10 px-3 py-2 text-sm">{error}</p>}
      <ul className="divide-y divide-sand-200 border-y border-sand-200">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-4 py-3">
            {editing?.id === c.id ? (
              <form className="flex flex-1 gap-2" onSubmit={async (e) => { e.preventDefault(); if (await call(`/api/admin/categories/${c.id}`, "PATCH", { name: editing.name })) setEditing(null); }}>
                <input autoFocus aria-label="Category name" value={editing.name} onChange={(e) => setEditing({ id: c.id, name: e.target.value })} className="field py-1.5" />
                <button aria-label="Save" className="p-2 text-accent"><Check size={18} /></button>
                <button type="button" aria-label="Cancel" onClick={() => setEditing(null)} className="p-2"><X size={18} /></button>
              </form>
            ) : (
              <>
                <div><p className="font-semibold">{c.name}</p><p className="text-sm text-muted">{c.productCount} product{c.productCount === 1 ? "" : "s"}</p></div>
                <div className="flex gap-3">
                  <button aria-label={`Rename ${c.name}`} onClick={() => setEditing({ id: c.id, name: c.name })} className="p-2 hover:text-accent"><Pencil size={16} /></button>
                  <button aria-label={`Delete ${c.name}`} onClick={() => window.confirm(`Delete category “${c.name}”?`) && call(`/api/admin/categories/${c.id}`, "DELETE")} className="p-2 text-danger"><Trash2 size={16} /></button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
