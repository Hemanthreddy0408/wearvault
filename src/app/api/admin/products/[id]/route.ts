import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { fieldErrors, productSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const product = await prisma.product.findUnique({ where: { id: (await params).id } });
  return product ? NextResponse.json({ product }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const parsed = productSchema.partial().safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the form", fields: fieldErrors(parsed.error) }, { status: 422 });
  try {
    const product = await prisma.product.update({ where: { id: (await params).id }, data: parsed.data });
    return NextResponse.json({ product });
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "P2025") return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (code === "P2003") return NextResponse.json({ error: "Category does not exist" }, { status: 422 });
    console.error("update product", e);
    return NextResponse.json({ error: "Could not update product" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  try {
    await prisma.product.delete({ where: { id: (await params).id } }); // enquiries keep their product-name snapshot
    return NextResponse.json({ ok: true });
  } catch (e) {
    if ((e as { code?: string }).code === "P2025") return NextResponse.json({ error: "Not found" }, { status: 404 });
    console.error("delete product", e);
    return NextResponse.json({ error: "Could not delete product" }, { status: 500 });
  }
}
