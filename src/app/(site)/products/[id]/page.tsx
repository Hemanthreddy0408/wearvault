import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { InterestedButton } from "@/components/InterestedButton";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { formatPrice } from "@/lib/utils";
import { getProduct, listProducts } from "@/server/products";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).id).catch(() => null);
  return p ? { title: p.name, description: p.description.slice(0, 155), openGraph: { images: p.images[0] ? [p.images[0]] : [] } } : { title: "Product not found" };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).id);
  if (!product) notFound();
  const { products: related } = await listProducts({ category: product.category.slug, limit: 5 });
  const others = related.filter((r) => r.id !== product.id).slice(0, 4);
  const price = formatPrice(product.price);

  return (
    <div className="container-page py-8 sm:py-12">
      <Link href="/collections" className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-charcoal"><ChevronLeft size={16} />All collections</Link>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7"><ProductGallery images={product.images} name={product.name} /></div>

        <div className="lg:col-span-5 lg:pt-4">
          <Link href={`/collections?category=${product.category.slug}`} className="text-sm text-accent underline underline-offset-4">{product.category.name}</Link>
          <h1 className="mt-2 text-5xl leading-[1.02] sm:text-6xl">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold">{price ?? <span className="text-lg font-normal text-muted">Price on enquiry</span>}</p>
          <p className="mt-6 max-w-prose text-lg leading-relaxed text-muted">{product.description}</p>

          <dl className="mt-8 space-y-5 border-t border-sand-200 pt-6">
            {product.sizes.length > 0 && (
              <div><dt className="mb-2 text-sm font-semibold">Available sizes</dt>
                <dd className="flex flex-wrap gap-2">{product.sizes.map((s) => <span key={s} className="min-w-11 border border-sand-300 px-3 py-1.5 text-center text-sm">{s}</span>)}</dd></div>
            )}
            {product.colors.length > 0 && (
              <div><dt className="mb-2 text-sm font-semibold">Colours</dt>
                <dd className="flex flex-wrap gap-2">{product.colors.map((c) => <span key={c} className="bg-sand-100 px-3 py-1.5 text-sm">{c}</span>)}</dd></div>
            )}
            <div><dt className="mb-1 text-sm font-semibold">Availability</dt><dd className={product.isAvailable ? "text-accent" : "text-danger"}>{product.isAvailable ? "In stock" : "Currently unavailable"}</dd></div>
          </dl>

          <div className="mt-8">
            <InterestedButton product={{ id: product.id, name: product.name, image: product.images[0] }} available={product.isAvailable} large />
            <p className="mt-3 text-sm text-muted">No payment online. Leave your number and the dealer will call you.</p>
          </div>
        </div>
      </div>

      {others.length > 0 && (
        <section className="mt-24" aria-labelledby="related-title">
          <h2 id="related-title" className="mb-8 text-4xl sm:text-5xl">More in {product.category.name}</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">{others.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
