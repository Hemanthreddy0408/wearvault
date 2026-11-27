import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listEnquiries } from "@/server/admin-queries";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const sp = new URL(req.url).searchParams;
  return NextResponse.json(await listEnquiries({ q: sp.get("q") ?? undefined, status: sp.get("status") ?? undefined, page: Number(sp.get("page")) || 1 }));
}
