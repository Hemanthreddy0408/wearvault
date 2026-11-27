import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { fieldErrors, productSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" }, include: { category: { select: { name: true } } } });
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the form", fields: fieldErrors(parsed.error) }, { status: 422 });
  try {
    const product = await prisma.product.create({ data: { ...parsed.data, price: parsed.data.price ?? null } });
    return NextResponse.json({ product }, { status: 201 });
  } catch (e) {
    if ((e as { code?: string }).code === "P2003") return NextResponse.json({ error: "Category does not exist", fields: { categoryId: "Choose a category" } }, { status: 422 });
    console.error("create product", e);
    return NextResponse.json({ error: "Could not save product" }, { status: 500 });
  }
}
