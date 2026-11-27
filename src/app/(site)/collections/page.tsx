import type { Metadata } from "next";
import Link from "next/link";
import { CatalogueFilters } from "@/components/CatalogueFilters";
import { ProductCard } from "@/components/ProductCard";
import { productQuerySchema } from "@/lib/validation";
import { listCategories, listProducts } from "@/server/products";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const parsed = productQuerySchema.safeParse({ category: sp.category, q: sp.q, sort: sp.sort, limit: 48 });
  const query = parsed.success ? parsed.data : productQuerySchema.parse({ limit: 48 });
  const [{ products, total }, categories] = await Promise.all([listProducts({ ...query, featured: false, availableOnly: false }), listCategories()]);
  const filtered = Boolean(query.q || query.category);

  return (
    <div className="container-page py-12 sm:py-16">
      <h1 className="text-6xl sm:text-7xl">Collections</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">Every piece in the shop. Found something you like? Tap Interested and the dealer will be in touch.</p>
      <div className="mt-10"><CatalogueFilters categories={categories.map(({ slug, name }) => ({ slug, name }))} /></div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">{total} {total === 1 ? "piece" : "pieces"}</p>
      {products.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
        </div>
      ) : (
        <div className="mt-6 border border-dashed border-sand-300 px-6 py-20 text-center">
          <p className="font-display text-4xl">{filtered ? "Nothing matches that search." : "The shelves are being restocked."}</p>
          <p className="mx-auto mt-3 max-w-md text-muted">{filtered ? "Try a different name or clear the filters to see every piece." : "New pieces will appear here soon."}</p>
          {filtered && <Link href="/collections" className="btn btn-dark mt-6">Clear filters</Link>}
        </div>
      )}
    </div>
  );
}
