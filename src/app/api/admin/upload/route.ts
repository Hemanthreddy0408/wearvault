import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, sniffImage, storeImage } from "@/server/upload";

export const maxDuration = 30;

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received" }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "Image must be 5 MB or smaller" }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniffImage(buf);
  if (!type) return NextResponse.json({ error: "Only JPG, PNG or WebP images are allowed" }, { status: 415 });

  try {
    return NextResponse.json({ url: await storeImage(buf, type.ext) }, { status: 201 });
  } catch (e) {
    console.error("upload failed", e);
    return NextResponse.json({ error: (e as Error).message.includes("not configured") ? "Image storage is not configured" : "Upload failed" }, { status: 503 });
  }
}
