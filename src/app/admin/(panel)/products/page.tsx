import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ProductRowActions } from "@/components/admin/ProductRowActions";
import { ProductImage } from "@/components/ProductImage";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" }, include: { category: { select: { name: true } }, _count: { select: { enquiries: true } } } });
  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4"><h1 className="text-5xl">Products</h1><Link href="/admin/products/new" className="btn btn-accent"><Plus size={18} />Add product</Link></div>
      {products.length === 0 ? <p className="text-muted">No products yet. Add your first one.</p> : (
        <div className="overflow-x-auto border border-sand-200">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-sand-100"><tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3">Enquiries</th><th className="p-3" /></tr></thead>
            <tbody>{products.map((p) => (
              <tr key={p.id} className="border-t border-sand-200">
                <td className="p-3"><div className="flex items-center gap-3"><div className="relative h-14 w-11 shrink-0 bg-sand-100"><ProductImage src={p.images[0]} alt="" sizes="44px" /></div><span className="font-semibold">{p.name}</span></div></td>
                <td className="p-3">{p.category.name}</td>
                <td className="p-3">{formatPrice(p.price) ?? <span className="text-muted">On enquiry</span>}</td>
                <td className="p-3"><span className={p.isAvailable ? "text-accent" : "text-danger"}>{p.isAvailable ? "Available" : "Unavailable"}</span>{p.isFeatured && <span className="ml-2 bg-sand-200 px-1.5 py-0.5 text-xs">Featured</span>}</td>
                <td className="p-3">{p._count.enquiries}</td>
                <td className="p-3"><ProductRowActions id={p.id} name={p.name} /></td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
