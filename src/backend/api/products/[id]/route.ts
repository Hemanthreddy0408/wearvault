import { NextResponse } from "next/server";
import { getProduct } from "@/server/products";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const product = await getProduct(id);
    return product ? NextResponse.json(product) : NextResponse.json({ error: "Product not found" }, { status: 404 });
  } catch (e) {
    console.error("GET /api/products/[id]", e);
    return NextResponse.json({ error: "Could not load product" }, { status: 500 });
  }
}
