import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { listProducts } from "@/server/products";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "New Arrivals" };

export default async function NewArrivalsPage() {
  const { products } = await listProducts({ sort: "newest", limit: 12 });
  return (
    <div className="container-page py-12 sm:py-16">
      <h1 className="text-6xl sm:text-7xl">New arrivals</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">The twelve most recent pieces to reach the shop.</p>
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
        {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
      </div>
      {products.length === 0 && <p className="mt-12 text-muted">Nothing new yet. Check back soon.</p>}
    </div>
  );
}
