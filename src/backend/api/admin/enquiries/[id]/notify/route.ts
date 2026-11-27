import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { retryNotifications } from "@/services/notify";

export const maxDuration = 30;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const retried = await retryNotifications((await params).id);
  return retried ? NextResponse.json({ retried }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
