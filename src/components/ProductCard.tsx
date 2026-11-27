import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import type { PublicProduct } from "@/server/products";
import { InterestedButton } from "./InterestedButton";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product: p, priority }: { product: PublicProduct; priority?: boolean }) {
  const price = formatPrice(p.price);
  return (
    <article className="group flex flex-col">
      <Link href={`/products/${p.id}`} className="relative block aspect-[4/5] overflow-hidden bg-sand-100">
        <ProductImage src={p.images[0]} alt={`${p.name} in ${p.colors[0] ?? "the available colour"}`} sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" priority={priority} className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        {!p.isAvailable && <span className="absolute left-0 top-4 bg-charcoal px-3 py-1.5 text-sm text-paper">Unavailable</span>}
      </Link>
      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[1.45rem] leading-tight"><Link href={`/products/${p.id}`} className="hover:text-accent">{p.name}</Link></h3>
          <p className="mt-0.5 text-sm text-muted">{p.category.name}</p>
        </div>
        {price && <p className="shrink-0 pt-1 font-semibold">{price}</p>}
      </div>
      {p.sizes.length > 0 && <p className="mt-1.5 text-sm text-muted">Sizes {p.sizes.join(", ")}</p>}
      <div className="mt-4"><InterestedButton product={{ id: p.id, name: p.name, image: p.images[0] }} available={p.isAvailable} /></div>
    </article>
  );
}
