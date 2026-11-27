import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { normalizeIndianMobile, toE164 } from "@/lib/phone";
import { generateEnquiryId } from "@/lib/utils";
import type { EnquiryInput } from "@/lib/validation";
import type { EnquiryPayload } from "@/services/email-template";

const DUPLICATE_WINDOW_MS = 10 * 60_000;
const MOBILE_HOURLY_LIMIT = 5;

export type CreateEnquiryResult =
  | { ok: true; duplicate: boolean; enquiryId: string; productName: string; payload: EnquiryPayload | null }
  | { ok: false; status: 404 | 409 | 429 | 500; error: string };

/**
 * Persists an enquiry. Input must already be validated with enquirySchema.
 * - unavailable/unknown products are rejected
 * - the same person asking about the same product within 10 minutes gets the original enquiry
 *   back (no second record, no second notification)
 * - a single mobile number is capped at 5 enquiries per hour (spam backstop that works across instances)
 */
export async function createEnquiry(input: EnquiryInput, now = new Date()): Promise<CreateEnquiryResult> {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    select: { id: true, name: true, isAvailable: true, category: { select: { name: true } } },
  });
  if (!product) return { ok: false, status: 404, error: "This product could not be found." };
  if (!product.isAvailable) return { ok: false, status: 409, error: "This product is currently unavailable." };

  const mobile = toE164(normalizeIndianMobile(input.customerMobile)!);

  const duplicate = await prisma.enquiry.findFirst({
    where: { customerMobile: mobile, productId: product.id, createdAt: { gte: new Date(now.getTime() - DUPLICATE_WINDOW_MS) } },
    select: { id: true },
  });
  if (duplicate) return { ok: true, duplicate: true, enquiryId: duplicate.id, productName: product.name, payload: null };

  const recent = await prisma.enquiry.count({
    where: { customerMobile: mobile, createdAt: { gte: new Date(now.getTime() - 3_600_000) } },
  });
  if (recent >= MOBILE_HOURLY_LIMIT) {
    return { ok: false, status: 429, error: "Too many enquiries from this number. Please try again later or contact the dealer directly." };
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    const id = generateEnquiryId(now);
    try {
      const enquiry = await prisma.enquiry.create({
        data: {
          id,
          customerName: input.customerName.replace(/\s+/g, " ").trim(),
          customerMobile: mobile,
          productId: product.id,
          productName: product.name,
          consent: true,
        },
      });
      return {
        ok: true,
        duplicate: false,
        enquiryId: enquiry.id,
        productName: product.name,
        payload: {
          enquiryId: enquiry.id,
          customerName: enquiry.customerName,
          customerMobile: enquiry.customerMobile,
          productId: product.id,
          productName: product.name,
          productCategory: product.category.name,
          createdAt: enquiry.createdAt,
        },
      };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue; // id collision, retry
      console.error("createEnquiry failed", e);
      return { ok: false, status: 500, error: "We could not save your enquiry. Please try again." };
    }
  }
  return { ok: false, status: 500, error: "We could not save your enquiry. Please try again." };
}
