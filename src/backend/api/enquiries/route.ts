import { NextResponse, after } from "next/server";
import { getDealer, whatsappUrl } from "@/lib/dealer";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { enquirySchema, fieldErrors } from "@/lib/validation";
import { createEnquiry } from "@/server/enquiry-service";
import { notifyDealer } from "@/services/notify";

export async function POST(req: Request) {
  const limited = rateLimit(`enquiry:${getClientIp(req)}`, 5, 10 * 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    // A filled honeypot is reported generically so bots learn nothing.
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return NextResponse.json({ error: "Could not submit" }, { status: 400 });
    return NextResponse.json({ error: "Please check the highlighted fields", fields: fieldErrors(parsed.error) }, { status: 422 });
  }

  const result = await createEnquiry(parsed.data);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });

  // Notifications run after the response is sent; the enquiry is already safely stored.
  if (result.payload) {
    const payload = result.payload;
    after(() => notifyDealer(payload).catch((e) => console.error("notifyDealer failed", e)));
  }

  const dealer = getDealer();
  const message = `Hello, I'm interested in "${result.productName}" (Enquiry ID ${result.enquiryId}) from your website.`;
  return NextResponse.json(
    {
      enquiryId: result.enquiryId,
      duplicate: result.duplicate,
      dealer: { email: dealer.email, phone: dealer.phone, phoneDisplay: dealer.phoneDisplay, whatsappUrl: whatsappUrl(dealer.phone, message) },
    },
    { status: result.duplicate ? 200 : 201 },
  );
}
