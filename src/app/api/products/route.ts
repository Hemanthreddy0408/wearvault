import { NextResponse } from "next/server";
import { productQuerySchema, fieldErrors } from "@/lib/validation";
import { listProducts } from "@/server/products";

export async function GET(req: Request) {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const parsed = productQuerySchema.safeParse(params);
  if (!parsed.success) return NextResponse.json({ error: "Invalid query", fields: fieldErrors(parsed.error) }, { status: 400 });
  const { featured, availableOnly, ...rest } = parsed.data;
  try {
    return NextResponse.json(await listProducts({ ...rest, featured: !!featured, availableOnly: !!availableOnly }));
  } catch (e) {
    console.error("GET /api/products", e);
    return NextResponse.json({ error: "Could not load products" }, { status: 500 });
  }
}
