import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/ProductForm";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } });
  return (
    <>
      <h1 className="mb-8 text-5xl">Add product</h1>
      <ProductForm categories={categories} initial={{ name: "", description: "", categoryId: "", price: null, images: [], sizes: [], colors: [], isAvailable: true, isFeatured: false }} />
    </>
  );
}
