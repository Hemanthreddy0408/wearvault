import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

/** Only fields safe for public responses: no customer data ever travels through here. */
export const publicProductSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  images: true,
  sizes: true,
  colors: true,
  isAvailable: true,
  isFeatured: true,
  createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.ProductSelect;

export type PublicProduct = Prisma.ProductGetPayload<{ select: typeof publicProductSelect }>;

export interface ListParams {
  category?: string;
  q?: string;
  sort?: "newest" | "price-asc" | "price-desc";
  featured?: boolean;
  availableOnly?: boolean;
  page?: number;
  limit?: number;
}

export async function listProducts(p: ListParams = {}) {
  const where: Prisma.ProductWhereInput = {
    ...(p.category ? { category: { slug: p.category } } : {}),
    ...(p.q ? { name: { contains: p.q, mode: "insensitive" } } : {}),
    ...(p.featured ? { isFeatured: true } : {}),
    ...(p.availableOnly ? { isAvailable: true } : {}),
  };
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    p.sort === "price-asc"
      ? [{ price: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }]
      : p.sort === "price-desc"
        ? [{ price: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }]
        : [{ createdAt: "desc" }];

  const limit = p.limit ?? 24;
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      take: limit,
      skip: ((p.page ?? 1) - 1) * limit,
      select: publicProductSelect,
    }),
    prisma.product.count({ where }),
  ]);
  return { products, total };
}

export const getProduct = (id: string) =>
  prisma.product.findUnique({ where: { id }, select: publicProductSelect });

/** Categories with the newest product photo, used as the collection tile image. */
export const listCategories = () =>
  prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { products: true } },
      products: { take: 1, orderBy: { createdAt: "desc" }, select: { images: true } },
    },
  });
