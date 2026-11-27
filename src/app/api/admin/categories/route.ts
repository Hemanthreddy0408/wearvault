import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { categorySchema } from "@/lib/validation";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return NextResponse.json({ categories: await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }) });
}

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const parsed = categorySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 422 });
  try {
    const max = await prisma.category.aggregate({ _max: { sortOrder: true } });
    const category = await prisma.category.create({
      data: { name: parsed.data.name, slug: slugify(parsed.data.name), sortOrder: (max._max.sortOrder ?? 0) + 1 },
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return NextResponse.json({ error: "A category with that name already exists" }, { status: 409 });
    console.error("create category", e);
    return NextResponse.json({ error: "Could not save category" }, { status: 500 });
  }
}
