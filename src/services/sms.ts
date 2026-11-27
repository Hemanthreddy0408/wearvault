import type { EnquiryPayload } from "./email-template";
import type { SendResult } from "./types";

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/**
 * MSG91 Flow API. In India the SMS body must match a DLT-approved template; the sender ID and
 * template are bound to the MSG91 flow, so only the variables are sent from here.
 * Template (variables in ##double hashes##):
 *   New Clothing Store Enquiry! Customer: ##customer##, Mobile: ##mobile##. Product: ##product##.
 *   Enquiry ID: ##enquiry_id##. Please contact the customer.
 */
export async function sendEnquirySms(p: EnquiryPayload, toE164: string): Promise<SendResult> {
  const authkey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;
  if (!authkey || !templateId) {
    return { status: "SKIPPED", response: "SMS not configured (MSG91_AUTH_KEY / MSG91_TEMPLATE_ID missing)" };
  }

  try {
    const res = await fetch("https://control.msg91.com/api/v5/flow/", {
      method: "POST",
      headers: { authkey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        template_id: templateId,
        short_url: "0",
        recipients: [
          {
            mobiles: toE164.replace(/\D/g, ""),
            customer: clip(p.customerName, 30),
            mobile: p.customerMobile.replace(/^\+91/, ""),
            product: clip(p.productName, 30),
            enquiry_id: p.enquiryId,
          },
        ],
      }),
      signal: AbortSignal.timeout(10_000),
    });

    const raw = await res.text();
    let body: { type?: string; message?: string } = {};
    try {
      body = JSON.parse(raw);
    } catch {
      /* non-JSON error page */
    }

    if (res.ok && body.type === "success") {
      return { status: "SENT", response: `Accepted by MSG91: ${clip(body.message ?? "ok", 200)}` };
    }
    return {
      status: "FAILED",
      response: `HTTP ${res.status}: ${clip(raw, 300)}`,
      retryable: res.status === 429 || res.status >= 500,
    };
  } catch (e) {
    return { status: "FAILED", response: `Network error: ${(e as Error).message}`, retryable: true };
  }
}
