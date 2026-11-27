import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { store } from "@/config/store";
import { cn } from "@/lib/utils";
import { listCategories, listProducts } from "@/server/products";

export const dynamic = "force-dynamic";

// Asymmetric tile layout; extra categories keep flowing into the smaller slots.
const TILE_SPANS = ["md:col-span-7 md:row-span-2", "md:col-span-5", "md:col-span-5", "md:col-span-4", "md:col-span-4", "md:col-span-4"];

export default async function HomePage() {
  const [{ products: featured }, categories, { products: latest }] = await Promise.all([
    listProducts({ featured: true, limit: 8 }),
    listCategories(),
    listProducts({ limit: 1 }),
  ]);
  const heroA = featured[0] ?? latest[0];
  const heroB = featured[1] ?? featured[0] ?? latest[0];
  const tiles = [
    ...categories.map((c) => ({
      href: `/collections?category=${c.slug}`,
      name: c.name,
      image: c.products?.[0]?.images?.[0] ?? undefined,
    })),
    { href: "/new-arrivals", name: "New Arrivals", image: latest[0]?.images?.[0] },
  ];

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden border-b border-sand-200">
        <div className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <h1 className="text-[clamp(3.4rem,9vw,7.5rem)] leading-[0.92]">Clothing worth <em className="italic">asking</em> about.</h1>
            <p className="mt-7 max-w-md text-lg leading-relaxed text-muted">
              Browse this season&apos;s shirts, kurtas, dresses and trousers. Tap <strong className="font-semibold text-charcoal">Interested</strong> on anything you like and our dealer will call you with sizes, colours and prices.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/collections" className="btn btn-accent px-8 py-4 text-base">Browse Collection</Link>
              <Link href="/new-arrivals" className="border-b border-charcoal pb-0.5 font-semibold hover:border-accent hover:text-accent">See new arrivals</Link>
            </div>
          </div>

          {heroA && (
            <div className="relative lg:col-span-6">
              <div className="unveil relative ml-auto aspect-[4/5] w-[74%] bg-sand-100">
                <ProductImage src={heroA.images[0]} alt={heroA.name} sizes="(min-width:1024px) 38vw, 74vw" priority />
              </div>
              {heroB && (
                <Link href={`/products/${heroB.id}`} className="unveil unveil-late absolute -bottom-6 left-0 block aspect-[3/4] w-[42%] border-[10px] border-paper bg-sand-200 sm:-bottom-10">
                  <ProductImage src={heroB.images[1] ?? heroB.images[0]} alt={heroB.name} sizes="(min-width:1024px) 20vw, 42vw" priority />
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Collections */}
      <section className="container-page pt-24" aria-labelledby="collections-title">
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 id="collections-title" className="text-5xl sm:text-6xl">Collections</h2>
          <Link href="/collections" className="hidden pb-2 font-semibold underline underline-offset-4 hover:text-accent sm:block">View everything</Link>
        </div>
        <ul className="grid gap-4 md:auto-rows-[15rem] md:grid-cols-12">
          {tiles.map((t, i) => (
            <li key={t.name} className={cn("relative min-h-64 overflow-hidden bg-sand-200", TILE_SPANS[i % TILE_SPANS.length])}>
              <Link href={t.href} className="group block h-full">
                {t.image && <ProductImage src={t.image} alt="" sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />}
                <span className="absolute bottom-0 left-0 bg-paper px-5 py-3 font-display text-2xl transition-colors group-hover:bg-accent group-hover:text-paper sm:text-3xl">{t.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="container-page pt-28" aria-labelledby="featured-title">
          <h2 id="featured-title" className="mb-12 max-w-xl text-5xl sm:text-6xl">Picked by the dealer this month</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 pb-10 lg:grid-cols-4 lg:gap-x-6 lg:[&>*:nth-child(even)]:translate-y-12">
            {featured.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} />)}
          </div>
        </section>
      )}

      {/* About */}
      <section className="container-page grid gap-12 pt-28 lg:grid-cols-12 lg:items-center" aria-labelledby="about-title">
        {featured[2] && (
          <div className="relative aspect-[4/5] bg-sand-100 lg:col-span-5">
            <ProductImage src={featured[2].images[0]} alt={featured[2].name} sizes="(min-width:1024px) 40vw, 100vw" />
          </div>
        )}
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 id="about-title" className="text-5xl sm:text-6xl">A small shop that still answers the phone.</h2>
          <div className="mt-7 max-w-xl space-y-4 text-lg leading-relaxed text-muted">
            <p>{store.name} stocks clothes we would wear ourselves: honest fabrics, clean cuts and finishing that lasts beyond the first wash.</p>
            <p>There is no cart and no checkout. You tell us which piece you like, we call you, and you decide about size, colour and price with a real person.</p>
          </div>
          <Link href="/about" className="btn btn-line mt-8">About the store</Link>
        </div>
      </section>
    </>
  );
}
