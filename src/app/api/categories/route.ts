import { NextResponse } from "next/server";
import { listCategories } from "@/server/products";

export async function GET() {
  try {
    const categories = await listCategories();
    return NextResponse.json({
      categories: categories.map(({ products, _count, ...c }) => ({ ...c, productCount: _count.products, image: products[0]?.images[0] ?? null })),
    });
  } catch (e) {
    console.error("GET /api/categories", e);
    return NextResponse.json({ error: "Could not load categories" }, { status: 500 });
  }
}
