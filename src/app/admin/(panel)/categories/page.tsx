import type { Metadata } from "next";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const cats = await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } });
  return (
    <>
      <h1 className="mb-8 text-5xl">Categories</h1>
      <CategoryManager categories={cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, productCount: c._count.products }))} />
    </>
  );
}
