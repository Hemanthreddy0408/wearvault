"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function CatalogueFilters({ categories }: { categories: { slug: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const first = useRef(true);

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) (v ? next.set(k, v) : next.delete(k));
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  // Debounced search so we don't query on every keystroke.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => update({ q: q.trim() || null }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const active = params.get("category");
  const chip = (on: boolean) => cn("border px-4 py-2 text-sm transition-colors", on ? "border-charcoal bg-charcoal text-paper" : "border-sand-300 hover:border-charcoal");

  return (
    <div className="space-y-5 border-y border-sand-200 py-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="search" className="sr-only">Search products by name</label>
          <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input id="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name" className="field pl-10" />
        </div>
        <div>
          <label htmlFor="sort" className="sr-only">Sort products</label>
          <select id="sort" value={params.get("sort") ?? "newest"} onChange={(e) => update({ sort: e.target.value === "newest" ? null : e.target.value })} className="field sm:w-52">
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button type="button" className={chip(!active)} aria-pressed={!active} onClick={() => update({ category: null })}>All</button>
        {categories.map((c) => (
          <button key={c.slug} type="button" className={chip(active === c.slug)} aria-pressed={active === c.slug} onClick={() => update({ category: c.slug })}>{c.name}</button>
        ))}
        {(active || q) && (
          <button type="button" onClick={() => { setQ(""); router.replace(pathname, { scroll: false }); }} className="ml-1 inline-flex items-center gap-1 px-2 text-sm text-muted underline underline-offset-4 hover:text-charcoal"><X size={14} />Clear</button>
        )}
      </div>
    </div>
  );
}
