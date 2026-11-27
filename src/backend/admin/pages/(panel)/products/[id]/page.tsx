import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id: (await params).id } }),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);
  if (!product) notFound();
  const { createdAt, updatedAt, ...values } = product;
  void createdAt; void updatedAt;
  return (
    <>
      <h1 className="mb-8 text-5xl">Edit product</h1>
      <ProductForm categories={categories} initial={values} />
    </>
  );
}
